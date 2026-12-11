import type { Rules } from "@blackjack/wasm";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { presets } from "@/routes/rules/-lib/presets";

interface RulesState {
  rules: Rules;
  setRules: (rules: Partial<Rules>) => void;
}

export const useRulesStore = create<RulesState>()(
  persist(
    (set) => ({
      rules: { numDecks: 6, ...presets.friendly.rules },
      setRules: (rules) =>
        set((state) => ({ rules: { ...state.rules, ...rules } })),
    }),
    {
      name: "blackjack:rules",
      version: 3,
    },
  ),
);
