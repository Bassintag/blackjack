import type { ComponentProps } from "react";
import { Grid, GridRow } from "@/components/Grid";
import { dealerColumns } from "@/lib/card";
import { cn } from "@/lib/cn";

const levels = [
  "bg-track",
  "bg-miss-low",
  "bg-miss-mid",
  "bg-miss-high text-white",
];

export function Heatmap({
  rows,
  ...props
}: Omit<ComponentProps<typeof Grid>, "children"> & {
  rows: { label: string; misses: number[] }[];
}) {
  return (
    <Grid {...props}>
      {rows.map((row) => (
        <GridRow key={row.label} label={row.label}>
          {row.misses.map((count, index) => (
            <td key={dealerColumns[index]} className="pr-px pb-px">
              <div
                className={cn(
                  "h-8 text-center text-sm leading-8 font-black",
                  levels[Math.min(count, levels.length - 1)],
                )}
              >
                {count > 0 && count}
              </div>
            </td>
          ))}
        </GridRow>
      ))}
    </Grid>
  );
}
