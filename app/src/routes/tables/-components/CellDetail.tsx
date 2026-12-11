import type { PlayerAction } from "@blackjack/wasm";
import { Button } from "@/components/Button";
import { EvList } from "@/components/EvList";
import { actions, toAction } from "@/lib/action";
import { dealerColumns } from "@/lib/card";
import { cn } from "@/lib/cn";
import type { Kind, Row } from "../-lib/rows";

const names: Record<Kind, string> = {
  hard: "Hard",
  soft: "Soft",
  pair: "Pair",
};

const fallbacks: Partial<Record<PlayerAction, string>> = {
  DoubleOrHit: "Double or Hit",
  DoubleOrStand: "Double or Stand",
};

export function CellDetail({
  kind,
  row,
  column,
  onColumnChange,
}: {
  kind: Kind;
  row: Row;
  column: number;
  onColumnChange: (column: number) => void;
}) {
  const value = row.values[column];
  if (!value) return null;

  const action = toAction(value.action);
  const isMerged = row.from !== row.to;
  const hand =
    kind !== "soft" ? row.label : isMerged ? `${row.from}+` : `${row.from}`;
  const count = dealerColumns.length;

  return (
    <section
      aria-live="polite"
      className="grid shrink-0 gap-2 border-t-4 border-ink p-4 desktop:grid-cols-[22.5rem_1fr] desktop:items-center desktop:gap-8 desktop:px-6"
    >
      <div className="flex items-center gap-2">
        <Button
          size="icon"
          aria-label="Previous dealer card"
          onClick={() => onColumnChange((column + count - 1) % count)}
        >
          ←
        </Button>
        <div className="flex flex-1 flex-col items-center gap-2">
          <h2 className="text-sm font-bold">
            {names[kind]} {hand} vs {dealerColumns[column]}
          </h2>
          <div
            className={cn(
              "px-2 py-1 text-2xl font-black",
              actions[action].className,
            )}
          >
            {fallbacks[value.action] ?? actions[action].label}
          </div>
          {isMerged && (
            <div className="text-xs">
              EV for {names[kind].toLowerCase()} {row.from}
            </div>
          )}
        </div>
        <Button
          size="icon"
          aria-label="Next dealer card"
          onClick={() => onColumnChange((column + 1) % count)}
        >
          →
        </Button>
      </div>
      <EvList compact evs={value.evs} />
    </section>
  );
}
