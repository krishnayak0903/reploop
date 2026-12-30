"use client";

import React from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Feather,
  Play,
  Sparkles,
  Trophy,
} from "lucide-react";
import { AskLoopAiCard } from "@/components/AskLoopAiCard";
import { BottomNav } from "@/components/BottomNav";
import { BrandMark } from "@/components/BrandMark";
import { PrimaryLinkButton } from "@/components/PrimaryButton";
import { useRepLoop } from "@/components/RepLoopProvider";
import {
  COMEBACK_WORKOUT,
  formatDurationCompact,
  getEquipmentLabel,
  getWorkoutTotalSeconds,
  WORKOUTS,
} from "@/lib/workouts";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function HomePage() {
  const { state, stats, isHydrated, setPreviewDaysAway } = useRepLoop();
  const featured = stats.recommendedWorkout;
  const featuredSec = getWorkoutTotalSeconds(featured);
  const comebackSec = getWorkoutTotalSeconds(COMEBACK_WORKOUT);

  const realDaysAway = stats.daysSinceLastSession;
  const isComebackMode =
    isHydrated &&
    (state.previewDaysAway ||
      (!stats.hasCompletedToday && realDaysAway !== null && realDaysAway >= 3));
  const displayDaysAway = state.previewDaysAway ? 4 : realDaysAway ?? 0;

  const totalWins = isHydrated ? stats.totalSessions : 0;
  const activeDaysThisWeek = isHydrated ? stats.activeDaysThisWeek : 0;
  const prefs = isHydrated ? state.onboarding.preferences : null;
  const nickname = prefs?.nickname?.trim() || "";
  const equipmentLabel = getEquipmentLabel(prefs?.equipment);
  const greetingText = isHydrated
    ? nickname
      ? `${getGreeting()}, ${nickname}`
      : getGreeting()
    : "Welcome back";

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-5 pt-7 pb-28">
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark size={28} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-secondary leading-none">
                REPLOOP
              </p>
              <p className="text-[14px] font-bold text-ink-primary mt-0.5 leading-none truncate">
                {greetingText}
              </p>
            </div>
          </div>

          <div
            className="h-9 px-3 rounded-full border border-white/[0.09] bg-card-start/80 inline-flex items-center gap-2.5 shrink-0"
            aria-label={`Total wins ${totalWins}, active days this week ${activeDaysThisWeek} of 7`}
          >
            <span className="inline-flex items-center gap-1">
              <Trophy size={13} className="text-accent" aria-hidden="true" />
              <span className="text-[12px] font-bold tabular-nums text-ink-primary">
                {totalWins}
              </span>
            </span>
            <span className="w-px h-3.5 bg-white/[0.12]" aria-hidden="true" />
            <span className="inline-flex items-center gap-1">
              <CalendarCheck2
                size={13}
                className="text-accent"
                aria-hidden="true"
              />
              <span className="text-[12px] font-bold tabular-nums text-ink-primary">
                {activeDaysThisWeek}/7
              </span>
            </span>
          </div>
        </header>

        {/* Hero: Comeback Mode or One Small Win */}
        {isComebackMode ? (
          <section
            className="mt-6 reploop-card p-5 relative overflow-hidden border-accent/25"
            aria-labelledby="comeback-mode-heading"
          >
            <div
              className="pointer-events-none absolute -top-14 -right-10 w-44 h-44 rounded-full bg-accent/[0.1] blur-2xl"
              aria-hidden="true"
            />

            <div className="relative">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.09em] text-accent">
                  <Feather size={13} aria-hidden="true" />
                  Comeback Mode · {displayDaysAway} days away
                </span>
                <span className="text-[12px] font-semibold text-ink-secondary tabular-nums">
                  {formatDurationCompact(comebackSec)}
                </span>
              </div>

              <h1
                id="comeback-mode-heading"
                className="mt-3 text-[24px] font-extrabold tracking-[-0.025em] leading-[1.15] text-ink-primary"
              >
                Welcome back, {nickname || "Riya"}.
              </h1>

              <p className="mt-2 text-[14px] leading-[1.55] text-ink-secondary">
                No guilt, nothing lost. Ease back in with a gentle 5-minute
                restart designed just for picking things back up.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-[12px] font-medium text-ink-secondary">
                <span className="px-2.5 py-1 rounded-full bg-accent/[0.1] border border-accent/25 text-accent font-semibold">
                  Gentle restart
                </span>
                <span>{COMEBACK_WORKOUT.exercises.length} calm moves</span>
                <span aria-hidden="true">·</span>
                <span>Zero pressure</span>
              </div>

              <div className="mt-5">
                <PrimaryLinkButton href={`/workout/${COMEBACK_WORKOUT.id}`}>
                  <Play size={16} fill="#101800" aria-hidden="true" />
                  <span>Start 5-Min Restart</span>
                </PrimaryLinkButton>
              </div>
            </div>
          </section>
        ) : (
          <section
            className="mt-6 reploop-card p-5 relative overflow-hidden"
            aria-labelledby="one-small-win-heading"
          >
            <div
              className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-accent/[0.08] blur-2xl"
              aria-hidden="true"
            />

            <div className="relative">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.09em] text-accent">
                  {isHydrated && stats.hasCompletedToday ? (
                    <>
                      <CheckCircle2 size={13} aria-hidden="true" />
                      Today&apos;s Win Done
                    </>
                  ) : (
                    <>
                      <Sparkles size={13} aria-hidden="true" />
                      One Small Win
                    </>
                  )}
                </span>
                <span className="text-[12px] font-semibold text-ink-secondary tabular-nums">
                  {formatDurationCompact(featuredSec)}
                </span>
              </div>

              <h1
                id="one-small-win-heading"
                className="mt-3 text-[24px] font-extrabold tracking-[-0.025em] leading-[1.15] text-ink-primary"
              >
                {isHydrated && stats.hasCompletedToday
                  ? "Momentum locked in."
                  : featured.title}
              </h1>

              <p className="mt-2 text-[14px] leading-[1.55] text-ink-secondary">
                {isHydrated && stats.hasCompletedToday
                  ? `You logged ${stats.todaySessions} ${
                      stats.todaySessions === 1 ? "win" : "wins"
                    } today. Want a light bonus loop with ${featured.title}?`
                  : featured.subtitle}
              </p>

              <div className="mt-4 flex items-center gap-3 text-[12px] font-medium text-ink-secondary">
                <span className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.07]">
                  {featured.focusTag}
                </span>
                <span>{featured.exercises.length} guided moves</span>
                <span aria-hidden="true">·</span>
                <span>{equipmentLabel}</span>
              </div>

              <div className="mt-5">
                <PrimaryLinkButton href={`/workout/${featured.id}`}>
                  <Play size={16} fill="#101800" aria-hidden="true" />
                  <span>
                    {isHydrated && stats.hasCompletedToday
                      ? "Start Bonus Win"
                      : "Start One Small Win"}
                  </span>
                </PrimaryLinkButton>
              </div>
            </div>
          </section>
        )}

        {/* Labelled Demo Toggle for Comeback Mode */}
        <div className="mt-3 px-3.5 py-2.5 rounded-[14px] border border-white/[0.09] bg-white/[0.025] flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.1em] px-1.5 py-0.5 rounded bg-white/[0.06] text-ink-secondary border border-white/[0.08] shrink-0">
              Demo
            </span>
            <label
              htmlFor="preview-days-away-toggle"
              className="text-[13px] font-semibold text-ink-primary truncate cursor-pointer"
            >
              Preview: 4 days away
            </label>
          </div>
          <button
            id="preview-days-away-toggle"
            type="button"
            role="switch"
            aria-checked={isHydrated && state.previewDaysAway}
            onClick={() => setPreviewDaysAway(!state.previewDaysAway)}
            className={`relative w-11 h-6 rounded-full border transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
              isHydrated && state.previewDaysAway
                ? "bg-accent border-accent"
                : "bg-white/[0.08] border-white/[0.14]"
            }`}
          >
            <span
              className={`block w-4 h-4 rounded-full transition-transform duration-150 ${
                isHydrated && state.previewDaysAway
                  ? "translate-x-[22px] bg-accent-ink"
                  : "translate-x-[3px] bg-ink-primary/80"
              }`}
            />
          </button>
        </div>

        {/* Weekly Summary: Total wins & Active days this week */}
        <section
          className="mt-4 reploop-card p-4"
          aria-label="This week summary and last 7 days activity"
        >
          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <div className="rounded-[13px] bg-white/[0.03] border border-white/[0.07] px-3 py-2.5">
              <p className="text-[11px] font-semibold text-ink-secondary flex items-center gap-1">
                <Trophy size={12} className="text-accent" aria-hidden="true" />
                Total wins
              </p>
              <p className="mt-1 text-[20px] font-extrabold tabular-nums text-ink-primary leading-none">
                {totalWins}
              </p>
            </div>
            <div className="rounded-[13px] bg-white/[0.03] border border-white/[0.07] px-3 py-2.5">
              <p className="text-[11px] font-semibold text-ink-secondary flex items-center gap-1">
                <CalendarCheck2
                  size={12}
                  className="text-accent"
                  aria-hidden="true"
                />
                Active days this week
              </p>
              <p className="mt-1 text-[20px] font-extrabold tabular-nums text-ink-primary leading-none">
                {activeDaysThisWeek}
                <span className="text-[13px] font-bold text-ink-secondary ml-0.5">
                  /7
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[13px] font-bold text-ink-primary">
              Last 7 days
            </h2>
            <span className="text-[12px] text-ink-secondary tabular-nums">
              {isHydrated ? stats.totalMinutes : 0} active min total
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {stats.weeklyActivity.map((day) => {
              const active = isHydrated && day.sessionCount > 0;
              return (
                <div
                  key={day.dateKey}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div
                    className={`w-full aspect-square max-w-[38px] rounded-[11px] flex items-center justify-center border transition-colors ${
                      active
                        ? "bg-accent border-accent text-accent-ink"
                        : day.isToday
                        ? "bg-white/[0.04] border-accent/45 text-ink-primary"
                        : "bg-white/[0.025] border-white/[0.07] text-ink-secondary"
                    }`}
                  >
                    {active ? (
                      <CheckCircle2
                        size={15}
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          day.isToday ? "bg-accent" : "bg-white/20"
                        }`}
                      />
                    )}
                  </div>
                  <span
                    className={`text-[11px] font-semibold leading-none ${
                      day.isToday ? "text-ink-primary" : "text-ink-secondary"
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Ask Loop AI */}
        <AskLoopAiCard
          context={{
            nickname: nickname || undefined,
            dailyTime: prefs?.dailyTime,
            equipment: prefs?.equipment,
            recommendedWorkoutTitle: featured.title,
            totalSessions: totalWins,
          }}
        />

        {/* Beginner Workouts */}
        <section className="mt-6" aria-labelledby="workouts-heading">
          <div className="flex items-center justify-between mb-3">
            <h2
              id="workouts-heading"
              className="text-[15px] font-bold text-ink-primary tracking-[-0.01em]"
            >
              Beginner loops
            </h2>
            <Link
              href="/onboarding"
              className="text-[12px] font-semibold text-ink-secondary hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              Edit setup
            </Link>
          </div>

          <div className="space-y-3">
            {WORKOUTS.map((workout, index) => {
              const totalSec = getWorkoutTotalSeconds(workout);
              const doneCount = isHydrated
                ? stats.countsByWorkout[workout.id] ?? 0
                : 0;
              const isNext = workout.id === featured.id;

              return (
                <Link
                  key={workout.id}
                  href={`/workout/${workout.id}`}
                  className="block reploop-card p-4 transition-colors hover:border-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-ink-secondary tabular-nums">
                          0{index + 1}
                        </span>
                        <span className="text-[11px] font-semibold text-accent">
                          {isNext ? "Recommended" : workout.focusTag}
                        </span>
                        {doneCount > 0 && (
                          <span className="text-[11px] font-semibold text-ink-secondary px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.08] tabular-nums">
                            {doneCount}× done
                          </span>
                        )}
                      </div>

                      <h3 className="mt-1 text-[16px] font-bold text-ink-primary truncate">
                        {workout.title}
                      </h3>

                      <div className="mt-1.5 flex items-center gap-3 text-[12px] text-ink-secondary">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock size={12} aria-hidden="true" />
                          {formatDurationCompact(totalSec)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{workout.exercises.length} moves</span>
                        <span aria-hidden="true">·</span>
                        <span>{workout.level}</span>
                      </div>
                    </div>

                    <div className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0 text-ink-primary">
                      <ChevronRight size={17} aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
