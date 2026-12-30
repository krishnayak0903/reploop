"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Wind,
  X,
} from "lucide-react";
import { PrimaryButton, PrimaryLinkButton } from "@/components/PrimaryButton";
import { useRepLoop } from "@/components/RepLoopProvider";
import { createSessionId } from "@/lib/stats";
import { CompletedSession, Workout } from "@/lib/types";
import { formatClock, formatDurationCompact } from "@/lib/workouts";

const RING_SIZE = 216;
const RING_STROKE = 10;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const BURST_PARTICLES = [
  { dx: "-68px", dy: "-58px", rot: "-110deg", delay: "0ms", color: "#B7FF00" },
  { dx: "-34px", dy: "-76px", rot: "85deg", delay: "60ms", color: "#F4F7F2" },
  { dx: "0px", dy: "-84px", rot: "145deg", delay: "30ms", color: "#B7FF00" },
  { dx: "36px", dy: "-74px", rot: "-95deg", delay: "90ms", color: "#D6FF66" },
  { dx: "68px", dy: "-54px", rot: "120deg", delay: "40ms", color: "#B7FF00" },
  { dx: "-52px", dy: "-32px", rot: "70deg", delay: "110ms", color: "#F4F7F2" },
  { dx: "54px", dy: "-30px", rot: "-130deg", delay: "80ms", color: "#B7FF00" },
] as const;

interface WorkoutPlayerProps {
  workout: Workout;
}

