import type { Soft17Rule } from "@blackjack/wasm";
import { type ComponentRef, forwardRef } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/Select";

export interface Soft17RuleSelectProps {
  value?: Soft17Rule;
  onChange?: (value: Soft17Rule) => void;
}

export const Soft17RuleSelect = forwardRef<
  ComponentRef<typeof SelectTrigger>,
  Soft17RuleSelectProps
>(({ value, onChange }, ref) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger ref={ref} />
      <SelectContent>
        <SelectItem value="Hit">Hit</SelectItem>
        <SelectItem value="Stand">Stand</SelectItem>
      </SelectContent>
    </Select>
  );
});
