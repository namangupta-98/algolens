# AlgoLens

AlgoLens is a browser-based visualizer for data structures and algorithms. You write plain JavaScript, hit run, and watch every comparison, swap and assignment play out on a canvas with full playback controls. Everything runs client-side, so there is no server, no account and no setup beyond installing dependencies.

## How it works

The engine instruments your code with Babel by injecting observation hooks into the AST, then executes it in a sandboxed worker with a step limit guard. Every state change is captured as a snapshot, which the frontend replays through a timeline you can scrub, step through or play at different speeds.

## Features

- Monaco editor with live line highlighting
- Canvas bar chart visualizer with animated swap arcs
- Pointer cursors for loop variables (useful for binary search and two-pointer patterns)
- Sorted region highlighting that grows pass by pass
- Variable watch panel with change flashes
- Event log of comparisons, swaps and assignments
- Playback controls: play, pause, step, seek and speed from 0.25x to 10x
- Timeline scrubber with event markers
- Complexity overlay with live operation counts
- Built-in presets: bubble sort, selection sort, binary search and more
- Keyboard shortcuts for run and playback

## Getting started

Requirements: Node.js 20 or newer and pnpm 9 or newer.

```bash
npm install -g pnpm
pnpm install
pnpm dev
```

Open http://localhost:3000, pick a preset or paste your own algorithm, and press Run (or Cmd+Enter).

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| Cmd+Enter | Run |
| Space | Play / pause |
| Left / Right | Step backward / forward |
| Shift+Left | Jump to start |
| Shift+Right | Jump to end |

## Project structure

```
apps/
  web/                 Next.js frontend
    components/        Editor, visualizers, playback, panels
    store/             Zustand state store
    lib/               Hooks, presets, complexity data
packages/
  engine/              Core interpreter
    instrumenter.ts    Babel AST transform
    executor.ts        Sandboxed step executor
    snapshotter.ts     Step capture
    detector.ts        Data structure detection
  types/               Shared TypeScript types
```

## Scripts

```bash
pnpm dev          # start the dev server
pnpm build        # production build
pnpm lint         # lint all packages
pnpm typecheck    # type check all packages
pnpm test         # run tests
```

## Adding a preset

Add an entry to the `PRESETS` array in `apps/web/lib/presets.ts` with an id, name, complexity, description and the code to run.

## Environment variables

Optional. Copy `apps/web/.env.example` to `apps/web/.env.local` to enable Sentry error reporting. The app works fine without it.

---

This project was built with the help of Claude.
