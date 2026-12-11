import * as S from "@radix-ui/react-switch";
import {
  type ComponentPropsWithoutRef,
  type ComponentRef,
  forwardRef,
} from "react";
import { cn } from "@/utlils/cn";

export interface SwitchProps
  extends Omit<ComponentPropsWithoutRef<typeof S.Root>, "value" | "onChange"> {
  value?: boolean;
  onChange?: (value: boolean) => void;
}

export const Switch = forwardRef<ComponentRef<typeof S.Root>, SwitchProps>(
  ({ value, onChange, className, ...rest }, ref) => {
    return (
      <S.Root
        ref={ref}
        className={cn(
          "relative h-7 w-12 rounded-full bg-accent shadow-inner transition-colors data-[state=checked]:bg-primary",
          className,
        )}
        checked={value}
        onCheckedChange={onChange}
        {...rest}
      >
        <S.Thumb className="absolute top-1 left-1 size-5 rounded-full bg-background transition-all data-[state=checked]:left-6" />
      </S.Root>
    );
  },
);
