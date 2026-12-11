import { type ComponentProps, useId } from "react";
import { Segmented } from "@/components/Segmented";

export function RuleField<Value extends string>({
  label,
  ...props
}: Omit<ComponentProps<typeof Segmented<Value>>, "aria-labelledby"> & {
  label: string;
}) {
  const id = useId();

  return (
    <div className="flex flex-col gap-2">
      <div id={id} className="text-sm font-bold">
        {label}
      </div>
      <Segmented aria-labelledby={id} {...props} />
    </div>
  );
}
