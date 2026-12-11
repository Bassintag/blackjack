import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/utlils/cn";

export const Card = ({
  className,
  ...rest
}: ComponentPropsWithoutRef<"div">) => {
  return (
    <div
      className={cn("rounded bg-background text-foreground shadow", className)}
      {...rest}
    />
  );
};

export const CardHeader = ({
  className,
  ...rest
}: ComponentPropsWithoutRef<"div">) => {
  return <div className={cn("px-3 pt-1.5", className)} {...rest} />;
};

export const CardTitle = ({
  className,
  ...rest
}: ComponentPropsWithoutRef<"p">) => {
  return <p className={cn("text-lg font-semibold", className)} {...rest} />;
};

export const CardContent = ({
  className,
  ...rest
}: ComponentPropsWithoutRef<"div">) => {
  return <div className={cn("px-3 py-1.5", className)} {...rest} />;
};
