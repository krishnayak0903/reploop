"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { PrimaryLinkButton } from "@/components/PrimaryButton";
import { useRepLoop } from "@/components/RepLoopProvider";
import { SquadWorld, WorldCheerPulse } from "@/components/SquadWorld";
import { MAX_DAILY_MEMBER_MINUTES } from "@/lib/squad";
import { CheerReactionKey, SquadMemberId } from "@/lib/types";

const REACTION_OPTIONS: {
  key: CheerReactionKey;
  emoji: string;
  label: string;
}[] = [
  { key: "clap", emoji: "👏", label: "Clap" },
  { key: "power", emoji: "💪", label: "Strong" },
  { key: "spark", emoji: "⚡", label: "Energy" },
];

export default function SquadPage() {
  const {
    state,
    stats,
    squadSummary,
    isHydrated,
    toggleMemberReaction,
    markMilestoneCelebrationSeen,
  } = useRepLoop();

  const [celebrating, setCelebrating] = useState(false);
  const [cheerPulse, setCheerPulse] = useState<WorldCheerPulse | null>(null);
  const [inviteStatus, setInviteStatus] = useState<
    "idle" | "shared" | "copied" | "failed"
  >("idle");
  const [manualInviteUrl, setManualInviteUrl] = useState<string | null>(null);
  const celebrateTimerRef = useRef<number | null>(null);
  const inviteTimerRef = useRef<number | null>(null);

  const triggerCelebration = useCallback(() => {
    setCelebrating(true);
    if (celebrateTimerRef.current) {
      window.clearTimeout(celebrateTimerRef.current);
    }
    celebrateTimerRef.current = window.setTimeout(() => {
      setCelebrating(false);
    }, 2400);
  }, []);

  // Auto-play the unlock celebration once when Riya visits after unlocking the 90-min milestone
  useEffect(() => {
    if (!isHydrated) return;
    if (squadSummary.milestoneUnlocked && !state.squad.celebrationSeen) {
      triggerCelebration();
      markMilestoneCelebrationSeen();
    }
  }, [
    isHydrated,
    markMilestoneCelebrationSeen,
    squadSummary.milestoneUnlocked,
    state.squad.celebrationSeen,
    triggerCelebration,
  ]);

  useEffect(() => {
    return () => {
      if (celebrateTimerRef.current) {
        window.clearTimeout(celebrateTimerRef.current);
      }
      if (inviteTimerRef.current) {
        window.clearTimeout(inviteTimerRef.current);
      }
    };
  }, []);

  const scheduleInviteReset = useCallback(() => {
    if (inviteTimerRef.current) {
      window.clearTimeout(inviteTimerRef.current);
    }
    inviteTimerRef.current = window.setTimeout(() => {
      setInviteStatus("idle");
    }, 2600);
  }, []);

  const copyInviteLink = async (url: string): Promise<boolean> => {
    try {
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(url);
        return true;
      }
    } catch {
      // Fall through to execCommand fallback
    }

    if (typeof document === "undefined") return false;
    let textarea: HTMLTextAreaElement | null = null;
    try {
      textarea = document.createElement("textarea");
      textarea.value = url;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      textarea.style.pointerEvents = "none";
      document.body.appendChild(textarea);
      textarea.select();
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      if (textarea && textarea.parentNode) {
        textarea.parentNode.removeChild(textarea);
      }
    }
  };

  const handleInviteFriend = async () => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/?invite=squad`;
    const shareData: ShareData = {
      title: "Join my REPLOOP squad",
      text: "Try a 3-minute beginner movement loop with me on REPLOOP.",
      url,
    };

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function" &&
      (typeof navigator.canShare !== "function" || navigator.canShare(shareData))
    ) {
      try {
        await navigator.share(shareData);
        setManualInviteUrl(null);
        setInviteStatus("shared");
        scheduleInviteReset();
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        // Fall through to copy-link fallback
      }
    }

    const copied = await copyInviteLink(url);
    if (copied) {
      setManualInviteUrl(null);
      setInviteStatus("copied");
      scheduleInviteReset();
    } else {
      setManualInviteUrl(url);
      setInviteStatus("failed");
    }
  };

  const handleReact = (
    memberId: SquadMemberId,
    reaction: CheerReactionKey,
    emoji: string,
    alreadyReacted: boolean
  ) => {
    toggleMemberReaction(memberId, reaction);
    if (!alreadyReacted) {
      setCheerPulse({ id: Date.now(), emoji, memberId });
    }
  };

  const {
    members,
    totalMissionMinutes,
    goalMinutes,
    minutesRemaining,
    progressPct,
    milestoneUnlocked,
    everyoneContributed,
    contributorsCount,
    worldStage,
    worldStageLabel,
    riyaTodayMinutes,
    riyaDailyCapHit,
  } = squadSummary;

  const selfName = members.find((m) => m.isSelf)?.name ?? "Riya";

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-5 pt-7 pb-28">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
              Weekly Mission · {goalMinutes} min
            </p>
            <h1 className="mt-1 text-[28px] font-extrabold tracking-[-0.03em] text-ink-primary">
              Squad
            </h1>
            <p className="mt-1 text-[13px] text-ink-secondary">
              You &amp; 3 demo friends — growing together, zero comparison.
            </p>
          </div>
          <div className="w-10 h-10 rounded-[14px] bg-white/[0.04] border border-white/[0.09] flex items-center justify-center shrink-0 text-accent">
            <Users size={18} aria-hidden="true" />
          </div>
        </header>

        {/* Growing Squad World & Weekly Mission Card */}
        <section
          className={`mt-5 reploop-card p-4 relative overflow-hidden ${
            milestoneUnlocked ? "border-accent/35" : ""
          }`}
          aria-labelledby="weekly-mission-heading"
        >
          {milestoneUnlocked && (
            <div
              className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-56 h-36 rounded-full bg-accent/[0.12] blur-3xl animate-reploop-glow"
              aria-hidden="true"
            />
          )}

          <div className="relative">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2
                  id="weekly-mission-heading"
                  className="text-[13px] font-bold text-ink-primary"
                >
                  Squad World · {worldStageLabel}
                </h2>
                <p className="text-[11px] font-medium text-ink-secondary mt-0.5">
                  Stage {worldStage} of 4 · Max {MAX_DAILY_MEMBER_MINUTES}{" "}
                  min/member/day
                </p>
              </div>
              <span className="text-[14px] font-extrabold text-accent tabular-nums">
                {totalMissionMinutes}/{goalMinutes} min
              </span>
            </div>

            <SquadWorld
              members={members}
              progressPct={progressPct}
              worldStage={worldStage}
              milestoneUnlocked={milestoneUnlocked}
              everyoneContributed={everyoneContributed}
              celebrating={celebrating}
              cheerPulse={cheerPulse}
            />

            {/* Mission Progress Bar */}
            <div className="mt-3.5">
              <div className="h-2.5 rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-700 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 text-[12px]">
                {milestoneUnlocked ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-accent">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    Milestone unlocked!
                  </span>
                ) : (
                  <span className="text-ink-secondary tabular-nums">
                    {minutesRemaining} min to unlock full bloom
                  </span>
                )}

                {milestoneUnlocked ? (
                  <button
                    type="button"
                    onClick={triggerCelebration}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-secondary hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                  >
                    <RotateCcw size={12} aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                ) : (
                  <span className="text-[11px] font-semibold text-ink-secondary tabular-nums">
                    {contributorsCount}/{members.length} active
                  </span>
                )}
              </div>
            </div>

            {/* "Everyone contributed" Milestone Badge */}
            <div className="mt-3.5">
              {everyoneContributed && milestoneUnlocked ? (
                <div
                  className={`rounded-[14px] bg-accent/[0.11] border border-accent/35 px-3.5 py-2.5 flex items-center justify-between gap-2.5 ${
                    celebrating ? "animate-reploop-pop" : ""
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Award
                      size={18}
                      className="text-accent shrink-0"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-[13px] font-extrabold text-ink-primary leading-tight">
                        Everyone contributed
                      </p>
                      <p className="text-[11px] text-ink-secondary leading-snug mt-0.5">
                        Sam, Jordan, Priya &amp; {selfName} completed the weekly loop.
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent text-accent-ink text-[10px] font-extrabold uppercase tracking-[0.06em]">
                    <Sparkles size={10} aria-hidden="true" />
                    Unlocked
                  </span>
                </div>
              ) : (
                <div className="rounded-[14px] bg-white/[0.03] border border-white/[0.08] px-3.5 py-2.5 flex items-center gap-2 text-[12px] text-ink-secondary">
                  <Sparkles
                    size={14}
                    className="text-accent shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Complete any workout as {selfName} to unlock the milestone &amp;{" "}
                    <strong className="text-ink-primary font-semibold">
                      Everyone contributed
                    </strong>{" "}
                    badge.
                  </span>
                </div>
              )}
            </div>

            {/* Single Primary CTA */}
            <div className="mt-4">
              <PrimaryLinkButton
                href={`/workout/${stats.recommendedWorkout.id}`}
              >
                <Play size={16} fill="#101800" aria-hidden="true" />
                <span>
                  {isHydrated && stats.hasCompletedToday
                    ? "Start Another Loop"
                    : "Start Today's Win"}
                </span>
              </PrimaryLinkButton>
            </div>
          </div>
        </section>

        {/* Secondary Invite Action */}
        <div className="mt-3">
          <button
            type="button"
            onClick={() => void handleInviteFriend()}
            className="w-full h-11 px-4 rounded-[14px] border border-white/[0.11] bg-white/[0.035] text-[13px] font-semibold text-ink-primary hover:bg-white/[0.07] hover:border-accent/40 inline-flex items-center justify-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {inviteStatus === "copied" || inviteStatus === "shared" ? (
              <>
                <Check size={15} className="text-accent" aria-hidden="true" />
                <span className="text-accent">
                  {inviteStatus === "shared"
                    ? "Invite shared"
                    : "Invite link copied"}
                </span>
              </>
            ) : inviteStatus === "failed" ? (
              <>
                <Copy size={15} className="text-accent" aria-hidden="true" />
                <span>Copy invite link below</span>
              </>
            ) : (
              <>
                <Share2 size={15} className="text-accent" aria-hidden="true" />
                <span>Invite a friend</span>
              </>
            )}
          </button>

          {inviteStatus === "failed" && manualInviteUrl && (
            <div className="mt-2 rounded-[12px] border border-white/[0.09] bg-white/[0.03] px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-[12px] text-ink-secondary truncate select-all">
                {manualInviteUrl}
              </span>
            </div>
          )}
        </div>

        {/* Member Breakdown & Cheer Reactions */}
        <section className="mt-6 space-y-3" aria-label="Squad members and cheers">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-bold text-ink-primary">
              Squad members
            </h2>
            <span className="text-[11px] text-ink-secondary tabular-nums">
              {selfName} today: {riyaTodayMinutes}/{MAX_DAILY_MEMBER_MINUTES} min cap
              {riyaDailyCapHit ? " (max)" : ""}
            </span>
          </div>

          {members.map((member) => {
            const memberPct = Math.min(
              100,
              Math.round((member.weeklyMinutes / MAX_DAILY_MEMBER_MINUTES) * 100)
            );
            const isSelf = Boolean(member.isSelf);

            return (
              <article
                key={member.id}
                className={`reploop-card p-4 ${
                  isSelf && member.contributed ? "border-accent/30" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-[11px] font-extrabold shrink-0 border ${
                      isSelf
                        ? member.contributed
                          ? "bg-accent text-accent-ink border-accent"
                          : "bg-white/[0.03] text-accent border-dashed border-accent/55"
                        : "bg-white/[0.06] text-ink-primary border-white/[0.1]"
                    }`}
                  >
                    {member.initials}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[15px] font-bold text-ink-primary truncate">
                          {member.name}
                        </span>
                        {isSelf && (
                          <span className="text-[10px] font-bold uppercase tracking-[0.06em] px-1.5 py-0.5 rounded bg-accent/[0.14] text-accent border border-accent/25 shrink-0">
                            You
                          </span>
                        )}
                        {member.isDemoFriend && (
                          <span className="text-[10px] font-bold uppercase tracking-[0.06em] px-1.5 py-0.5 rounded bg-white/[0.06] text-ink-secondary border border-white/[0.1] shrink-0">
                            Demo friend
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[13px] font-extrabold tabular-nums shrink-0 ${
                          member.contributed
                            ? "text-accent"
                            : "text-ink-secondary"
                        }`}
                      >
                        {member.weeklyMinutes} min
                      </span>
                    </div>

                    <p className="mt-0.5 text-[12px] text-ink-secondary leading-relaxed">
                      {member.statusNote}
                    </p>

                    {/* Mini progress bar toward 30 min benchmark */}
                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            member.contributed ? "bg-accent" : "bg-white/15"
                          }`}
                          style={{ width: `${memberPct}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-ink-secondary shrink-0">
                        {member.lastActiveLabel}
                      </span>
                    </div>

                    {/* Cheer Reactions */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {REACTION_OPTIONS.map(({ key, emoji, label }) => {
                        const count = member.reactions[key];
                        const active = member.reactions.myReactions.includes(key);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() =>
                              handleReact(member.id, key, emoji, active)
                            }
                            aria-pressed={active}
                            aria-label={`${label} cheer for ${member.name}, ${count}`}
                            className={`h-8 px-2.5 rounded-full inline-flex items-center gap-1.5 text-[12px] font-semibold border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                              active
                                ? "bg-accent/[0.15] border-accent/45 text-accent"
                                : "bg-white/[0.03] border-white/[0.09] text-ink-secondary hover:text-ink-primary hover:border-white/20"
                            }`}
                          >
                            <span aria-hidden="true">{emoji}</span>
                            <span className="tabular-nums">{count}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <p className="mt-5 text-center text-[11px] text-ink-secondary leading-relaxed">
          Sam, Jordan &amp; Priya are demo friends · Completed workouts update
          the squad automatically (max {MAX_DAILY_MEMBER_MINUTES} min/member/day).
        </p>
      </main>

      <BottomNav />
    </div>
  );
}
