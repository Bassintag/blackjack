import { type PointerEvent, useRef } from "react";
import type { Action } from "@/lib/action";

const threshold = 60;

export function useSwipe(onAction: (action: Action) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);

  return {
    onPointerDown: (event: PointerEvent) => {
      start.current = { x: event.clientX, y: event.clientY };
    },
    onPointerUp: (event: PointerEvent) => {
      if (!start.current) return;
      const dx = event.clientX - start.current.x;
      const dy = event.clientY - start.current.y;
      start.current = null;

      if (dy < -threshold && Math.abs(dy) > Math.abs(dx)) onAction("hit");
      else if (Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy)) {
        onAction("stand");
      }
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };
}
