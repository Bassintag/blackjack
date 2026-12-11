import type { ComponentProps, ReactNode } from "react";
import { dealerColumns } from "@/lib/card";
import { cn } from "@/lib/cn";

export function Grid({
  corner,
  selectedColumn,
  className,
  children,
  ...props
}: ComponentProps<"table"> & { corner?: ReactNode; selectedColumn?: number }) {
  return (
    <table
      className={cn(
        "w-full table-fixed border-separate border-spacing-0",
        className,
      )}
      {...props}
    >
      <thead>
        <tr>
          <th scope="col" className="w-[12%] text-left text-2xs">
            {corner}
          </th>
          {dealerColumns.map((column, index) => (
            <th
              key={column}
              scope="col"
              className={cn(
                "h-7 text-sm font-black",
                index === selectedColumn && "bg-ink text-paper",
              )}
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

export function GridRow({
  label,
  selected,
  children,
  ...props
}: ComponentProps<"tr"> & { label: ReactNode; selected?: boolean }) {
  return (
    <tr {...props}>
      <th
        scope="row"
        className={cn(
          "text-left text-sm font-bold",
          selected && "bg-ink text-paper",
        )}
      >
        {label}
      </th>
      {children}
    </tr>
  );
}
