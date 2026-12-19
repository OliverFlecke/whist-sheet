# Whist sheet

[![Build and deploy](https://github.com/OliverFlecke/whist-sheet/actions/workflows/main.yml/badge.svg)](https://github.com/OliverFlecke/whist-sheet/actions/workflows/main.yml)
[![Preview](https://github.com/OliverFlecke/whist-sheet/actions/workflows/preview.yml/badge.svg)](https://github.com/OliverFlecke/whist-sheet/actions/workflows/preview.yml)
[![Renovate](https://github.com/OliverFlecke/whist-sheet/actions/workflows/renovate.yaml/badge.svg)](https://github.com/OliverFlecke/whist-sheet/actions/workflows/renovate.yaml)

Track family whist scores: enter four names, then add a round for each hand (bidder, optional partner, bid, tricks taken). Built with vinext (Next.js App Router on Vite) for Cloudflare Workers, same setup as `~/projects/whist`.

## Scoring (family rules)

A bid of B tricks is worth `2 × (B − 6)` base points.

- Made (bidding side takes ≥ B): each bidding player gets the base plus one per overtrick.
- Failed: each other player gets the base plus one per undertrick.

Partners are chosen per round, and a player can bid alone. Code: `src/score.ts`.

## Storage

The game lives in `localStorage` under `whist-sheet` (`src/storage.ts`). Only the round inputs are stored, and points are computed on render. To move to a Durable Object, replace the three functions in `src/storage.ts`.

## Development

Tool versions are pinned in `mise.toml`.

```sh
mise install
pnpm install
pnpm dev        # http://localhost:5173
```

| Command          | What it does                                |
| ---------------- | ------------------------------------------- |
| `pnpm dev`       | Start the dev server                        |
| `pnpm build`     | Production build into `.cloudflare/output`  |
| `pnpm test`      | Run the scoring tests                       |
| `pnpm typecheck` | Type-check                                  |
| `pnpm lint`      | Biome checks                                |
| `pnpm deploy`    | Deploy to Cloudflare Workers (needs access) |
