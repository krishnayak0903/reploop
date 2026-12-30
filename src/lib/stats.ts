import { CompletedSession, OnboardingPreferences, Workout } from "./types";
import { WORKOUTS } from "./workouts";

/**
 * Formats a Date into YYYY-MM-DD in the user's local timezone
 * so weekly activity and "today" stay accurate across timezones.
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function shiftLocalDateKey(dateKey: string, offsetDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + offsetDays);
  return toLocalDateKey(dt);
}

export function getShortWeekdayLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 3);
}

export function formatFriendlyDate(iso: string): string {
  const date = new Date(iso);
  const dateKey = toLocalDateKey(date);
  const todayKey = toLocalDateKey(new Date());
  const yesterdayKey = shiftLocalDateKey(todayKey, -1);

  const time = date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  if (dateKey === todayKey) return `Today · ${time}`;
  if (dateKey === yesterdayKey) return `Yesterday · ${time}`;
  return `${date.toLocaleDateString(undefined, { month: "short", day: "numeric" })} · ${time}`;
}

export interface DayActivity {
  dateKey: string;
  label: string;
  isToday: boolean;
  sessionCount: number;
  minutes: number;
}

export function diffLocalDateKeys(fromKey: string, toKey: string): number {
  const [fy, fm, fd] = fromKey.split("-").map(Number);
  const [ty, tm, td] = toKey.split("-").map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / (1000 * 60 * 60 * 24));
}

export interface RepLoopStats {
  totalSessions: number;
  totalMinutes: number;
  todaySessions: number;
  hasCompletedToday: boolean;
  weeklyActivity: DayActivity[];
  weeklySessions: number;
  activeDaysThisWeek: number;
  daysSinceLastSession: number | null;
  favoriteWorkoutTitle: string;
  countsByWorkout: Record<string, number>;
  recommendedWorkout: Workout;
}

export function computeStats(
  sessions: CompletedSession[],
  now: Date = new Date(),
  preferences: OnboardingPreferences | null = null
): RepLoopStats {
  // Defensive deduplication by sessionId (repository also enforces this)
  const uniqueMap = new Map<string, CompletedSession>();
  for (const s of sessions) {
    if (!uniqueMap.has(s.sessionId)) {
      uniqueMap.set(s.sessionId, s);
    }
  }
  const uniqueSessions = Array.from(uniqueMap.values());

  const totalSessions = uniqueSessions.length;
  const totalSeconds = uniqueSessions.reduce((sum, s) => sum + s.durationSec, 0);
  const totalMinutes = totalSessions === 0 ? 0 : Math.max(1, Math.round(totalSeconds / 60));

  const todayKey = toLocalDateKey(now);
  const sessionsByDay = new Map<string, CompletedSession[]>();
  const countsByWorkout: Record<string, number> = {};
  let latestDateKey: string | null = null;

  for (const s of uniqueSessions) {
    const existing = sessionsByDay.get(s.localDate) ?? [];
    existing.push(s);
    sessionsByDay.set(s.localDate, existing);
    countsByWorkout[s.workoutId] = (countsByWorkout[s.workoutId] ?? 0) + 1;
    if (!latestDateKey || s.localDate > latestDateKey) {
      latestDateKey = s.localDate;
    }
  }

  const todaySessions = (sessionsByDay.get(todayKey) ?? []).length;
  const hasCompletedToday = todaySessions > 0;

  const daysSinceLastSession = latestDateKey
    ? Math.max(0, diffLocalDateKeys(latestDateKey, todayKey))
    : null;

  // Rolling 7 days ending today
  const weeklyActivity: DayActivity[] = [];
  let weeklySessions = 0;
  let activeDaysThisWeek = 0;
  for (let i = -6; i <= 0; i += 1) {
    const key = shiftLocalDateKey(todayKey, i);
    const daySessions = sessionsByDay.get(key) ?? [];
    const daySec = daySessions.reduce((sum, s) => sum + s.durationSec, 0);
    weeklySessions += daySessions.length;
    if (daySessions.length > 0) {
      activeDaysThisWeek += 1;
    }
    weeklyActivity.push({
      dateKey: key,
      label: getShortWeekdayLabel(key),
      isToday: key === todayKey,
      sessionCount: daySessions.length,
      minutes: daySessions.length === 0 ? 0 : Math.max(1, Math.round(daySec / 60)),
    });
  }

  // Favorite workout
  let favoriteWorkoutTitle = "—";
  let maxCount = 0;
  for (const w of WORKOUTS) {
    const count = countsByWorkout[w.id] ?? 0;
    if (count > maxCount) {
      maxCount = count;
      favoriteWorkoutTitle = w.title;
    }
  }

  // Recommend next workout: honor onboarding preferences when set, otherwise rotate cleanly
  const preferredWorkout = preferences
    ? WORKOUTS.find((w) => w.id === preferences.recommendedWorkoutId)
    : undefined;
  const recommendedWorkout =
    preferredWorkout ?? WORKOUTS[totalSessions % WORKOUTS.length];

  return {
    totalSessions,
    totalMinutes,
    todaySessions,
    hasCompletedToday,
    weeklyActivity,
    weeklySessions,
    activeDaysThisWeek,
    daysSinceLastSession,
    favoriteWorkoutTitle,
    countsByWorkout,
    recommendedWorkout,
  };
}

export function createSessionId(workoutId: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `sess_${workoutId}_${Date.now()}_${rand}`;
}
