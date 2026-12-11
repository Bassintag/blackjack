import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/utlils/cn";
import { Card } from "./Card";

export const Sidebar = ({
  className,
  ...rest
}: ComponentPropsWithoutRef<typeof Card>) => {
  return (
    <Card
      className={cn(
        "fixed top-3 bottom-3 left-3 flex w-64 flex-col",
        className,
      )}
      {...rest}
    />
  );
};
