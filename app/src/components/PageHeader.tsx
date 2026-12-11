import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export function PageHeader({
  title,
  className,
  children,
  ...props
}: Omit<ComponentProps<"header">, "title"> & { title: ReactNode }) {
  return (
    <header
      className={cn(
        "flex h-16 shrink-0 items-center justify-between gap-4 px-4 desktop:px-6",
        className,
      )}
      {...props}
    >
      <h1 className="text-4xl font-black tracking-tight">{title}</h1>
      <div className="text-right text-xs">{children}</div>
    </header>
  );
}
