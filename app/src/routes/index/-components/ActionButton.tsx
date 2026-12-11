import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { type Action, actions } from "@/lib/action";
import { cn } from "@/lib/cn";

export function ActionButton({
  action,
  className,
  disabled,
  ...props
}: ComponentProps<typeof Button> & { action: Action }) {
  const { code, label, className: color } = actions[action];

  return (
    <Button
      variant="plain"
      size="block"
      disabled={disabled}
      aria-keyshortcuts={code}
      className={cn(
        "justify-between",
        action === "surrender"
          ? "col-span-2 h-12 text-lg desktop:col-span-1 desktop:h-20 desktop:text-2xl short:h-11"
          : "h-18 text-3xl desktop:h-20 desktop:text-2xl short:h-14 short:text-2xl",
        disabled
          ? "border border-dashed border-muted text-muted data-disabled:opacity-100"
          : color,
        className,
      )}
      {...props}
    >
      {label}
      <kbd className="hidden border border-current px-2 py-1 font-sans text-xs font-bold desktop:inline">
        {code}
      </kbd>
    </Button>
  );
}

export function ActionGrid({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("grid grid-cols-2 gap-2 desktop:grid-cols-5", className)}
      {...props}
    />
  );
}
