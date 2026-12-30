"use client";

import React, { useState } from "react";
import {
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { PrimaryLinkButton } from "@/components/PrimaryButton";
import { useRepLoop } from "@/components/RepLoopProvider";
import { formatFriendlyDate } from "@/lib/stats";
import { formatDurationCompact } from "@/lib/workouts";

export default function ProgressPage() {
  const { state, stats, isHydrated, resetAllData } = useRepLoop();
  const [confirmingReset, setConfirmingReset] = useState(false);

  const maxBarMinutes = Math.max(
    3,
    ...stats.weeklyActivity.map((d) => d.minutes)
  );

  const handleConfirmReset = () => {
    resetAllData();
    setConfirmingReset(false);
  };

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-5 pt-7 pb-28">
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
            Stored On Device
          </p>
          <h1 className="mt-1 text-[28px] font-extrabold tracking-[-0.03em] text-ink-primary">
            Progress
          </h1>
          <p className="mt-1 text-[13px] text-ink-secondary">
            Every unique workout session counts once toward your loop.
          </p>
        </header>

        {/* Stats Grid */}
        <section
          className="mt-5 grid grid-cols-2 gap-3"
          aria-label="Key metrics"
        >
          <div className="reploop-card p-4">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-secondary">
              <Trophy size={14} className="text-accent" aria-hidden="true" />
              Total wins
            </div>
            <p className="mt-2 text-[28px] font-extrabold tabular-nums tracking-[-0.03em] text-ink-primary">
              {isHydrated ? stats.totalSessions : 0}
            </p>
          </div>

          <div className="reploop-card p-4">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-secondary">
              <CalendarCheck2
                size={14}
                className="text-accent"
                aria-hidden="true"
              />
              Active days
            </div>
            <p className="mt-2 text-[28px] font-extrabold tabular-nums tracking-[-0.03em] text-ink-primary">
              {isHydrated ? stats.activeDaysThisWeek : 0}
              <span className="text-[15px] font-bold text-ink-secondary ml-1">
                /7 this wk
              </span>
            </p>
          </div>

          <div className="reploop-card p-4">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-secondary">
              <Clock size={14} className="text-accent" aria-hidden="true" />
              Active time
            </div>
            <p className="mt-2 text-[28px] font-extrabold tabular-nums tracking-[-0.03em] text-ink-primary">
              {isHydrated ? stats.totalMinutes : 0}
              <span className="text-[15px] font-bold text-ink-secondary ml-1">
                min
              </span>
            </p>
          </div>

          <div className="reploop-card p-4">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-secondary">
              <CheckCircle2
                size={14}
                className="text-accent"
                aria-hidden="true"
              />
              Top loop
            </div>
            <p className="mt-2 text-[15px] font-bold leading-snug text-ink-primary line-clamp-2">
              {isHydrated ? stats.favoriteWorkoutTitle : "—"}
            </p>
          </div>
        </section>

        {/* 7-Day Activity Bar Chart */}
        <section className="mt-4 reploop-card p-4" aria-label="Weekly chart">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[14px] font-bold text-ink-primary">
              7-day rhythm
            </h2>
            <span className="text-[12px] text-ink-secondary tabular-nums">
              {isHydrated ? stats.weeklySessions : 0} logged
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-[96px]">
            {stats.weeklyActivity.map((day) => {
              const active = isHydrated && day.sessionCount > 0;
              const pct = active
                ? Math.max(22, Math.round((day.minutes / maxBarMinutes) * 100))
                : 10;

              return (
                <div
                  key={day.dateKey}
                  className="flex flex-col items-center justify-end gap-2 h-full"
                >
                  <div className="w-full max-w-[26px] h-[68px] rounded-[8px] bg-white/[0.04] flex items-end overflow-hidden p-0.5">
                    <div
                      className={`w-full rounded-[6px] transition-all duration-300 ${
                        active ? "bg-accent" : "bg-white/[0.09]"
                      }`}
                      style={{ height: `${pct}%` }}
                    />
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

        {/* Single primary CTA */}
        <div className="mt-4">
          <PrimaryLinkButton href={`/workout/${stats.recommendedWorkout.id}`}>
            <Play size={16} fill="#101800" aria-hidden="true" />
            <span>Start Next Session</span>
          </PrimaryLinkButton>
        </div>

        {/* History List */}
        <section className="mt-6" aria-labelledby="history-heading">
          <div className="flex items-center justify-between mb-3">
            <h2
              id="history-heading"
              className="text-[14px] font-bold text-ink-primary"
            >
              Session log
            </h2>
            <span className="text-[12px] text-ink-secondary">
              Deduplicated by session
            </span>
          </div>

          {!isHydrated || state.completedSessions.length === 0 ? (
            <div className="reploop-card p-5 text-center">
              <p className="text-[14px] font-semibold text-ink-primary">
                No sessions logged yet
              </p>
              <p className="mt-1 text-[13px] text-ink-secondary">
                Finish one short beginner loop to log your first win.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {state.completedSessions.map((session) => (
                <div
                  key={session.sessionId}
                  className="reploop-card px-4 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-ink-primary truncate">
                      {session.workoutTitle}
                    </p>
                    <p className="mt-0.5 text-[12px] text-ink-secondary">
                      {formatFriendlyDate(session.completedAt)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[13px] font-bold text-ink-primary tabular-nums">
                      {formatDurationCompact(session.durationSec)}
                    </p>
                    <p className="text-[11px] font-semibold text-accent">
                      Counted once
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Local Data Reset */}
        <section className="mt-8 pt-4 border-t border-white/[0.07]">
          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="w-full h-11 rounded-[12px] border border-white/[0.09] bg-transparent text-[13px] font-semibold text-ink-secondary hover:text-ink-primary hover:border-white/20 inline-flex items-center justify-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset local demo data</span>
            </button>
          ) : (
            <div className="reploop-card p-4">
              <p className="text-[13px] font-semibold text-ink-primary">
                Clear all saved sessions, squad progress, and cheers on this device?
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="h-10 rounded-[12px] border border-white/[0.12] bg-white/[0.04] text-[13px] font-semibold text-ink-primary hover:bg-white/[0.08]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="h-10 rounded-[12px] border border-red-400/40 bg-red-500/15 text-[13px] font-semibold text-red-200 hover:bg-red-500/25"
                >
                  Clear data
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
