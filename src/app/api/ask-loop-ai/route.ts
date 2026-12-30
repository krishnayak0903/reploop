import { NextResponse } from "next/server";
import {
  ensurePainStopReminder,
  getOfflineLoopReply,
  isDietOrMedicalQuery,
  isUnsafeAiOutput,
  LoopAiContext,
  LoopAiResponse,
} from "@/lib/loopAi";
import { DailyTimeOption, EquipmentOption } from "@/lib/types";

export const dynamic = "force-dynamic";

const GEMINI_TIMEOUT_MS = 8000;
const MAX_QUESTION_LENGTH = 360;

const SYSTEM_INSTRUCTION = [
  "You are Loop AI, a friendly, concise beginner movement guide inside the REPLOOP app.",
  "REPLOOP only offers short 3 to 5 minute gentle bodyweight routines: Morning Wake-Up (3 min mobility), Desk Reset (3 min posture & core with wall/chair options), First Sweat (4 min zero-jump full body), and 5-Min Comeback Reset (5 min gentle restart).",
  "Reply in 2 to 3 short, encouraging plain-text sentences without markdown headings or bullet lists.",
  "Focus only on simple movement pacing, breathing, easier chair/wall modifications, consistency, and choosing one of the REPLOOP routines.",
  "STRICT RULES: Never make any diet, nutrition, calorie, supplement, weight-loss, medical, injury, diagnosis, or treatment claims.",
  "Always remind the user to stop immediately if they feel pain.",
].join(" ");

interface GeminiResponsePayload {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

function sanitizeContext(raw: unknown): LoopAiContext {
  if (!raw || typeof raw !== "object") return {};
  const candidate = raw as Record<string, unknown>;
  const validTimes: DailyTimeOption[] = ["3m", "5m", "10m"];
  const validEquipment: EquipmentOption[] = ["none", "chair", "mat"];

  return {
    nickname:
      typeof candidate.nickname === "string"
        ? candidate.nickname.trim().slice(0, 24)
        : undefined,
    dailyTime: validTimes.includes(candidate.dailyTime as DailyTimeOption)
      ? (candidate.dailyTime as DailyTimeOption)
      : undefined,
    equipment: validEquipment.includes(candidate.equipment as EquipmentOption)
      ? (candidate.equipment as EquipmentOption)
      : undefined,
    recommendedWorkoutTitle:
      typeof candidate.recommendedWorkoutTitle === "string"
        ? candidate.recommendedWorkoutTitle.trim().slice(0, 60)
        : undefined,
    totalSessions:
      typeof candidate.totalSessions === "number" &&
      Number.isFinite(candidate.totalSessions)
        ? Math.max(0, Math.floor(candidate.totalSessions))
        : undefined,
  };
}

function buildOfflineResponse(
  question: string,
  context: LoopAiContext
): NextResponse<LoopAiResponse> {
  return NextResponse.json({
    reply: getOfflineLoopReply(question, context),
    source: "offline",
    label: "Offline guide",
  });
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const body =
    rawBody && typeof rawBody === "object"
      ? (rawBody as Record<string, unknown>)
      : {};
  const question =
    typeof body.question === "string"
      ? body.question.trim().slice(0, MAX_QUESTION_LENGTH)
      : "";
  const context = sanitizeContext(body.context);

  if (!question) {
    return NextResponse.json(
      { error: "Please enter a question." },
      { status: 400 }
    );
  }

  // Strictly handle diet, nutrition, medical, or pain questions with rule-based guardrails
  if (isDietOrMedicalQuery(question)) {
    return buildOfflineResponse(question, context);
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim();

  if (!apiKey || !model) {
    return buildOfflineResponse(question, context);
  }

  const contextSummary = [
    context.recommendedWorkoutTitle
      ? `Recommended workout: ${context.recommendedWorkoutTitle}`
      : null,
    context.dailyTime ? `Daily time preference: ${context.dailyTime}` : null,
    context.equipment ? `Equipment preference: ${context.equipment}` : null,
    typeof context.totalSessions === "number"
      ? `Sessions logged: ${context.totalSessions}`
      : null,
  ]
    .filter(Boolean)
    .join(" | ");

  const userPrompt = contextSummary
    ? `Context: ${contextSummary}\nUser question: ${question}`
    : `User question: ${question}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 400,
        },
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      return buildOfflineResponse(question, context);
    }

    const data = (await response.json()) as GeminiResponsePayload;
    const rawText =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => (typeof part.text === "string" ? part.text : ""))
        .join("")
        .trim() ?? "";

    if (!rawText || isUnsafeAiOutput(rawText)) {
      return buildOfflineResponse(question, context);
    }

    return NextResponse.json<LoopAiResponse>({
      reply: ensurePainStopReminder(rawText),
      source: "gemini",
      label: "Loop AI",
    });
  } catch {
    return buildOfflineResponse(question, context);
  } finally {
    clearTimeout(timeoutId);
  }
}
