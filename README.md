# Blackjack

A blackjack basic strategy trainer. A Rust engine computes the expected value of every decision, runs in the browser through WebAssembly, and powers a React app and a command line tool.

**[Try it online](https://bassintag.github.io/blackjack/)**

<p>
  <img src=".github/assets/train.png" alt="Train screen: a dealer card, the player's hand and the action buttons" width="300">
  <img src=".github/assets/tables.png" alt="Tables screen: hard totals strategy chart with the expected values of a hand" width="300">
</p>

## Features

- **Train**: play random hands and get immediate feedback on each decision.
- **Tables**: browse the strategy charts for hard totals, soft totals and pairs, with the expected value of each action.
- **Progress**: see which hands you miss the most.
- **Rules**: match the table you play at (decks, soft 17, payout, surrender, splits) or pick a preset.

## Project structure

| Path      | Content                                               |
|-----------|-------------------------------------------------------|
| `engine/` | Rust library: cards, hands, rules, EV computation     |
| `wasm/`   | WebAssembly bindings for the engine                   |
| `cli/`    | Command line interface                                |
| `app/`    | Web app (React, TanStack Router, Tailwind CSS, Vite)  |
| `docs/`   | Committed production build, served by GitHub Pages    |

## Getting started

You need [Bun](https://bun.sh), [Rust](https://rustup.rs) (1.85 or later) and [wasm-pack](https://github.com/rustwasm/wasm-pack).

```sh
bun run setup   # build the WebAssembly package and install dependencies
bun run dev     # start the development server
```

## Scripts

| Command               | Description                                           |
|-----------------------|-------------------------------------------------------|
| `bun run build`       | Build the web app                                     |
| `bun run build:wasm`  | Rebuild the WebAssembly package after a Rust change   |
| `bun run check`       | Lint with Biome and type check                        |
| `bun run format`      | Format and apply safe fixes                           |
| `bun run build:pages` | Rebuild `docs/` for GitHub Pages                      |

## CLI

Print a strategy table (`markdown`, `csv` or `json`):

```sh
cargo run --release -p cli -- table --hard --format markdown
```

Evaluate a single hand, here an ace and a 7 against a dealer 9:

```sh
cargo run --release -p cli -- hand A:7 9 --dealer-soft-17 hit
```

Run either command with `--help` to see the rule options.

## License

[MIT](LICENSE)
