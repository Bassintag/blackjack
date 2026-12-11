import { useState } from "react";
import { useRulesStore } from "@/hooks/useRulesStore";
import { useStatsStore } from "@/hooks/useStatsStore";
import { useStrategyTables } from "@/hooks/useStrategyTables";
import { type Action, toAction } from "@/lib/action";
import { classify, deal, type Filter, handKey, lookup } from "../-lib/hand";

export type DrillFilter = Filter | "missed";

export function useDrill(drill?: string) {
  const rules = useRulesStore((s) => s.rules);
  const tables = useStrategyTables(rules);
  const record = useStatsStore((s) => s.record);
  const [target] = useState(() =>
    useStatsStore.getState().missed.find(({ key }) => key === drill),
  );
  const [filter, setFilter] = useState<DrillFilter>(target ? "missed" : "all");
  const [hand, setHand] = useState(() => target?.hand ?? deal("all"));
  const [chosen, setChosen] = useState<Action | null>(null);
  const [round, setRound] = useState(0);

  const info = classify(hand.player);
  const value = lookup(tables, hand);

  const isAllowed = (action: Action) => {
    if (action === "split") return info.kind === "pair";
    if (action === "surrender") return rules.surrender !== "None";
    return true;
  };

  const answer = (action: Action) => {
    if (chosen || !value || !isAllowed(action)) return;
    setChosen(action);
    record({
      key: handKey(hand),
      hand,
      chosen: action,
      expected: toAction(value.action),
    });
  };

  const next = (requested: DrillFilter = filter) => {
    const [missed] = useStatsStore.getState().missed;
    const nextFilter = requested === "missed" && !missed ? "all" : requested;

    setFilter(nextFilter);
    setHand(
      nextFilter === "missed" && missed
        ? missed.hand
        : deal(nextFilter as Filter),
    );
    setChosen(null);
    setRound((previous) => previous + 1);
  };

  return { hand, info, value, chosen, filter, round, isAllowed, answer, next };
}
