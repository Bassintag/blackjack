import {
  type ComponentPropsWithoutRef,
  type ComponentRef,
  forwardRef,
} from "react";
import { cn } from "@/utlils/cn";

export const Input = forwardRef<
  ComponentRef<"input">,
  ComponentPropsWithoutRef<"input">
>(({ className, ...rest }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        "h-9 w-full rounded-lg border border-border bg-input px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
        className,
      )}
      {...rest}
    />
  );
});
