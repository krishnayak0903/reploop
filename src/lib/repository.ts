import {
  AppState,
  CheerReactionKey,
  CheerReactionState,
  CompletedSession,
  CompleteSessionInput,
  CompleteSessionResult,
  DailyTimeOption,
  EquipmentOption,
  OnboardingState,
  RepLoopRepository,
  SaveOnboardingInput,
  SquadMemberId,
  SquadState,
} from "./types";
import { createInitialReactionsByMember, createInitialSquadState } from "./squad";
import { toLocalDateKey } from "./stats";
import { getWorkoutById, pickRecommendedWorkoutId } from "./workouts";

const STORAGE_KEY = "reploop:state:v2";
const LEGACY_STORAGE_KEY = "reploop:state:v1";

export function createInitialOnboardingState(): OnboardingState {
  return {
    status: "pending",
    preferences: null,
  };
}

export function createInitialState(): AppState {
  return {
    version: 2,
    hasSeenWelcome: false,
    onboarding: createInitialOnboardingState(),
    completedSessions: [],
    squad: createInitialSquadState(),
    previewDaysAway: false,
    lastResetAt: null,
  };
}

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function sanitizeReactionState(
  raw: unknown,
  fallback: CheerReactionState
): CheerReactionState {
  if (!raw || typeof raw !== "object") return fallback;
  const candidate = raw as Partial<CheerReactionState>;
  const validKeys: CheerReactionKey[] = ["clap", "power", "spark"];
  const myReactions = Array.isArray(candidate.myReactions)
    ? candidate.myReactions.filter((k): k is CheerReactionKey =>
        validKeys.includes(k as CheerReactionKey)
      )
    : [];

  return {
    clap: typeof candidate.clap === "number" && candidate.clap >= 0 ? candidate.clap : fallback.clap,
    power: typeof candidate.power === "number" && candidate.power >= 0 ? candidate.power : fallback.power,
    spark: typeof candidate.spark === "number" && candidate.spark >= 0 ? candidate.spark : fallback.spark,
    myReactions,
  };
}

function sanitizeSquadState(raw: unknown): SquadState {
  const defaults = createInitialReactionsByMember();
  if (!raw || typeof raw !== "object") {
    return createInitialSquadState();
  }
  const candidate = raw as Partial<SquadState>;
  const rawReactions = (candidate.reactionsByMember ?? {}) as Record<
    string,
    unknown
  >;

  return {
    reactionsByMember: {
      sam: sanitizeReactionState(rawReactions.sam, defaults.sam),
      jordan: sanitizeReactionState(rawReactions.jordan, defaults.jordan),
      priya: sanitizeReactionState(rawReactions.priya, defaults.priya),
      riya: sanitizeReactionState(rawReactions.riya, defaults.riya),
    },
    celebrationSeen: Boolean(candidate.celebrationSeen),
  };
}

function sanitizeOnboardingState(raw: unknown): OnboardingState {
  if (!raw || typeof raw !== "object") {
    return createInitialOnboardingState();
  }
  const candidate = raw as Partial<OnboardingState>;
  const validStatuses: OnboardingState["status"][] = [
    "pending",
    "completed",
    "skipped",
  ];
  const status = validStatuses.includes(
    candidate.status as OnboardingState["status"]
  )
    ? (candidate.status as OnboardingState["status"])
    : "pending";

  const rawPrefs = candidate.preferences;
  if (!rawPrefs || typeof rawPrefs !== "object") {
    return {
      status: status === "completed" ? "pending" : status,
      preferences: null,
    };
  }

  const validTimes: DailyTimeOption[] = ["3m", "5m", "10m"];
  const validEquipment: EquipmentOption[] = ["none", "chair", "mat"];

  const dailyTime: DailyTimeOption = validTimes.includes(
    rawPrefs.dailyTime as DailyTimeOption
  )
    ? (rawPrefs.dailyTime as DailyTimeOption)
    : "3m";
  const equipment: EquipmentOption = validEquipment.includes(
    rawPrefs.equipment as EquipmentOption
  )
    ? (rawPrefs.equipment as EquipmentOption)
    : "none";
  const nickname =
    typeof rawPrefs.nickname === "string"
      ? rawPrefs.nickname.trim().slice(0, 24)
      : "";

  return {
    status,
    preferences: {
      nickname,
      dailyTime,
      equipment,
      recommendedWorkoutId: pickRecommendedWorkoutId(dailyTime, equipment),
    },
  };
}

function sanitizeState(raw: unknown): AppState {
  if (!raw || typeof raw !== "object") {
    return createInitialState();
  }

  const candidate = raw as Partial<AppState>;
  const rawSessions = Array.isArray(candidate.completedSessions)
    ? candidate.completedSessions
    : [];

  // Deduplicate on load so corrupted or repeated entries never double-count
  const seen = new Set<string>();
  const completedSessions: CompletedSession[] = [];
  for (const item of rawSessions) {
    if (
      item &&
      typeof item === "object" &&
      typeof item.sessionId === "string" &&
      !seen.has(item.sessionId) &&
      typeof item.workoutId === "string" &&
      typeof item.localDate === "string"
    ) {
      seen.add(item.sessionId);
      completedSessions.push(item as CompletedSession);
    }
  }

  return {
    version: 2,
    hasSeenWelcome: Boolean(candidate.hasSeenWelcome),
    onboarding: sanitizeOnboardingState(candidate.onboarding),
    completedSessions,
    squad: sanitizeSquadState(candidate.squad),
    previewDaysAway: Boolean(candidate.previewDaysAway),
    lastResetAt:
      typeof candidate.lastResetAt === "string" ? candidate.lastResetAt : null,
  };
}

