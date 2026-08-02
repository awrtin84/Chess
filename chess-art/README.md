# Chess App

A chess web app built with Next.js, featuring local play, an AI opponent powered by Stockfish, and real-time online multiplayer via Cloudflare Durable Objects.

## Features

- **Local mode** — two players on the same device
- **AI mode** — play against Stockfish (adjustable engine depth)
- **Online mode** — real-time multiplayer over WebSocket, powered by Cloudflare Durable Objects
- Two visual themes: Classic and Modern
- Fully responsive layout with touch support (tap-to-move)
- Move animation, legal move highlighting, and pawn promotion modal

## Tech Stack

- **Frontend:** Next.js (App Router), Tailwind CSS, shadcn/ui
- **Chess logic:** chess.js
- **AI engine:** Stockfish (WASM, single-threaded build)
- **Realtime backend:** Cloudflare Workers + Durable Objects
- **Deployment:** Cloudflare Pages/Workers via `@opennextjs/cloudflare`

## Project Structure

```
chess-app/
├── app/
│   ├── page.js
│   └── play/
│       ├── local/page.js
│       ├── ai/page.js
│       └── online/
│           ├── page.js
│           └── [roomId]/page.js
├── components/
│   ├── board/
│   └── ThemeToggle.jsx
├── lib/
├── public/
│   ├── pieces/
│   │   ├── classic/
│   │   └── modern/
│   └── stockfish/
└── ...

room-worker/          (separate repository — Durable Object backend)
├── src/
│   ├── index.js
│   └── game-room.js
└── wrangler.toml
```

## Getting Started

```bash
npm install
npm run dev
```

## Deployment

This app deploys to Cloudflare Workers using `@opennextjs/cloudflare`.

```bash
npm run deploy
```

The online multiplayer feature depends on a separate Worker (`chess-room-worker`) that must be deployed first, since it hosts the Durable Object used for real-time game rooms.

## Chess Piece Assets

The **Classic** theme uses the well-known chess piece SVG set originally created by **Colin M.L. Burnett** (Wikimedia user _Cburnett_), sourced via the [Lichess](https://github.com/lichess-org/lila) open-source repository.

- License: [Creative Commons Attribution-ShareAlike 3.0 Unported (CC BY-SA 3.0)](https://creativecommons.org/licenses/by-sa/3.0/)
- Original author: Colin M.L. Burnett
- Source: [commons.wikimedia.org — SVG chess pieces](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces)

Any redistribution of this project must retain this attribution.

The **Modern** theme uses the "Gioco" piece set, sourced via the [Lichess](https://github.com/lichess-org/lila) open-source repository.

- License: [GNU General Public License v2.0 or later (GPLv2+)](https://github.com/lichess-org/lila/blob/master/COPYING.md)
- Source: [lichess-org/lila — public/piece/gioco](https://github.com/lichess-org/lila/tree/master/public/piece/gioco)

## License

This project's original code is available under the MIT License. Third-party assets (chess piece SVGs) retain their original CC BY-SA 3.0 license as noted above.
