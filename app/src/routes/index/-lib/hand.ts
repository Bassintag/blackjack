import type { Rank, StrategyTables } from "@blackjack/wasm";
import { type Card, rankSymbols, type Suit, suits } from "@/lib/card";

export type Filter = "all" | "hard" | "soft" | "pair";

export type Kind = Exclude<Filter, "all">;

export interface Hand {
  player: [Card, Card];
  dealer: Card;
}

const ranks = Object.keys(rankSymbols) as Rank[];
const suitNames = Object.keys(suits) as Suit[];

const softRanks = ranks.filter((rank) => rankValue(rank) < 10);

export function rankValue(rank: Rank) {
  if (rank === "Ace") return 11;
  if (rank === "Jack" || rank === "Queen" || rank === "King") return 10;
  return ranks.indexOf(rank) + 2;
}

function pick<T>(values: T[]) {
  return values[Math.floor(Math.random() * values.length)] as T;
}

function randomCard(rank = pick(ranks)): Card {
  return { rank, suit: pick(suitNames) };
}

export function classify([first, second]: Hand["player"]) {
  const total = rankValue(first.rank) + rankValue(second.rank);

  if (first.rank === second.rank) {
    const value = rankValue(first.rank);
    const name = value === 11 ? "aces" : `${value}s`;
    return { kind: "pair" as const, value, title: `Pair of ${name}` };
  }

  if (first.rank === "Ace" || second.rank === "Ace") {
    return { kind: "soft" as const, value: total, title: `Soft ${total}` };
  }

  return { kind: "hard" as const, value: total, title: `Hard ${total}` };
}

function dealPlayer(filter: Filter): Hand["player"] {
  if (filter === "pair") {
    const rank = pick(ranks);
    return [randomCard(rank), randomCard(rank)];
  }

  if (filter === "soft") {
    const cards: Hand["player"] = [
      randomCard("Ace"),
      randomCard(pick(softRanks.filter((rank) => rank !== "Ace"))),
    ];
    return Math.random() < 0.5 ? cards : [cards[1], cards[0]];
  }

  for (;;) {
    const cards: Hand["player"] = [randomCard(), randomCard()];
    const isBlackjack =
      rankValue(cards[0].rank) + rankValue(cards[1].rank) === 21;
    if (isBlackjack) continue;
    if (filter === "all" || classify(cards).kind === filter) return cards;
  }
}

export function deal(filter: Filter): Hand {
  return { player: dealPlayer(filter), dealer: randomCard() };
}

export function lookup(tables: StrategyTables, hand: Hand) {
  const { kind, value } = classify(hand.player);
  const table = tables[kind];
  const column = rankValue(hand.dealer.rank) - 2;
  return table.values[(value - table.from) * 10 + column];
}

export function handKey(hand: Hand) {
  const { kind, value } = classify(hand.player);
  return `${kind}:${value}:${rankValue(hand.dealer.rank)}`;
}
