import type { Rules } from "@blackjack/wasm";

export const presets: Record<
  "friendly" | "common" | "tough",
  { label: string; rules: Omit<Rules, "numDecks"> }
> = {
  friendly: {
    label: "Friendly",
    rules: {
      dealerSoft17: "Stand",
      blackjackPayout: "Ratio3to2",
      doubleAfterSplitAllowed: true,
      surrender: "Late",
      maxSplits: 3,
    },
  },
  common: {
    label: "Common",
    rules: {
      dealerSoft17: "Hit",
      blackjackPayout: "Ratio3to2",
      doubleAfterSplitAllowed: true,
      surrender: "None",
      maxSplits: 3,
    },
  },
  tough: {
    label: "Tough",
    rules: {
      dealerSoft17: "Hit",
      blackjackPayout: "Ratio6to5",
      doubleAfterSplitAllowed: false,
      surrender: "None",
      maxSplits: 1,
    },
  },
};
