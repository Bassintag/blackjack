import type { ComponentProps } from "react";
import { type Action, actions } from "@/lib/action";
import { cn } from "@/lib/cn";

export function ActionChip({
  action,
  className,
  ...props
}: ComponentProps<"span"> & { action: Action }) {
  return (
    <span
      className={cn(
        "inline-flex size-5 items-center justify-center text-xs font-black",
        actions[action].className,
        className,
      )}
      {...props}
    >
      {actions[action].code}
    </span>
  );
}
