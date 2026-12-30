import {
  CheerReactionState,
  CompletedSession,
  SquadMemberId,
  SquadMemberSeed,
  SquadMemberView,
  SquadState,
} from "./types";
import { shiftLocalDateKey, toLocalDateKey } from "./stats";

export const WEEKLY_MISSION_MINUTES = 90;
export const MAX_DAILY_MEMBER_MINUTES = 30;

export const SQUAD_MEMBERS_SEED: SquadMemberSeed[] = [
  {
    id: "sam",
    name: "Sam",
    initials: "SM",
    isDemoFriend: true,
    baseWeeklyMinutes: 30,
    statusNote: "Logged calm mobility loops before work.",
    lastActiveLabel: "2 days ago",
  },
  {
    id: "jordan",
    name: "Jordan",
    initials: "JR",
    isDemoFriend: true,
    baseWeeklyMinutes: 30,
    statusNote: "Split short resets between meetings.",
    lastActiveLabel: "Yesterday",
  },
  {
    id: "priya",
    name: "Priya",
    initials: "PR",
    isDemoFriend: true,
    baseWeeklyMinutes: 29,
    statusNote: "Right behind Sam & Jordan — saving the final spark for you.",
    lastActiveLabel: "Today",
  },
  {
    id: "riya",
    name: "Riya",
    initials: "RY",
    isSelf: true,
    baseWeeklyMinutes: 0,
    statusNote: "Complete any workout to update the squad and unlock the milestone.",
    lastActiveLabel: "Your turn",
  },
];

export function createInitialReactionsByMember(): Record<
  SquadMemberId,
  CheerReactionState
> {
  return {
    sam: { clap: 2, power: 1, spark: 1, myReactions: [] },
    jordan: { clap: 3, power: 2, spark: 0, myReactions: [] },
    priya: { clap: 2, power: 1, spark: 2, myReactions: [] },
    riya: { clap: 1, power: 0, spark: 1, myReactions: [] },
  };
}

export function createInitialSquadState(): SquadState {
  return {
    reactionsByMember: createInitialReactionsByMember(),
    celebrationSeen: false,
  };
}

export interface SquadSummary {
  members: SquadMemberView[];
  totalMissionMinutes: number;
  goalMinutes: number;
  minutesRemaining: number;
  progressPct: number;
  milestoneUnlocked: boolean;
  everyoneContributed: boolean;
  contributorsCount: number;
  worldStage: 1 | 2 | 3 | 4;
  worldStageLabel: string;
  riyaTodayMinutes: number;
  riyaDailyCapHit: boolean;
}

export function getMissionCreditMinutes(session: CompletedSession): number {
  return Math.ceil(Math.max(0, session.durationSec) / 60);
}

