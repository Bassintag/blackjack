import { Link } from "@tanstack/react-router";
import type { ComponentProps } from "react";
import type { Attempt } from "@/hooks/useStatsStore";
import { type Action, actions } from "@/lib/action";
import { dealerColumns } from "@/lib/card";
import { cn } from "@/lib/cn";
import { classify, rankValue } from "@/routes/index/-lib/hand";

const past: Record<Action, string> = {
  hit: "hit",
  stand: "stood",
  double: "doubled",
  split: "split",
  surrender: "surrendered",
};

export function MissList({
  attempts,
  className,
  ...props
}: ComponentProps<"ul"> & { attempts: Attempt[] }) {
  return (
    <ul className={cn("flex flex-col", className)} {...props}>
      {attempts.map(({ key, hand, chosen, expected }) => (
        <li key={key} className="border-t border-ink">
          <Link
            to="/"
            search={{ drill: key }}
            className="flex min-h-14 items-center justify-between gap-4 py-2"
          >
            <span>
              <span className="block text-lg font-black">
                {classify(hand.player).title} vs{" "}
                {dealerColumns[rankValue(hand.dealer.rank) - 2]}
              </span>
              <span className="block text-xs">
                You {past[chosen]} · play {actions[expected].label}
              </span>
            </span>
            <span className="text-sm font-black">Drill →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
