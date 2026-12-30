export type WorkoutId =
  | "morning-wake-up"
  | "desk-reset"
  | "first-sweat"
  | "comeback-reset";

export type DailyTimeOption = "3m" | "5m" | "10m";

export type EquipmentOption = "none" | "chair" | "mat";

export interface OnboardingPreferences {
  nickname: string;
  dailyTime: DailyTimeOption;
  equipment: EquipmentOption;
  recommendedWorkoutId: WorkoutId;
}

export interface OnboardingState {
  status: "pending" | "completed" | "skipped";
  preferences: OnboardingPreferences | null;
}

export type SquadMemberId = "sam" | "jordan" | "priya" | "riya";

export type CheerReactionKey = "clap" | "power" | "spark";

export interface Exercise {
  id: string;
  name: string;
  target: string;
  durationSec: number;
  cue: string;
  breathing: string;
  easierOption: string;
}

export interface Workout {
  id: WorkoutId;
  title: string;
  subtitle: string;
  focusTag: string;
  level: "Beginner";
  estimatedMinutes: number;
  accentLabel: string;
  exercises: Exercise[];
}

export interface CompletedSession {
  sessionId: string;
  workoutId: WorkoutId;
  workoutTitle: string;
  completedAt: string; // ISO string
  localDate: string; // YYYY-MM-DD in local timezone
  durationSec: number;
  exercisesCompleted: number;
  totalExercises: number;
}

export interface CompleteSessionInput {
  sessionId: string;
  workoutId: WorkoutId;
  durationSec: number;
  exercisesCompleted: number;
  totalExercises: number;
}

export interface CheerReactionState {
  clap: number;
  power: number;
  spark: number;
  myReactions: CheerReactionKey[];
}

export interface SquadMemberSeed {
  id: SquadMemberId;
  name: string;
  initials: string;
  isSelf?: boolean;
  isDemoFriend?: boolean;
  baseWeeklyMinutes: number;
  statusNote: string;
  lastActiveLabel: string;
}

export interface SquadMemberView extends SquadMemberSeed {
  weeklyMinutes: number;
  todayMinutes: number;
  dailyCapReached: boolean;
  contributed: boolean;
  reactions: CheerReactionState;
}

export interface SquadState {
  reactionsByMember: Record<SquadMemberId, CheerReactionState>;
  celebrationSeen: boolean;
}

export interface AppState {
  version: 2;
  hasSeenWelcome: boolean;
  onboarding: OnboardingState;
  completedSessions: CompletedSession[];
  squad: SquadState;
  previewDaysAway: boolean;
  lastResetAt: string | null;
}

export interface SaveOnboardingInput {
  nickname: string;
  dailyTime: DailyTimeOption;
  equipment: EquipmentOption;
}

export interface CompleteSessionResult {
  state: AppState;
  recorded: boolean;
  session: CompletedSession;
}

/**
 * Single data interface for REPLOOP.
 * Currently backed by localStorage; can be swapped for any backend later
 * without changing UI components.
 */
export interface RepLoopRepository {
  loadState(): AppState;
  markWelcomeSeen(): AppState;
  saveOnboarding(input: SaveOnboardingInput): AppState;
  skipOnboarding(): AppState;
  completeSession(input: CompleteSessionInput): CompleteSessionResult;
  toggleMemberReaction(
    memberId: SquadMemberId,
    reaction: CheerReactionKey
  ): AppState;
  markMilestoneCelebrationSeen(): AppState;
  setPreviewDaysAway(enabled: boolean): AppState;
  resetAllData(): AppState;
}