function readFromStorage(): AppState {
  if (!canUseStorage()) {
    return createInitialState();
  }
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }
    return sanitizeState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

function writeToStorage(state: AppState): AppState {
  if (canUseStorage()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota or private browsing errors gracefully
    }
  }
  return state;
}

class LocalStorageRepLoopRepository implements RepLoopRepository {
  loadState(): AppState {
    return readFromStorage();
  }

  markWelcomeSeen(): AppState {
    const current = readFromStorage();
    if (current.hasSeenWelcome) return current;
    return writeToStorage({ ...current, hasSeenWelcome: true });
  }

  saveOnboarding(input: SaveOnboardingInput): AppState {
    const current = readFromStorage();
    const nickname = input.nickname.trim().slice(0, 24);
    const recommendedWorkoutId = pickRecommendedWorkoutId(
      input.dailyTime,
      input.equipment
    );

    return writeToStorage({
      ...current,
      hasSeenWelcome: true,
      onboarding: {
        status: "completed",
        preferences: {
          nickname,
          dailyTime: input.dailyTime,
          equipment: input.equipment,
          recommendedWorkoutId,
        },
      },
    });
  }

  skipOnboarding(): AppState {
    const current = readFromStorage();
    return writeToStorage({
      ...current,
      hasSeenWelcome: true,
      onboarding: {
        status:
          current.onboarding.status === "completed" ? "completed" : "skipped",
        preferences: current.onboarding.preferences,
      },
    });
  }

  completeSession(input: CompleteSessionInput): CompleteSessionResult {
    const current = readFromStorage();

    // STRICT SINGLE-COUNT GUARANTEE:
    // If this sessionId was already recorded, return it unchanged.
    const existing = current.completedSessions.find(
      (s) => s.sessionId === input.sessionId
    );
    if (existing) {
      return {
        state: current,
        recorded: false,
        session: existing,
      };
    }

    const workout = getWorkoutById(input.workoutId);
    const now = new Date();
    const session: CompletedSession = {
      sessionId: input.sessionId,
      workoutId: input.workoutId,
      workoutTitle: workout?.title ?? "Beginner Workout",
      completedAt: now.toISOString(),
      localDate: toLocalDateKey(now),
      durationSec: Math.max(1, Math.round(input.durationSec)),
      exercisesCompleted: Math.max(1, input.exercisesCompleted),
      totalExercises: Math.max(1, input.totalExercises),
    };

    const nextState: AppState = {
      ...current,
      hasSeenWelcome: true,
      completedSessions: [session, ...current.completedSessions],
      // Completing a workout exits Comeback preview mode naturally
      previewDaysAway: false,
    };

    writeToStorage(nextState);
    return {
      state: nextState,
      recorded: true,
      session,
    };
  }

  toggleMemberReaction(
    memberId: SquadMemberId,
    reaction: CheerReactionKey
  ): AppState {
    const current = readFromStorage();
    const currentMember = current.squad.reactionsByMember[memberId];
    const alreadyReacted = currentMember.myReactions.includes(reaction);
    const nextMyReactions = alreadyReacted
      ? currentMember.myReactions.filter((r) => r !== reaction)
      : [...currentMember.myReactions, reaction];
    const nextCount = Math.max(
      0,
      currentMember[reaction] + (alreadyReacted ? -1 : 1)
    );

    const nextState: AppState = {
      ...current,
      squad: {
        ...current.squad,
        reactionsByMember: {
          ...current.squad.reactionsByMember,
          [memberId]: {
            ...currentMember,
            [reaction]: nextCount,
            myReactions: nextMyReactions,
          },
        },
      },
    };

    return writeToStorage(nextState);
  }

  markMilestoneCelebrationSeen(): AppState {
    const current = readFromStorage();
    if (current.squad.celebrationSeen) return current;
    return writeToStorage({
      ...current,
      squad: {
        ...current.squad,
        celebrationSeen: true,
      },
    });
  }

  setPreviewDaysAway(enabled: boolean): AppState {
    const current = readFromStorage();
    if (current.previewDaysAway === enabled) return current;
    return writeToStorage({
      ...current,
      previewDaysAway: enabled,
    });
  }

  resetAllData(): AppState {
    const fresh: AppState = {
      ...createInitialState(),
      hasSeenWelcome: true,
      lastResetAt: new Date().toISOString(),
    };
    if (canUseStorage()) {
      try {
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    return writeToStorage(fresh);
  }
}

export const repLoopRepository: RepLoopRepository =
  new LocalStorageRepLoopRepository();
