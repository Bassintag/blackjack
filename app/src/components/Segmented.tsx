import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const segmentedVariants = cva("flex shrink-0 divide-x divide-ink border-ink", {
  variants: {
    variant: {
      bar: "border-y",
      box: "border",
    },
  },
  defaultVariants: { variant: "box" },
});

const segmentVariants = cva(
  "flex-1 cursor-pointer whitespace-nowrap data-pressed:bg-ink data-pressed:text-paper",
  {
    variants: {
      size: {
        sm: "min-h-11 text-sm font-bold",
        default: "min-h-12 text-base font-black",
        lg: "min-h-12 text-lg font-black",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export function Segmented<Value extends string>({
  options,
  value,
  onValueChange,
  variant,
  size,
  className,
  ...props
}: VariantProps<typeof segmentedVariants> &
  VariantProps<typeof segmentVariants> & {
    options: { value: Value; label: ReactNode }[];
    value: Value | null;
    onValueChange: (value: Value) => void;
    className?: string;
    "aria-label"?: string;
    "aria-labelledby"?: string;
  }) {
  return (
    <ToggleGroup
      value={value == null ? [] : [value]}
      onValueChange={(values) => {
        const next = values[0] as Value | undefined;
        if (next != null) onValueChange(next);
      }}
      className={cn(segmentedVariants({ variant }), className)}
      {...props}
    >
      {options.map((option) => (
        <Toggle
          key={option.value}
          value={option.value}
          className={segmentVariants({ size })}
        >
          {option.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
