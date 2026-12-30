"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, ShieldCheck, Timer, Trophy } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useRepLoop } from "@/components/RepLoopProvider";

const HIGHLIGHTS = [
  {
    icon: Timer,
    title: "3–4 minute loops",
    detail: "Three beginner-friendly routines designed to finish effortlessly.",
  },
  {
    icon: Trophy,
    title: "One Small Win daily",
    detail: "Track total wins and active days each week with zero pressure.",
  },
  {
    icon: ShieldCheck,
    title: "Zero login, local only",
    detail: "All sessions stay privately on this device via local storage.",
  },
] as const;

export default function WelcomePage() {
  const router = useRouter();
  const { state, markWelcomeSeen, stats, isHydrated } = useRepLoop();

  const handleExplore = () => {
    markWelcomeSeen();
    if (state.onboarding.status === "pending") {
      router.push("/onboarding");
    } else {
      router.push("/home");
    }
  };

  return (
    <main className="flex-1 flex flex-col justify-between px-5 pt-10 pb-8">
      <div>
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark size={30} />
            <span className="text-[15px] font-extrabold tracking-[0.12em] text-ink-primary">
              REPLOOP
            </span>
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-secondary px-2.5 py-1 rounded-full border border-white/[0.09] bg-white/[0.03]">
            Demo
          </span>
        </header>

        <section className="mt-12">
          <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-accent mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            Beginner movement loop
          </div>

          <h1 className="text-[36px] leading-[1.08] font-extrabold tracking-[-0.03em] text-ink-primary">
            Small reps.
            <br />
            Daily momentum.
          </h1>

          <p className="mt-4 text-[15px] leading-[1.6] text-ink-secondary">
            Skip the 60-minute intimidation. Start with one short, guided win
            right where you are—no account, no clutter, just press play.
          </p>
        </section>

        <section className="mt-8 space-y-3" aria-label="What is inside">
          {HIGHLIGHTS.map(({ icon: Icon, title, detail }) => (
            <div
              key={title}
              className="reploop-card p-4 flex items-start gap-3.5"
            >
              <div className="w-9 h-9 rounded-[12px] bg-accent/[0.11] border border-accent/20 flex items-center justify-center shrink-0 mt-0.5">
                <Icon size={17} className="text-accent" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[14px] font-bold text-ink-primary leading-snug">
                  {title}
                </h2>
                <p className="text-[13px] text-ink-secondary leading-relaxed mt-0.5">
                  {detail}
                </p>
              </div>
            </div>
          ))}
        </section>
      </div>

      <footer className="pt-8">
        {isHydrated && stats.totalSessions > 0 && (
          <div className="mb-3 flex items-center justify-center gap-1.5 text-[12px] font-medium text-ink-secondary">
            <CheckCircle2 size={14} className="text-accent" aria-hidden="true" />
            <span>
              {stats.totalSessions}{" "}
              {stats.totalSessions === 1 ? "session" : "sessions"} saved on this
              device
            </span>
          </div>
        )}
        <PrimaryButton onClick={handleExplore}>
          <span>Explore Demo</span>
          <ArrowRight size={17} strokeWidth={2.4} aria-hidden="true" />
        </PrimaryButton>
        <p className="mt-3 text-center text-[12px] text-ink-secondary">
          Instant demo · Stored locally in your browser
        </p>
      </footer>
    </main>
  );
}
