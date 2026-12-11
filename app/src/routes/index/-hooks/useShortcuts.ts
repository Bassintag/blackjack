import { useEffect, useEffectEvent } from "react";
import { type Action, actionNames, actions } from "@/lib/action";

export function useShortcuts(onAction: (action: Action) => void) {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toUpperCase();
    const action = actionNames.find((name) => actions[name].code === key);
    if (action) onAction(action);
  });

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
}
