import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function SectionHeading({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      className={cn(
        "border-t-4 border-ink pt-2 text-2xl font-black",
        className,
      )}
      {...props}
    />
  );
}
