import type { StrategyTable, StrategyValue } from "@blackjack/wasm";
import { type Action, toAction } from "@/lib/action";
import { dealerColumns } from "@/lib/card";

export type Kind = "hard" | "soft" | "pair";

export interface Row {
  label: string;
  from: number;
  to: number;
  actions: Action[];
  values: StrategyValue[];
}

interface Range {
  from: number;
  to: number;
  values: StrategyValue[];
}

const formats: Record<Kind, (value: number) => string> = {
  hard: (value) => `${value}`,
  soft: (value) => `A${value - 11}`,
  pair: (value) => {
    const card = value === 11 ? "A" : value === 10 ? "T" : `${value}`;
    return card + card;
  },
};

const mergeBounds: Record<Kind, { low?: number; high?: number }> = {
  hard: { low: 8, high: 17 },
  soft: { high: 19 },
  pair: {},
};

function isSamePlay(a: Range, b: Range) {
  return a.values.every(
    (value, index) => value.action === b.values[index]?.action,
  );
}

function toRanges(table: StrategyTable) {
  const width = dealerColumns.length;
  const ranges: Range[] = [];

  for (let value = table.from; value <= table.to; value++) {
    const start = (value - table.from) * width;
    ranges.push({
      from: value,
      to: value,
      values: table.values.slice(start, start + width),
    });
  }

  return ranges;
}

function mergeLow(ranges: Range[], limit: number) {
  const [first, ...rest] = ranges;
  if (!first) return ranges;

  let merged = first;
  while (rest[0] && rest[0].to <= limit && isSamePlay(merged, rest[0])) {
    merged = { ...merged, to: rest[0].to };
    rest.shift();
  }

  return [merged, ...rest];
}

function mergeHigh(ranges: Range[], limit: number) {
  const rest = [...ranges];
  let merged = rest.pop();
  if (!merged) return ranges;

  let previous = rest.at(-1);
  while (previous && previous.from >= limit && isSamePlay(previous, merged)) {
    merged = { ...previous, to: merged.to };
    rest.pop();
    previous = rest.at(-1);
  }

  return [...rest, merged];
}

export function toRows(table: StrategyTable, kind: Kind): Row[] {
  const { low, high } = mergeBounds[kind];
  const format = formats[kind];
  let ranges = toRanges(table);
  if (low != null) ranges = mergeLow(ranges, low);
  if (high != null) ranges = mergeHigh(ranges, high);

  return ranges.map((range) => {
    const isMerged = range.from !== range.to;
    const isTop = range.to === table.to;

    return {
      ...range,
      label: !isMerged
        ? format(range.from)
        : isTop
          ? `${format(range.from)}+`
          : `${format(range.from)}–${format(range.to)}`,
      actions: range.values.map((value) => toAction(value.action)),
    };
  });
}
