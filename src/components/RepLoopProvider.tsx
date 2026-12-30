"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createInitialState, repLoopRepository } from "@/lib/repository";
import { computeSquadSummary, SquadSummary } from "@/lib/squad";
import { computeStats, RepLoopStats } from "@/lib/stats";
import {
  AppState,
  CheerReactionKey,
  CompleteSessionInput,
  CompleteSessionResult,
  SaveOnboardingInput,
  SquadMemberId,
} from "@/lib/types";

interface RepLoopContextValue {
  state: AppState;
  stats: RepLoopStats;
  squadSummary: SquadSummary;
  isHydrated: boolean;
  markWelcomeSeen: () => void;
  saveOnboarding: (input: SaveOnboardingInput) => void;
  skipOnboarding: () => void;
  completeSession: (input: CompleteSessionInput) => CompleteSessionResult;
  toggleMemberReaction: (
    memberId: SquadMemberId,
    reaction: CheerReactionKey
  ) => void;
  markMilestoneCelebrationSeen: () => void;
  setPreviewDaysAway: (enabled: boolean) => void;
  resetAllData: () => void;
}

const RepLoopContext = createContext<RepLoopContextValue | null>(null);

export function RepLoopProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createInitialState());
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setState(repLoopRepository.loadState());
    setIsHydrated(true);
  }, []);

  const markWelcomeSeen = useCallback(() => {
    setState(repLoopRepository.markWelcomeSeen());
  }, []);

  const saveOnboarding = useCallback((input: SaveOnboardingInput) => {
    setState(repLoopRepository.saveOnboarding(input));
  }, []);

  const skipOnboarding = useCallback(() => {
    setState(repLoopRepository.skipOnboarding());
  }, []);

  const completeSession = useCallback(
    (input: CompleteSessionInput): CompleteSessionResult => {
      const result = repLoopRepository.completeSession(input);
      setState(result.state);
      return result;
    },
    []
  );

  const toggleMemberReaction = useCallback(
    (memberId: SquadMemberId, reaction: CheerReactionKey) => {
      setState(repLoopRepository.toggleMemberReaction(memberId, reaction));
    },
    []
  );

  const markMilestoneCelebrationSeen = useCallback(() => {
    setState(repLoopRepository.markMilestoneCelebrationSeen());
  }, []);

  const setPreviewDaysAway = useCallback((enabled: boolean) => {
    setState(repLoopRepository.setPreviewDaysAway(enabled));
  }, []);

  const resetAllData = useCallback(() => {
    setState(repLoopRepository.resetAllData());
  }, []);

  const stats = useMemo(
    () =>
      computeStats(
        state.completedSessions,
        new Date(),
        state.onboarding.preferences
      ),
    [state.completedSessions, state.onboarding.preferences]
  );

  const squadSummary = useMemo(
    () =>
      computeSquadSummary(
        state.completedSessions,
        state.squad,
        new Date(),
        state.onboarding.preferences?.nickname
      ),
    [
      state.completedSessions,
      state.squad,
      state.onboarding.preferences?.nickname,
    ]
  );

  const value = useMemo<RepLoopContextValue>(
    () => ({
      state,
      stats,
      squadSummary,
      isHydrated,
      markWelcomeSeen,
      saveOnboarding,
      skipOnboarding,
      completeSession,
      toggleMemberReaction,
      markMilestoneCelebrationSeen,
      setPreviewDaysAway,
      resetAllData,
    }),
    [
      state,
      stats,
      squadSummary,
      isHydrated,
      markWelcomeSeen,
      saveOnboarding,
      skipOnboarding,
      completeSession,
      toggleMemberReaction,
      markMilestoneCelebrationSeen,
      setPreviewDaysAway,
      resetAllData,
    ]
  );

  return (
    <RepLoopContext.Provider value={value}>{children}</RepLoopContext.Provider>
  );
}

export function useRepLoop(): RepLoopContextValue {
  const ctx = useContext(RepLoopContext);
  if (!ctx) {
    throw new Error("useRepLoop must be used within a RepLoopProvider");
  }
  return ctx;
}
