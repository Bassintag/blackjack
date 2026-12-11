import type { ComponentProps } from "react";
import { type Action, actionNames, actions } from "@/lib/action";
import { cn } from "@/lib/cn";
import { formatEv } from "@/lib/format";

export type Evs = Partial<Record<Action, number | null>>;

export function EvList({
  evs,
  compact,
  className,
  ...props
}: ComponentProps<"dl"> & { evs: Evs; compact?: boolean }) {
  const entries = actionNames
    .flatMap((action) => {
      const value = evs[action];
      return value == null ? [] : [{ action, value }];
    })
    .sort((a, b) => b.value - a.value);
  const values = entries.map((entry) => entry.value);
  const max = Math.max(...values);
  const min = Math.min(...values);

  return (
    <dl
      className={cn(
        "text-sm font-bold",
        compact && "flex flex-col gap-2",
        className,
      )}
      {...props}
    >
      {entries.map(({ action, value }) => (
        <div
          key={action}
          className={cn(
            "grid grid-cols-[6rem_1fr_3.5rem] items-center gap-2",
            !compact && "border-t border-current/50 py-2",
          )}
        >
          <dt>{actions[action].label}</dt>
          <dd aria-hidden="true">
            <div
              className="h-2 bg-current"
              style={{
                width: `${12 + (88 * (value - min)) / (max - min || 1)}%`,
              }}
            />
          </dd>
          <dd className="text-right">{formatEv(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
