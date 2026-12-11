import type { Kind } from "@/routes/index/-lib/hand";

interface Group {
  label: string;
  values: number[];
}

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index);

const groups: Record<Kind, Group[]> = {
  hard: [
    { label: "5–8", values: range(5, 8) },
    ...range(9, 16).map((value) => ({ label: `${value}`, values: [value] })),
    { label: "17+", values: range(17, 21) },
  ],
  soft: [
    ...range(13, 18).map((value) => ({
      label: `A${value - 11}`,
      values: [value],
    })),
    { label: "A8+", values: range(19, 21) },
  ],
  pair: range(2, 11).map((value) => {
    const card = value === 11 ? "A" : value === 10 ? "T" : `${value}`;
    return { label: card + card, values: [value] };
  }),
};

const dealerValues = range(2, 11);

export function toMistakeRows(mistakes: Record<string, number>, kind: Kind) {
  return groups[kind].map((group) => ({
    label: group.label,
    misses: dealerValues.map((dealer) =>
      group.values.reduce(
        (sum, value) => sum + (mistakes[`${kind}:${value}:${dealer}`] ?? 0),
        0,
      ),
    ),
  }));
}
