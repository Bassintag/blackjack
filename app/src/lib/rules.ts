import type { Rules } from "@blackjack/wasm";

const surrenderLabels: Record<Rules["surrender"], string> = {
  None: "No surr.",
  Late: "Late surr.",
  Early: "Early surr.",
};

export function summarizeRules(rules: Rules) {
  return [
    rules.dealerSoft17 === "Stand" ? "S17" : "H17",
    rules.doubleAfterSplitAllowed ? "DAS" : "No DAS",
    surrenderLabels[rules.surrender],
    ...(rules.blackjackPayout === "Ratio6to5" ? ["6:5"] : []),
  ].join(" · ");
}
