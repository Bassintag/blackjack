import { type Rules, StrategyGenerator } from "@blackjack/wasm";
import { useMemo } from "react";

export function useStrategyTables(rules: Rules) {
  return useMemo(() => {
    const generator = new StrategyGenerator(rules);
    const tables = generator.tables();
    generator.free();
    return tables;
  }, [rules]);
}
