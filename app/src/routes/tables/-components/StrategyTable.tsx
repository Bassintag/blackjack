import type { ComponentProps } from "react";
import { Grid, GridRow } from "@/components/Grid";
import { type Action, actions } from "@/lib/action";
import { dealerColumns } from "@/lib/card";
import { cn } from "@/lib/cn";

export interface CellPosition {
  row: number;
  column: number;
}

export function StrategyTable({
  rows,
  selected,
  onSelect,
  ...props
}: Omit<ComponentProps<typeof Grid>, "onSelect" | "children"> & {
  rows: { label: string; actions: Action[] }[];
  selected?: CellPosition;
  onSelect?: (position: CellPosition) => void;
}) {
  return (
    <Grid corner="You" selectedColumn={selected?.column} {...props}>
      {rows.map((row, rowIndex) => (
        <GridRow
          key={row.label}
          label={row.label}
          selected={selected?.row === rowIndex}
        >
          {row.actions.map((action, columnIndex) => {
            const isSelected =
              selected?.row === rowIndex && selected.column === columnIndex;

            return (
              <td key={dealerColumns[columnIndex]} className="pr-px pb-px">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${row.label} / ${dealerColumns[columnIndex]}: ${actions[action].label}`}
                  onClick={() =>
                    onSelect?.({ row: rowIndex, column: columnIndex })
                  }
                  className={cn(
                    "block h-9 w-full cursor-pointer text-base font-black desktop:text-sm",
                    actions[action].className,
                    isSelected &&
                      "border-4 border-red ring-2 ring-white ring-inset",
                  )}
                >
                  {actions[action].code}
                </button>
              </td>
            );
          })}
        </GridRow>
      ))}
    </Grid>
  );
}
