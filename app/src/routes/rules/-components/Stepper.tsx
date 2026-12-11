import { NumberField } from "@base-ui/react/number-field";
import type { ComponentProps } from "react";
import { buttonVariants } from "@/components/Button";
import { cn } from "@/lib/cn";

export function Stepper({
  label,
  className,
  ...props
}: Omit<ComponentProps<typeof NumberField.Root>, "className"> & {
  label: string;
  className?: string;
}) {
  const button = buttonVariants({ size: "icon" });

  return (
    <NumberField.Root
      className={cn("flex items-center justify-between gap-4", className)}
      {...props}
    >
      <span className="text-sm font-bold">{label}</span>
      <NumberField.Group className="flex items-center gap-4">
        <NumberField.Decrement
          className={button}
          aria-label={`Decrease ${label}`}
        >
          −
        </NumberField.Decrement>
        <NumberField.Input
          aria-label={label}
          className="w-8 bg-transparent text-center text-4xl font-black"
        />
        <NumberField.Increment
          className={button}
          aria-label={`Increase ${label}`}
        >
          +
        </NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  );
}
