import { DailyTimeOption, EquipmentOption } from "./types";
import { getDailyTimeLabel, getEquipmentLabel } from "./workouts";

export type LoopAiSource = "gemini" | "offline";

export interface LoopAiContext {
  nickname?: string;
  dailyTime?: DailyTimeOption;
  equipment?: EquipmentOption;
  recommendedWorkoutTitle?: string;
  totalSessions?: number;
}

export interface LoopAiResponse {
  reply: string;
  source: LoopAiSource;
  label: "Loop AI" | "Offline guide";
}

export const LOOP_AI_SUGGESTIONS = [
  "Which loop fits today?",
  "Make moves easier",
  "Restart after days off",
] as const;

export const LOOP_AI_SAFETY_NOTE =
  "Stop if you feel pain. No diet or medical advice.";

const DIET_PATTERN =
  /\b(diet|dieting|calorie|calories|keto|fasting|protein|carb|carbs|fat loss|lose weight|weight loss|supplement|supplements|vitamin|meal|meals|nutrition|food|eat|eating|macro|macros)\b/i;

const MEDICAL_OR_PAIN_PATTERN =
  /\b(pain|hurt|hurting|hurts|ache|aching|sharp|injur|injury|injured|diagnos|diagnosis|doctor|physician|medical|medicine|medication|pill|disease|condition|pregnant|pregnancy|surgery|dizzy|dizziness|chest pain|shortness of breath|sprain|tear|hernia|arthritis|blood pressure)\b/i;

const DIET_CLAIM_OUTPUT_PATTERN =
  /\b(burn fat|burns fat|lose weight|weight loss|calories|calorie deficit|boost metabolism|detox|supplement|cure|cures|heal|heals|treat|treats|diagnose|prevent disease)\b/i;

export function isDietOrMedicalQuery(question: string): boolean {
  return DIET_PATTERN.test(question) || MEDICAL_OR_PAIN_PATTERN.test(question);
}

export function isUnsafeAiOutput(text: string): boolean {
  return DIET_CLAIM_OUTPUT_PATTERN.test(text);
}

export function ensurePainStopReminder(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  if (/\bpain\b/i.test(trimmed) && /\bstop\b/i.test(trimmed)) {
    return trimmed;
  }
  const suffix = trimmed.endsWith(".") ? "" : ".";
  return `${trimmed}${suffix} Stop right away if you feel pain.`;
}

export function getOfflineLoopReply(
  rawQuestion: string,
  context: LoopAiContext = {}
): string {
  const question = rawQuestion.trim().toLowerCase();
  const workoutTitle = context.recommendedWorkoutTitle || "Morning Wake-Up";
  const timeLabel = context.dailyTime
    ? getDailyTimeLabel(context.dailyTime)
    : "3 min";
  const equipmentLabel = context.equipment
    ? getEquipmentLabel(context.equipment)
    : "no gear";

  if (MEDICAL_OR_PAIN_PATTERN.test(question)) {
    return "If anything feels painful, sharp, or dizzy, stop right away and rest. Loop AI cannot give medical advice or assess injuries, so please check with a qualified healthcare professional before continuing.";
  }

  if (DIET_PATTERN.test(question)) {
    return "I only help with short, beginner movement habits—I cannot give diet, nutrition, or weight-loss advice. Keep today's focus simple with gentle pacing, and stop right away if you feel pain.";
  }

  if (/\b(easier|modify|hard|tired|sore|low energy|beginner|adapt)\b/.test(question)) {
    return `To make any move easier, slow down your pace, use a wall or chair for steady balance, and keep each motion smaller. Taking a short pause between moves still counts as a win—and stop right away if you feel pain.`;
  }

  if (/\b(restart|comeback|days off|missed|skip|break|back into|guilt)\b/.test(question)) {
    return "Picking things back up can be gentle and pressure-free. Try the 5-Min Comeback Reset at an unhurried pace with easy breathing, and stop right away if you feel pain.";
  }

  if (/\b(breath|breathing|form|posture|shoulder|hip|squat|push|march)\b/.test(question)) {
    return "Keep your breathing steady—never hold your breath—and move smoothly within a comfortable range. Use a wall or chair for support whenever it helps, and stop right away if you feel pain.";
  }

  if (/\b(which|today|recommend|start|pick|fit|best|time|quick|busy|loop|workout)\b/.test(question)) {
    return `${workoutTitle} is your recommended pick based on your ${timeLabel} and ${equipmentLabel} preference. Start slowly with the easier option on any move that feels challenging, and stop right away if you feel pain.`;
  }

  return `A good next step is ${workoutTitle}—keep it short, steady, and focused on finishing comfortably rather than rushing. Use a wall or chair if you want extra support, and stop right away if you feel pain.`;
}
