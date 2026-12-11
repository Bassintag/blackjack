import type { PlayerAction } from "@blackjack/wasm";
import type { ComponentPropsWithoutRef } from "react";
import { Button } from "@/components/Button";
import { useStrategyGenerator } from "@/contexts/StrategyGeneratorContext";
import { asRank } from "@/utlils/card";
import { cn } from "@/utlils/cn";
import { backgroundColor } from "@/utlils/color";
import { getPlayerActionConfig } from "@/utlils/playerAction";
import { useTrainerState } from "../hooks/useTrainerState";

export interface TrainerButtonProps extends ComponentPropsWithoutRef<"button"> {
  value: PlayerAction;
}

export const TrainerButton = ({
  value,
  className,
  ...rest
}: TrainerButtonProps) => {
  const { label, color } = getPlayerActionConfig(value);
  const { dealer, player, roll } = useTrainerState();
  const strategyGenerator = useStrategyGenerator();

  return (
    <Button
      className={cn(
        "h-auto font-semibold text-white hover:bg-accent hover:text-accent-foreground",
        backgroundColor(color),
        className,
      )}
      onClick={() => {
        const correctValue = strategyGenerator.action(
          player.map(asRank),
          asRank(dealer),
        );
        roll(value === correctValue);
      }}
      {...rest}
    >
      {label}
    </Button>
  );
};