function getInitials(name: string, fallback: string): string {
  const cleaned = name.trim();
  if (!cleaned) return fallback;
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function computeSquadSummary(
  sessions: CompletedSession[],
  squadState: SquadState,
  now: Date = new Date(),
  selfName?: string
): SquadSummary {
  const todayKey = toLocalDateKey(now);
  const weekKeys = new Set<string>();
  for (let i = -6; i <= 0; i += 1) {
    weekKeys.add(shiftLocalDateKey(todayKey, i));
  }

  // Deduplicate defensively and bucket Riya's sessions by local day in the last 7 days
  const seen = new Set<string>();
  const rawMinutesByDay = new Map<string, number>();
  let latestRiyaSession: CompletedSession | null = null;

  for (const s of sessions) {
    if (seen.has(s.sessionId)) continue;
    seen.add(s.sessionId);

    if (!latestRiyaSession || s.completedAt > latestRiyaSession.completedAt) {
      latestRiyaSession = s;
    }

    if (weekKeys.has(s.localDate)) {
      const credit = getMissionCreditMinutes(s);
      rawMinutesByDay.set(
        s.localDate,
        (rawMinutesByDay.get(s.localDate) ?? 0) + credit
      );
    }
  }

  // Enforce strict 30 minutes per member per day cap for Riya
  let riyaWeeklyMinutes = 0;
  for (const dayMinutes of rawMinutesByDay.values()) {
    riyaWeeklyMinutes += Math.min(MAX_DAILY_MEMBER_MINUTES, dayMinutes);
  }
  const rawRiyaToday = rawMinutesByDay.get(todayKey) ?? 0;
  const riyaTodayMinutes = Math.min(MAX_DAILY_MEMBER_MINUTES, rawRiyaToday);
  const riyaDailyCapHit = rawRiyaToday >= MAX_DAILY_MEMBER_MINUTES;

  const fallbackReactions = createInitialReactionsByMember();

  const members: SquadMemberView[] = SQUAD_MEMBERS_SEED.map((seed) => {
    const reactions =
      squadState.reactionsByMember?.[seed.id] ?? fallbackReactions[seed.id];

    if (seed.isSelf) {
      const displayName = selfName?.trim() || seed.name;
      const initials =
        displayName.toLowerCase() === "riya"
          ? seed.initials
          : getInitials(displayName, seed.initials);
      const weeklyMinutes = riyaWeeklyMinutes;
      const contributed = weeklyMinutes > 0;
      const statusNote = latestRiyaSession
        ? `Latest: ${latestRiyaSession.workoutTitle} · auto-added to the mission.`
        : seed.statusNote;
      const lastActiveLabel =
        riyaTodayMinutes > 0
          ? "Today"
          : latestRiyaSession
          ? "This week"
          : seed.lastActiveLabel;

      return {
        ...seed,
        name: displayName,
        initials,
        statusNote,
        lastActiveLabel,
        weeklyMinutes,
        todayMinutes: riyaTodayMinutes,
        dailyCapReached: riyaDailyCapHit,
        contributed,
        reactions,
      };
    }

    return {
      ...seed,
      weeklyMinutes: seed.baseWeeklyMinutes,
      todayMinutes: seed.id === "priya" ? Math.min(MAX_DAILY_MEMBER_MINUTES, 12) : 0,
      dailyCapReached: seed.baseWeeklyMinutes >= MAX_DAILY_MEMBER_MINUTES && seed.id !== "priya",
      contributed: seed.baseWeeklyMinutes > 0,
      reactions,
    };
  });

  const totalMissionMinutes = members.reduce(
    (sum, member) => sum + member.weeklyMinutes,
    0
  );
  const milestoneUnlocked = totalMissionMinutes >= WEEKLY_MISSION_MINUTES;
  const contributorsCount = members.filter((m) => m.contributed).length;
  const everyoneContributed = contributorsCount === members.length;
  const minutesRemaining = Math.max(
    0,
    WEEKLY_MISSION_MINUTES - totalMissionMinutes
  );
  const progressPct = Math.min(
    100,
    Math.round((totalMissionMinutes / WEEKLY_MISSION_MINUTES) * 100)
  );

  let worldStage: 1 | 2 | 3 | 4 = 1;
  let worldStageLabel = "Quiet Seed";
  if (totalMissionMinutes >= WEEKLY_MISSION_MINUTES) {
    worldStage = 4;
    worldStageLabel = "Full Bloom";
  } else if (totalMissionMinutes >= 60) {
    worldStage = 3;
    worldStageLabel = "Grove Awakening";
  } else if (totalMissionMinutes >= 30) {
    worldStage = 2;
    worldStageLabel = "First Sprouts";
  }

  return {
    members,
    totalMissionMinutes,
    goalMinutes: WEEKLY_MISSION_MINUTES,
    minutesRemaining,
    progressPct,
    milestoneUnlocked,
    everyoneContributed,
    contributorsCount,
    worldStage,
    worldStageLabel,
    riyaTodayMinutes,
    riyaDailyCapHit,
  };
}
