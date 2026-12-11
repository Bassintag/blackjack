import type { PlayerAction } from "@blackjack/wasm";

export type Action = "hit" | "stand" | "double" | "split" | "surrender";

export const actions: Record<
  Action,
  { code: string; label: string; className: string }
> = {
  hit: { code: "H", label: "Hit", className: "bg-hit text-white" },
  stand: { code: "S", label: "Stand", className: "bg-stand text-paper" },
  double: { code: "D", label: "Double", className: "bg-double text-ink" },
  split: { code: "P", label: "Split", className: "bg-split text-ink" },
  surrender: {
    code: "R",
    label: "Surrender",
    className: "bg-surrender text-ink",
  },
};

export const actionNames = Object.keys(actions) as Action[];

const playerActions: Record<PlayerAction, Action> = {
  Hit: "hit",
  Stand: "stand",
  DoubleOrHit: "double",
  DoubleOrStand: "double",
  Split: "split",
  Surrender: "surrender",
};

export function toAction(playerAction: PlayerAction) {
  return playerActions[playerAction];
}
