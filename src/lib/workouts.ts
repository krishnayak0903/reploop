import { DailyTimeOption, EquipmentOption, Workout, WorkoutId } from "./types";

export const WORKOUTS: Workout[] = [
  {
    id: "morning-wake-up",
    title: "Morning Wake-Up",
    subtitle: "Gentle full-body mobility to shake off stiffness and get warm.",
    focusTag: "Mobility",
    level: "Beginner",
    estimatedMinutes: 3,
    accentLabel: "Best first win",
    exercises: [
      {
        id: "mw-neck-shoulder",
        name: "Shoulder Rolls",
        target: "Upper back & neck",
        durationSec: 30,
        cue: "Lift both shoulders slowly toward your ears, roll them back, and drop them down.",
        breathing: "Inhale rising up, exhale melting down.",
        easierOption: "Sit upright on the edge of a chair and keep circles small.",
      },
      {
        id: "mw-cat-cow",
        name: "Standing Cat-Cow",
        target: "Spine & posture",
        durationSec: 40,
        cue: "Hands above knees: gently round your back, then open your chest and look slightly forward.",
        breathing: "Exhale as you round, inhale as you open.",
        easierOption: "Keep knees slightly soft and move at half speed.",
      },
      {
        id: "mw-torso-twist",
        name: "Easy Torso Twists",
        target: "Mid-back & core",
        durationSec: 35,
        cue: "Let your arms swing softly side to side while your heels stay planted or pivot naturally.",
        breathing: "Stay relaxed with steady nose breaths.",
        easierOption: "Place hands on hips and rotate slowly right to left.",
      },
      {
        id: "mw-march",
        name: "High-Knee March",
        target: "Hips & light cardio",
        durationSec: 45,
        cue: "Stand tall and lift one knee at a time to hip comfort while pumping opposite arms.",
        breathing: "Short rhythmic breaths—never hold it.",
        easierOption: "Tap your feet low and focus on swinging arms.",
      },
      {
        id: "mw-reach-fold",
        name: "Overhead Reach",
        target: "Shoulders & lats",
        durationSec: 30,
        cue: "Reach both arms overhead, lengthen your waist, then relax arms down slowly.",
        breathing: "Deep inhale to the top, long exhale down.",
        easierOption: "Lift one arm at a time if shoulders feel tight.",
      },
    ],
  },
  {
    id: "desk-reset",
    title: "Desk Reset",
    subtitle: "Four quick moves to undo hunching, tight hips, and screen fatigue.",
    focusTag: "Posture & Core",
    level: "Beginner",
    estimatedMinutes: 3,
    accentLabel: "Midday break",
    exercises: [
      {
        id: "dr-chest-opener",
        name: "Wall Chest Opener",
        target: "Chest & front shoulders",
        durationSec: 35,
        cue: "Clasp fingers behind your back or rest hands on low back and draw elbows gently inward.",
        breathing: "Expand your ribs on each slow inhale.",
        easierOption: "Sit tall and squeeze shoulder blades together for 3 seconds.",
      },
      {
        id: "dr-hip-hinge",
        name: "Good Morning Hinge",
        target: "Hamstrings & low back",
        durationSec: 40,
        cue: "Hands behind head or on hips, push hips back with a long spine, then squeeze glutes to stand.",
        breathing: "Inhale hinging back, exhale standing tall.",
        easierOption: "Bend knees generously and hinge halfway down.",
      },
      {
        id: "dr-glute-squeeze",
        name: "Standing Glute March",
        target: "Glutes & balance",
        durationSec: 40,
        cue: "Hold a wall if helpful and lift one knee softly while squeezing the standing leg glute.",
        breathing: "Steady exhale on every lift.",
        easierOption: "Keep fingertips lightly on a desk for balance.",
      },
      {
        id: "dr-calf-raises",
        name: "Slow Calf Raises",
        target: "Calves & circulation",
        durationSec: 35,
        cue: "Rise onto the balls of both feet, pause a beat at the top, and lower down with control.",
        breathing: "Inhale up, slow exhale lowering.",
        easierOption: "Hold onto a chair back and lift only halfway.",
      },
    ],
  },
  {
    id: "first-sweat",
    title: "First Sweat",
    subtitle: "Zero-jump, low-impact circuit designed to leave you energized, not drained.",
    focusTag: "Full Body",
    level: "Beginner",
    estimatedMinutes: 4,
    accentLabel: "Energy boost",
    exercises: [
      {
        id: "fs-step-jack",
        name: "Step-Out Jacks",
        target: "Cardio warm-up",
        durationSec: 40,
        cue: "Step one foot out while raising arms overhead, return to center, and alternate sides.",
        breathing: "Match a brisk exhale to each step out.",
        easierOption: "Keep arms at shoulder height to lower intensity.",
      },
      {
        id: "fs-chair-squat",
        name: "Box Squats",
        target: "Legs & glutes",
        durationSec: 45,
        cue: "Sit your hips back toward an imaginary chair, keep chest proud, and drive through whole feet.",
        breathing: "Inhale down, exhale pressing up.",
        easierOption: "Tap down to an actual chair or sofa between reps.",
      },
      {
        id: "fs-wall-pushup",
        name: "Incline Push-Ups",
        target: "Chest, arms & core",
        durationSec: 40,
        cue: "Hands on a wall or sturdy counter, lower chest smoothly toward the surface, then press away.",
        breathing: "Inhale lowering, exhale pushing away.",
        easierOption: "Stand closer to the wall for a lighter angle.",
      },
      {
        id: "fs-reverse-lunge",
        name: "Shallow Step-Backs",
        target: "Quads & balance",
        durationSec: 45,
        cue: "Step one foot straight back softly, bend front knee slightly, then step forward cleanly.",
        breathing: "Exhale as you return to standing.",
        easierOption: "Use a counter for balance and take a shorter step.",
      },
      {
        id: "fs-recovery-march",
        name: "Cooldown Shakeout",
        target: "Full body recovery",
        durationSec: 40,
        cue: "Walk in place gently, roll shoulders loose, and let your heart rate glide back down.",
        breathing: "Long 4-second inhales, 6-second exhales.",
        easierOption: "Stand still and take deep belly breaths.",
      },
    ],
  },
];

