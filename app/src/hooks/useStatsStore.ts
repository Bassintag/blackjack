import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Action } from "@/lib/action";
import type { Hand } from "@/routes/index/-lib/hand";

export interface Attempt {
  key: string;
  hand: Hand;
  chosen: Action;
  expected: Action;
}

interface StatsState {
  total: number;
  correct: number;
  streak: number;
  bestStreak: number;
  missed: Attempt[];
  mistakes: Record<string, number>;
  record: (attempt: Attempt) => void;
}

export const useStatsStore = create<StatsState>()(
  persist(
    (set) => ({
      total: 0,
      correct: 0,
      streak: 0,
      bestStreak: 0,
      missed: [],
      mistakes: {},
      record: (attempt) =>
        set((state) => {
          const isCorrect = attempt.chosen === attempt.expected;
          const streak = isCorrect ? state.streak + 1 : 0;
          const missed = state.missed.filter(({ key }) => key !== attempt.key);

          return {
            total: state.total + 1,
            correct: state.correct + (isCorrect ? 1 : 0),
            streak,
            bestStreak: Math.max(state.bestStreak, streak),
            missed: isCorrect ? missed : [...missed, attempt],
            mistakes: isCorrect
              ? state.mistakes
              : {
                  ...state.mistakes,
                  [attempt.key]: (state.mistakes[attempt.key] ?? 0) + 1,
                },
          };
        }),
    }),
    { name: "blackjack:stats", version: 1 },
  ),
);
