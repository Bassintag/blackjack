import type { ComponentProps } from "react";
import { actionNames, actions } from "@/lib/action";
import { cn } from "@/lib/cn";
import { ActionChip } from "./ActionChip";

export function Legend({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      className={cn("flex flex-wrap justify-between gap-2", className)}
      {...props}
    >
      {actionNames.map((action) => (
        <li key={action} className="flex items-center gap-1 text-xs font-bold">
          <ActionChip action={action} />
          {actions[action].label}
        </li>
      ))}
    </ul>
  );
}
