import * as T from "@radix-ui/react-tooltip";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/utlils/cn";

export const Tooltip = (props: ComponentPropsWithoutRef<typeof T.Root>) => {
  return (
    <T.Provider>
      <T.Root {...props} />
    </T.Provider>
  );
};

export const TooltipTrigger = T.Trigger;

export const TooltipContent = ({
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<typeof T.Content>) => {
  return (
    <T.Portal>
      <T.Content
        className={cn(
          "z-50 m-1.5 w-fit origin-(--radix-tooltip-content-transform-origin) rounded bg-background px-3 py-1.5 text-xs text-foreground shadow",
          className,
        )}
        {...rest}
      >
        {children}
      </T.Content>
    </T.Portal>
  );
};
