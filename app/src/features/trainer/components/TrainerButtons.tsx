import type { ComponentPropsWithoutRef } from "react";
import { useRulesState } from "@/features/rules/hooks/useRulesState";
import { cn } from "@/utlils/cn";
import { TrainerButton } from "./TrainerButton";

export const TrainerButtons = ({
  className,
  ...rest
}: ComponentPropsWithoutRef<"div">) => {
  const rules = useRulesState((s) => s.rules);
  return (
    <div
      className={cn("mx-auto grid max-w-128 grid-cols-6 gap-2", className)}
      {...rest}
    >
      <TrainerButton className="col-span-3" value="Hit" />
      <TrainerButton className="col-span-3" value="Stand" />
      <TrainerButton className="col-span-2" value="DoubleOrHit" />
      <TrainerButton className="col-span-2" value="Split" />
      <TrainerButton className="col-span-2" value="DoubleOrStand" />
      {rules.surrender !== "None" && (
        <TrainerButton className="col-span-6" value="Surrender" />
      )}
    </div>
  );
};