export const COMEBACK_WORKOUT: Workout = {
  id: "comeback-reset",
  title: "5-Min Comeback Reset",
  subtitle: "A gentle, zero-guilt restart to wake your joints back up at your own pace.",
  focusTag: "Comeback",
  level: "Beginner",
  estimatedMinutes: 5,
  accentLabel: "Gentle restart",
  exercises: [
    {
      id: "cb-neck-shoulder",
      name: "Soft Shoulder Rolls",
      target: "Neck & upper back",
      durationSec: 60,
      cue: "Take slow, unhurried shoulder circles backward. Drop your jaw and let tension leave on every exhale.",
      breathing: "Inhale smoothly for 4, exhale gently for 4.",
      easierOption: "Sit comfortably in a chair and alternate one shoulder at a time.",
    },
    {
      id: "cb-chest-opener",
      name: "Easy Chest Opener",
      target: "Chest & posture",
      durationSec: 60,
      cue: "Rest your hands lightly behind your head or on your hips and gently widen your elbows while standing tall.",
      breathing: "Expand through your ribs with relaxed nose breaths.",
      easierOption: "Keep elbows lower and just squeeze shoulder blades softly.",
    },
    {
      id: "cb-hip-circles",
      name: "Slow Hip Circles",
      target: "Hips & low back",
      durationSec: 60,
      cue: "Hands on hips, draw easy slow circles one direction, then switch halfway through to loosen stiff hips.",
      breathing: "Steady and unforced throughout the minute.",
      easierOption: "Hold a wall or counter and make smaller circles.",
    },
    {
      id: "cb-easy-march",
      name: "Light March in Place",
      target: "Circulation & energy",
      durationSec: 60,
      cue: "Step gently from foot to foot at whatever pace feels friendly today. No jumping, no rushing.",
      breathing: "Rhythmic breaths—stay comfortable enough to chat.",
      easierOption: "Alternate heel lifts while keeping toes grounded.",
    },
    {
      id: "cb-reach-breath",
      name: "Overhead Reach & Breath",
      target: "Full body calm",
      durationSec: 60,
      cue: "Float both arms overhead on an inhale, soften your knees, and sweep your arms down on a long exhale.",
      breathing: "4-second inhale up, 6-second exhale down.",
      easierOption: "Raise arms just to chest height and stay seated if preferred.",
    },
  ],
};

export const ALL_WORKOUTS: Workout[] = [...WORKOUTS, COMEBACK_WORKOUT];

export function getWorkoutById(id: string): Workout | undefined {
  return ALL_WORKOUTS.find((w) => w.id === id);
}

export function getWorkoutTotalSeconds(workout: Workout): number {
  return workout.exercises.reduce((sum, ex) => sum + ex.durationSec, 0);
}

export function formatDurationCompact(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (secs === 0) return `${mins} min`;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function formatClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function isValidWorkoutId(id: string): id is WorkoutId {
  return ALL_WORKOUTS.some((w) => w.id === id);
}

export const DAILY_TIME_OPTIONS: {
  id: DailyTimeOption;
  label: string;
  hint: string;
}[] = [
  { id: "3m", label: "3 min", hint: "Quick reset" },
  { id: "5m", label: "5 min", hint: "Easy daily loop" },
  { id: "10m", label: "10+ min", hint: "Room to build" },
];

export const EQUIPMENT_OPTIONS: {
  id: EquipmentOption;
  label: string;
  hint: string;
}[] = [
  { id: "none", label: "No gear", hint: "Bodyweight only" },
  { id: "chair", label: "Chair / wall", hint: "Extra support" },
  { id: "mat", label: "Mat", hint: "Floor space" },
];

export function getEquipmentLabel(equipment?: EquipmentOption | null): string {
  switch (equipment) {
    case "chair":
      return "Chair / wall";
    case "mat":
      return "Mat";
    default:
      return "No gear";
  }
}

export function getDailyTimeLabel(dailyTime?: DailyTimeOption | null): string {
  switch (dailyTime) {
    case "5m":
      return "5 min";
    case "10m":
      return "10+ min";
    default:
      return "3 min";
  }
}

export function pickRecommendedWorkoutId(
  dailyTime: DailyTimeOption,
  equipment: EquipmentOption
): WorkoutId {
  if (equipment === "chair" && dailyTime !== "10m") {
    return "desk-reset";
  }
  if (dailyTime === "3m") {
    return "morning-wake-up";
  }
  return "first-sweat";
}
