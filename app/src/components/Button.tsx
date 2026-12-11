import { Button as BaseButton } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "inline-flex cursor-pointer items-center gap-2 font-bold data-disabled:cursor-default data-disabled:opacity-45",
  {
    variants: {
      variant: {
        outline:
          "border border-current not-data-disabled:hover:bg-ink not-data-disabled:hover:text-paper",
        solid: "bg-ink text-paper",
        plain: "",
      },
      size: {
        default: "min-h-11 justify-center px-4 text-sm",
        icon: "size-12 shrink-0 justify-center text-xl",
        block: "w-full px-4 font-black",
      },
    },
    defaultVariants: { variant: "outline", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  ...props
}: Omit<ComponentProps<typeof BaseButton>, "className"> &
  VariantProps<typeof buttonVariants> & { className?: string }) {
  return (
    <BaseButton
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
