import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Hand } from "../-lib/hand";
import { PlayingCard } from "./PlayingCard";

export function HandArea({
  hand,
  round,
  playerLabel,
  className,
  ...props
}: ComponentProps<"div"> & {
  hand: Hand;
  round: number;
  playerLabel: ReactNode;
}) {
  const [first, second] = hand.player;

  return (
    <div
      className={cn(
        "flex touch-none flex-col items-center justify-evenly gap-4 overflow-hidden px-4 py-2 select-none short:gap-2",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col items-center gap-2 short:gap-1">
        <div className="text-sm font-bold">Dealer</div>
        <PlayingCard
          key={round}
          size="dealer"
          card={hand.dealer}
          className="animate-deal"
        />
      </div>
      <div className="flex flex-col items-center gap-2 short:gap-1">
        <div className="text-sm font-bold">{playerLabel}</div>
        <div className="flex justify-center gap-4">
          <PlayingCard
            key={`first-${round}`}
            card={first}
            className="animate-deal [animation-delay:80ms]"
          />
          <PlayingCard
            key={`second-${round}`}
            card={second}
            className="animate-deal [animation-delay:160ms]"
          />
        </div>
        <div className="text-xs text-muted desktop:hidden short:hidden">
          Swipe up to hit, sideways to stand
        </div>
      </div>
    </div>
  );
}
