import type { Rank } from "@blackjack/wasm";

export type Suit = "spades" | "hearts" | "diamonds" | "clubs";

export interface Card {
  rank: Rank;
  suit: Suit;
}

export const rankSymbols: Record<Rank, string> = {
  Two: "2",
  Three: "3",
  Four: "4",
  Five: "5",
  Six: "6",
  Seven: "7",
  Eight: "8",
  Nine: "9",
  Ten: "10",
  Jack: "J",
  Queen: "Q",
  King: "K",
  Ace: "A",
};

export const suits: Record<
  Suit,
  { label: string; className: string; path: string }
> = {
  spades: {
    label: "spades",
    className: "text-ink",
    path: "M12 2 22 14a5 5 0 0 1-8.5 3.5L15 22H9l1.5-4.5A5 5 0 0 1 2 14Z",
  },
  hearts: {
    label: "hearts",
    className: "text-red",
    path: "M12 22 2 11A5.6 5.6 0 0 1 12 5a5.6 5.6 0 0 1 10 6Z",
  },
  diamonds: {
    label: "diamonds",
    className: "text-red",
    path: "M12 1 21 12l-9 11-9-11Z",
  },
  clubs: {
    label: "clubs",
    className: "text-ink",
    path: "M12 2a5 5 0 0 1 3.5 8.5A5 5 0 1 1 13.5 18L15 22H9l1.5-4A5 5 0 1 1 8.5 10.5 5 5 0 0 1 12 2Z",
  },
};

export const dealerColumns = [
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "A",
];