export function WorkoutPlayer({ workout }: WorkoutPlayerProps) {
  const router = useRouter();
  const { completeSession, stats, squadSummary } = useRepLoop();

  // Stable unique session ID created once per mounted workout attempt.
  // Combined with repository deduplication, this guarantees each session counts only once.
  const sessionIdRef = useRef<string>(createSessionId(workout.id));
  const completedRef = useRef<boolean>(false);

  // High-precision active-only time tracking (strictly excludes paused intervals and 0s gaps)
  const activeMsRef = useRef<number>(0);
  const runStartedAtRef = useRef<number | null>(null);
  const moveRemainingMsRef = useRef<number>(
    (workout.exercises[0]?.durationSec ?? 30) * 1000
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(
    workout.exercises[0]?.durationSec ?? 30
  );
  const [isRunning, setIsRunning] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showEasier, setShowEasier] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [recordedSession, setRecordedSession] =
    useState<CompletedSession | null>(null);
  const [alreadyLoggedGuard, setAlreadyLoggedGuard] = useState(false);
  const [visitedIndices, setVisitedIndices] = useState<number[]>([0]);

  const totalExercises = workout.exercises.length;
  const exercise = workout.exercises[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalExercises - 1;
  const isFinished = recordedSession !== null;
  const canComplete = isLast && secondsLeft === 0 && !isFinished;

  const flushActiveTime = useCallback(() => {
    if (runStartedAtRef.current === null) return;
    const now = Date.now();
    const rawDelta = Math.max(0, now - runStartedAtRef.current);
    const activeDelta = Math.min(rawDelta, moveRemainingMsRef.current);
    activeMsRef.current += activeDelta;
    moveRemainingMsRef.current = Math.max(
      0,
      moveRemainingMsRef.current - activeDelta
    );
    runStartedAtRef.current = moveRemainingMsRef.current > 0 ? now : null;
  }, []);

  const goToExercise = useCallback(
    (nextIndex: number) => {
      flushActiveTime();
      const clamped = Math.max(0, Math.min(totalExercises - 1, nextIndex));
      const nextDurationSec = workout.exercises[clamped].durationSec;
      moveRemainingMsRef.current = nextDurationSec * 1000;
      if (isRunning && !isFinished) {
        runStartedAtRef.current = Date.now();
      } else {
        runStartedAtRef.current = null;
      }
      setElapsedSec(Math.floor(activeMsRef.current / 1000));
      setCurrentIndex(clamped);
      setSecondsLeft(nextDurationSec);
      setShowEasier(false);
      setVisitedIndices((prev) =>
        prev.includes(clamped) ? prev : [...prev, clamped]
      );
    },
    [flushActiveTime, isFinished, isRunning, totalExercises, workout.exercises]
  );

  const handlePrevious = useCallback(() => {
    if (isFirst || isFinished) return;
    goToExercise(currentIndex - 1);
  }, [currentIndex, goToExercise, isFinished, isFirst]);

  const handleNext = useCallback(() => {
    if (isLast || isFinished) return;
    goToExercise(currentIndex + 1);
  }, [currentIndex, goToExercise, isFinished, isLast]);

  const handleReplayLastMove = useCallback(() => {
    if (!isLast || isFinished) return;
    flushActiveTime();
    moveRemainingMsRef.current = exercise.durationSec * 1000;
    runStartedAtRef.current = Date.now();
    setSecondsLeft(exercise.durationSec);
    setIsRunning(true);
  }, [exercise.durationSec, flushActiveTime, isFinished, isLast]);

  const handleTogglePause = useCallback(() => {
    if (isFinished) return;

    // If pausing, immediately lock in active ms so paused duration never counts
    if (isRunning) {
      flushActiveTime();
      runStartedAtRef.current = null;
      setElapsedSec(Math.floor(activeMsRef.current / 1000));
      setSecondsLeft(Math.ceil(moveRemainingMsRef.current / 1000));
      setIsRunning(false);
      return;
    }

    // Resuming from 0 on an earlier move advances to the next move
    if (secondsLeft === 0) {
      if (!isLast) {
        const nextIdx = currentIndex + 1;
        const nextDurationSec = workout.exercises[nextIdx].durationSec;
        moveRemainingMsRef.current = nextDurationSec * 1000;
        runStartedAtRef.current = Date.now();
        setCurrentIndex(nextIdx);
        setSecondsLeft(nextDurationSec);
        setShowEasier(false);
        setVisitedIndices((prev) =>
          prev.includes(nextIdx) ? prev : [...prev, nextIdx]
        );
        setIsRunning(true);
        return;
      }
      moveRemainingMsRef.current = exercise.durationSec * 1000;
      setSecondsLeft(exercise.durationSec);
    }

    runStartedAtRef.current = Date.now();
    setIsRunning(true);
  }, [
    currentIndex,
    exercise.durationSec,
    flushActiveTime,
    isFinished,
    isLast,
    isRunning,
    secondsLeft,
    workout.exercises,
  ]);

  const handleComplete = useCallback(() => {
    // Strictly allow completion ONLY on the last move after its timer reaches 0
    if (!isLast || secondsLeft > 0 || moveRemainingMsRef.current > 0) {
      return;
    }

    // Immediate in-memory lock to stop rapid double-clicks
    if (completedRef.current) {
      setAlreadyLoggedGuard(true);
      return;
    }
    completedRef.current = true;
    flushActiveTime();
    runStartedAtRef.current = null;
    setIsRunning(false);

    const activeSeconds = Math.max(1, Math.round(activeMsRef.current / 1000));
    setElapsedSec(Math.floor(activeMsRef.current / 1000));

    const result = completeSession({
      sessionId: sessionIdRef.current,
      workoutId: workout.id,
      durationSec: activeSeconds,
      exercisesCompleted: Math.max(visitedIndices.length, 1),
      totalExercises,
    });

    if (!result.recorded) {
      setAlreadyLoggedGuard(true);
    }
    setRecordedSession(result.session);
  }, [
    completeSession,
    flushActiveTime,
    isLast,
    secondsLeft,
    totalExercises,
    visitedIndices.length,
    workout.id,
  ]);

  // Core active countdown interval (runs ONLY while unpaused and move time remains)
  const isTimerZero = secondsLeft === 0;
  useEffect(() => {
    if (!isRunning || isFinished || isTimerZero) {
      flushActiveTime();
      runStartedAtRef.current = null;
      return;
    }

    runStartedAtRef.current = Date.now();

    const timer = window.setInterval(() => {
      flushActiveTime();
      const nextElapsed = Math.floor(activeMsRef.current / 1000);
      const nextSecondsLeft = Math.ceil(moveRemainingMsRef.current / 1000);
      setElapsedSec(nextElapsed);
      setSecondsLeft(nextSecondsLeft);
      if (nextSecondsLeft <= 0) {
        runStartedAtRef.current = null;
      }
    }, 200);

    return () => {
      flushActiveTime();
      runStartedAtRef.current = null;
      window.clearInterval(timer);
    };
  }, [flushActiveTime, isFinished, isRunning, isTimerZero]);

  // Auto-advance when an intermediate exercise reaches 0, or pause cleanly on final move
  useEffect(() => {
    if (secondsLeft !== 0 || isFinished || !isRunning) return;

    if (isLast) {
      setIsRunning(false);
      return;
    }

    const advanceTimeout = window.setTimeout(() => {
      goToExercise(currentIndex + 1);
    }, 550);

    return () => window.clearTimeout(advanceTimeout);
  }, [currentIndex, goToExercise, isFinished, isLast, isRunning, secondsLeft]);

  // Progress ring stroke calculation
  const progressFraction =
    exercise.durationSec > 0
      ? Math.max(0, Math.min(1, secondsLeft / exercise.durationSec))
      : 0;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progressFraction);

  const timerStatus = canComplete
    ? "READY TO COMPLETE"
    : isRunning
    ? "ACTIVE"
    : "PAUSED";

  // Completion View
  if (recordedSession) {
    return (
      <main className="flex-1 flex flex-col justify-between px-5 pt-10 pb-8">
        <div>
          <div className="flex items-center justify-end">
            <Link
              href="/home"
              aria-label="Close summary"
              className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/[0.09] flex items-center justify-center text-ink-secondary hover:text-ink-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X size={18} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 flex flex-col items-center text-center relative">
            <div className="relative">
              {squadSummary.milestoneUnlocked && (
                <div
                  className="pointer-events-none absolute inset-0"
                  aria-hidden="true"
                >
                  {BURST_PARTICLES.map((p, idx) => (
                    <span
                      key={idx}
                      className="absolute top-1/2 left-1/2 w-2 h-2 rounded-sm animate-reploop-confetti"
                      style={
                        {
                          backgroundColor: p.color,
                          animationDelay: p.delay,
                          "--dx": p.dx,
                          "--dy": p.dy,
                          "--rot": p.rot,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              )}
              <div className="w-20 h-20 rounded-full bg-accent/[0.14] border border-accent/35 flex items-center justify-center shadow-accent animate-reploop-pop">
                <Check
                  size={36}
                  strokeWidth={3}
                  className="text-accent"
                  aria-hidden="true"
                />
              </div>
            </div>

            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
              {alreadyLoggedGuard ? "Already recorded" : "Session Complete"}
            </p>
            <h1 className="mt-2 text-[30px] font-extrabold tracking-[-0.03em] leading-[1.12] text-ink-primary">
              Small win locked in.
            </h1>
            <p className="mt-2 text-[14px] text-ink-secondary max-w-[300px] leading-relaxed">
              You finished {workout.title}. Active time recorded—pauses excluded.
            </p>
          </div>

          <div className="mt-6 reploop-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.07]">
              <span className="text-[13px] text-ink-secondary">Workout</span>
              <span className="text-[14px] font-bold text-ink-primary">
                {workout.title}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-[20px] font-extrabold tabular-nums text-ink-primary">
                  {formatDurationCompact(recordedSession.durationSec)}
                </p>
                <p className="text-[11px] font-medium text-ink-secondary mt-0.5">
                  Active time
                </p>
              </div>
              <div>
                <p className="text-[20px] font-extrabold tabular-nums text-accent flex items-center justify-center gap-1">
                  <CalendarCheck2 size={16} aria-hidden="true" />
                  {stats.activeDaysThisWeek}/7
                </p>
                <p className="text-[11px] font-medium text-ink-secondary mt-0.5">
                  Active days
                </p>
              </div>
              <div>
                <p className="text-[20px] font-extrabold tabular-nums text-ink-primary">
                  {stats.totalSessions}
                </p>
                <p className="text-[11px] font-medium text-ink-secondary mt-0.5">
                  Total wins
                </p>
              </div>
            </div>

            <div className="pt-3.5 border-t border-white/[0.07] flex items-center justify-center gap-1.5 text-[12px] font-semibold text-accent">
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>Counted once · Saved locally on this device</span>
            </div>
          </div>

          {/* Automatic Squad Milestone Update Card */}
          {squadSummary.milestoneUnlocked && (
            <div className="mt-4 reploop-card p-4 border-accent/35 relative overflow-hidden animate-reploop-pop">
              <div
                className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full bg-accent/[0.15] blur-2xl animate-reploop-glow"
                aria-hidden="true"
              />
              <div className="relative flex items-start gap-3">
                <div className="w-10 h-10 rounded-[12px] bg-accent/[0.16] border border-accent/35 flex items-center justify-center shrink-0 text-accent">
                  <Award size={19} aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[12px] font-bold text-ink-primary">
                      Squad mission unlocked!
                    </span>
                    <span className="text-[11px] font-bold text-accent tabular-nums">
                      {squadSummary.totalMissionMinutes}/{squadSummary.goalMinutes} min
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-ink-secondary leading-relaxed">
                    Your workout automatically updated the squad world to Full
                    Bloom.
                  </p>
                  {squadSummary.everyoneContributed && (
                    <span className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent text-accent-ink text-[11px] font-extrabold">
                      <Sparkles size={12} aria-hidden="true" />
                      Everyone contributed
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <footer className="pt-8 space-y-2.5">
          <PrimaryLinkButton href="/home">Back to Home</PrimaryLinkButton>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/squad"
              className="h-11 rounded-[12px] inline-flex items-center justify-center text-[13px] font-semibold text-accent hover:bg-white/[0.04] transition-colors"
            >
              Open Squad World
            </Link>
            <Link
              href="/progress"
              className="h-11 rounded-[12px] inline-flex items-center justify-center text-[13px] font-semibold text-ink-secondary hover:text-ink-primary transition-colors"
            >
              View Progress
            </Link>
          </div>
        </footer>
      </main>
    );
  }

  return (
    <main className="flex-1 flex flex-col justify-between px-5 pt-6 pb-8">
      {/* Header & Stepper (top Complete button removed) */}
      <div>
        <header className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowExitConfirm(true)}
            aria-label="Exit workout"
            className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/[0.09] flex items-center justify-center text-ink-primary hover:bg-white/[0.08] shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X size={18} aria-hidden="true" />
          </button>

          <div className="text-center min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-ink-secondary truncate">
              {workout.title}
            </p>
            <p className="text-[13px] font-bold text-ink-primary tabular-nums mt-0.5">
              Move {currentIndex + 1} of {totalExercises}
            </p>
          </div>

          <div className="w-10 h-10 shrink-0" aria-hidden="true" />
        </header>

        {/* Segmented Progress Bar */}
        <div
          className="mt-5 grid gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${totalExercises}, minmax(0, 1fr))`,
          }}
          aria-label={`Workout progress: step ${currentIndex + 1} of ${totalExercises}`}
        >
          {workout.exercises.map((ex, idx) => {
            const fillPct =
              idx < currentIndex
                ? 100
                : idx === currentIndex
                ? Math.round((1 - progressFraction) * 100)
                : 0;
            return (
              <div
                key={ex.id}
                className="h-1.5 rounded-full bg-white/[0.09] overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-accent transition-all duration-200"
                  style={{
                    width: `${Math.max(idx === currentIndex ? 12 : 0, fillPct)}%`,
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Center Countdown Ring */}
        <section className="mt-7 flex flex-col items-center">
          <div
            className="relative"
            style={{ width: RING_SIZE, height: RING_SIZE }}
          >
            <svg
              width={RING_SIZE}
              height={RING_SIZE}
              viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
              className="-rotate-90"
              aria-hidden="true"
            >
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={RING_STROKE}
              />
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                stroke="#B7FF00"
                strokeWidth={RING_STROKE}
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-200 ease-linear"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className={`text-[10px] font-bold uppercase tracking-[0.14em] ${
                  isRunning || canComplete ? "text-accent" : "text-ink-secondary"
                }`}
              >
                {timerStatus}
              </span>
              <span
                className="mt-1 text-[48px] font-extrabold leading-none tracking-[-0.04em] tabular-nums text-ink-primary"
                aria-live="off"
              >
                {formatClock(secondsLeft)}
              </span>
              <span className="mt-2 text-[12px] font-medium text-ink-secondary tabular-nums">
                {formatClock(elapsedSec)} active
              </span>
            </div>
          </div>

          <h1 className="mt-6 text-[26px] font-extrabold tracking-[-0.025em] text-center text-ink-primary leading-tight">
            {exercise.name}
          </h1>
          <p className="mt-1.5 text-[13px] font-semibold text-accent">
            {exercise.target}
          </p>
        </section>

        {/* Form Cue Card */}
        <section className="mt-6 reploop-card p-4">
          <p className="text-[14px] leading-[1.55] text-ink-primary">
            {exercise.cue}
          </p>

          <div className="mt-3 pt-3 border-t border-white/[0.07] flex items-start gap-2 text-[12px] text-ink-secondary">
            <Wind
              size={14}
              className="text-accent shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>{exercise.breathing}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowEasier((prev) => !prev)}
            className="mt-3 text-[12px] font-semibold text-accent hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            {showEasier ? "Hide easier option" : "Need an easier option?"}
          </button>

          {showEasier && (
            <p className="mt-1.5 text-[12px] leading-relaxed text-ink-secondary">
              {exercise.easierOption}
            </p>
          )}
        </section>
      </div>

      {/* Controls: strictly ONE primary lime button */}
      <footer className="pt-6 space-y-3">
        {isLast && secondsLeft > 0 && (
          <p className="text-center text-[12px] text-ink-secondary">
            Finish this final move&apos;s timer to unlock Complete Workout.
          </p>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={isFirst}
            className="h-12 rounded-[14px] bg-white/[0.04] border border-white/[0.09] text-[14px] font-semibold text-ink-primary inline-flex items-center justify-center gap-1.5 transition-colors hover:bg-white/[0.08] disabled:opacity-35 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ChevronLeft size={17} aria-hidden="true" />
            <span>Prev</span>
          </button>

          {canComplete ? (
            <button
              type="button"
              onClick={handleReplayLastMove}
              className="h-12 rounded-[14px] bg-white/[0.04] border border-white/[0.09] text-[14px] font-semibold text-ink-primary inline-flex items-center justify-center gap-1.5 transition-colors hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Replay move</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              disabled={isLast}
              className="h-12 rounded-[14px] bg-white/[0.04] border border-white/[0.09] text-[14px] font-semibold text-ink-primary inline-flex items-center justify-center gap-1.5 transition-colors hover:bg-white/[0.08] disabled:opacity-35 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>Next</span>
              <ChevronRight size={17} aria-hidden="true" />
            </button>
          )}
        </div>

        {canComplete ? (
          <PrimaryButton onClick={handleComplete}>
            <Check size={18} strokeWidth={2.8} aria-hidden="true" />
            <span>Complete Workout</span>
          </PrimaryButton>
        ) : (
          <PrimaryButton onClick={handleTogglePause}>
            {isRunning ? (
              <>
                <Pause size={17} fill="#101800" aria-hidden="true" />
                <span>Pause Timer</span>
              </>
            ) : (
              <>
                <Play size={17} fill="#101800" aria-hidden="true" />
                <span>Resume Timer</span>
              </>
            )}
          </PrimaryButton>
        )}
      </footer>

      {/* Inline Exit Confirmation Overlay */}
      {showExitConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-dialog-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm px-4 pb-6"
        >
          <div className="w-full max-w-[398px] reploop-card p-5 shadow-glass">
            <h2
              id="exit-dialog-title"
              className="text-[18px] font-extrabold text-ink-primary"
            >
              Leave this workout?
            </h2>
            <p className="mt-1.5 text-[13px] text-ink-secondary leading-relaxed">
              This session hasn&apos;t been completed yet, so it won&apos;t count
              toward your wins or squad mission.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="h-11 rounded-[12px] bg-white/[0.06] border border-white/[0.1] text-[13px] font-bold text-ink-primary hover:bg-white/[0.1]"
              >
                Keep going
              </button>
              <button
                type="button"
                onClick={() => router.push("/home")}
                className="h-11 rounded-[12px] bg-white/[0.03] border border-white/[0.09] text-[13px] font-semibold text-ink-secondary hover:text-ink-primary"
              >
                Exit to Home
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
