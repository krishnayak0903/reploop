"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Dumbbell, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useRepLoop } from "@/components/RepLoopProvider";
import { DailyTimeOption, EquipmentOption } from "@/lib/types";
import {
  DAILY_TIME_OPTIONS,
  EQUIPMENT_OPTIONS,
  formatDurationCompact,
  getWorkoutById,
  getWorkoutTotalSeconds,
  pickRecommendedWorkoutId,
  WORKOUTS,
} from "@/lib/workouts";

export default function OnboardingPage() {
  const router = useRouter();
  const { state, isHydrated, saveOnboarding, skipOnboarding } = useRepLoop();

  const [nickname, setNickname] = useState("");
  const [dailyTime, setDailyTime] = useState<DailyTimeOption>("3m");
  const [equipment, setEquipment] = useState<EquipmentOption>("none");

  useEffect(() => {
    if (!isHydrated || !state.onboarding.preferences) return;
    setNickname(state.onboarding.preferences.nickname);
    setDailyTime(state.onboarding.preferences.dailyTime);
    setEquipment(state.onboarding.preferences.equipment);
  }, [isHydrated, state.onboarding.preferences]);

  const recommendedWorkout = useMemo(() => {
    const id = pickRecommendedWorkoutId(dailyTime, equipment);
    return getWorkoutById(id) ?? WORKOUTS[0];
  }, [dailyTime, equipment]);

  const recommendedSec = getWorkoutTotalSeconds(recommendedWorkout);

  const handleSkip = () => {
    skipOnboarding();
    router.push("/home");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveOnboarding({
      nickname,
      dailyTime,
      equipment,
    });
    router.push("/home");
  };

  return (
    <main className="flex-1 flex flex-col justify-between px-5 pt-8 pb-8">
      <form
        id="onboarding-form"
        onSubmit={handleSubmit}
        className="flex-1 flex flex-col justify-between"
      >
        <div>
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <BrandMark size={28} />
              <span className="text-[14px] font-extrabold tracking-[0.12em] text-ink-primary">
                REPLOOP
              </span>
            </div>
            <button
              type="button"
              onClick={handleSkip}
              className="text-[13px] font-semibold text-ink-secondary hover:text-ink-primary px-2.5 py-1.5 rounded-[10px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Skip
            </button>
          </header>

          <section className="mt-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
              Quick setup · Optional
            </p>
            <h1 className="mt-1.5 text-[28px] leading-[1.12] font-extrabold tracking-[-0.03em] text-ink-primary">
              Tailor your first loop
            </h1>
            <p className="mt-2 text-[14px] leading-[1.55] text-ink-secondary">
              Pick what fits today. You can change this anytime or skip straight
              to Home.
            </p>
          </section>

          <div className="mt-6 space-y-5">
            {/* Nickname */}
            <div>
              <label
                htmlFor="onboarding-nickname"
                className="block text-[13px] font-bold text-ink-primary mb-2"
              >
                Nickname{" "}
                <span className="text-ink-secondary font-medium">
                  (optional)
                </span>
              </label>
              <input
                id="onboarding-nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                maxLength={24}
                placeholder="e.g., Alex or Riya"
                autoComplete="given-name"
                className="w-full h-12 px-4 rounded-[14px] bg-white/[0.04] border border-white/[0.1] text-[14px] text-ink-primary placeholder:text-ink-secondary/60 focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/40 transition-colors"
              />
            </div>

            {/* Daily time */}
            <fieldset>
              <legend className="flex items-center gap-1.5 text-[13px] font-bold text-ink-primary mb-2">
                <Clock size={14} className="text-accent" aria-hidden="true" />
                Daily time
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {DAILY_TIME_OPTIONS.map((option) => {
                  const selected = dailyTime === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setDailyTime(option.id)}
                      aria-pressed={selected}
                      className={`p-3 rounded-[14px] border text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        selected
                          ? "bg-accent/[0.13] border-accent/55 text-ink-primary"
                          : "bg-white/[0.03] border-white/[0.09] text-ink-secondary hover:border-white/20 hover:text-ink-primary"
                      }`}
                    >
                      <span
                        className={`block text-[14px] font-bold leading-tight ${
                          selected ? "text-accent" : "text-ink-primary"
                        }`}
                      >
                        {option.label}
                      </span>
                      <span className="block text-[11px] leading-snug mt-1 text-ink-secondary">
                        {option.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Equipment */}
            <fieldset>
              <legend className="flex items-center gap-1.5 text-[13px] font-bold text-ink-primary mb-2">
                <Dumbbell size={14} className="text-accent" aria-hidden="true" />
                Equipment
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {EQUIPMENT_OPTIONS.map((option) => {
                  const selected = equipment === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setEquipment(option.id)}
                      aria-pressed={selected}
                      className={`p-3 rounded-[14px] border text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        selected
                          ? "bg-accent/[0.13] border-accent/55 text-ink-primary"
                          : "bg-white/[0.03] border-white/[0.09] text-ink-secondary hover:border-white/20 hover:text-ink-primary"
                      }`}
                    >
                      <span
                        className={`block text-[13px] font-bold leading-tight ${
                          selected ? "text-accent" : "text-ink-primary"
                        }`}
                      >
                        {option.label}
                      </span>
                      <span className="block text-[11px] leading-snug mt-1 text-ink-secondary">
                        {option.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Live Recommended Workout Preview */}
            <div
              className="reploop-card p-4 border-accent/25"
              aria-live="polite"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.09em] text-accent">
                  <Sparkles size={12} aria-hidden="true" />
                  Recommended pick
                </span>
                <span className="text-[12px] font-semibold text-ink-secondary tabular-nums">
                  {formatDurationCompact(recommendedSec)}
                </span>
              </div>
              <p className="mt-1.5 text-[16px] font-extrabold text-ink-primary">
                {recommendedWorkout.title}
              </p>
              <p className="mt-0.5 text-[12px] text-ink-secondary leading-relaxed">
                {recommendedWorkout.subtitle}
              </p>
            </div>
          </div>
        </div>

        <footer className="pt-8">
          <PrimaryButton type="submit">
            <span>Continue to Home</span>
            <ArrowRight size={17} strokeWidth={2.4} aria-hidden="true" />
          </PrimaryButton>
          <p className="mt-3 text-center text-[12px] text-ink-secondary">
            Stored locally on this device · Always skippable
          </p>
        </footer>
      </form>
    </main>
  );
}
