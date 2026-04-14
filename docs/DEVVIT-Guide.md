DevVit Guide for Mulberry
Overview
- This project is prepared to run inside Reddit's DevVit host as well as in local development.
- Build outputs:
  - dist/client (frontend UI)
  - dist/server (server-side code)
- DevVit integration uses a DevVit-injected webview host and a local polling fallback when not present.

Prerequisites
- Node.js (v18+ recommended)
- npm or yarn
- TypeScript 5.x

Build and Run (Local)
- 1) Install dependencies: `npm install`
- 2) Build for Reddit/DevVit: `npm run build`  # outputs to dist/
- 3) Run local API: `npm run server`  # starts on http://localhost:3001
- 4) Run UI in development: `npm run dev`  # dev server on http://localhost:5173
- 5) Start combined dev: `npm run dev:all`  # both UI and server

DevVit Deployment (Reddit)
- The Reddit DevVit host will:
  - Load the UI from dist/client/index.html
  - Serve the UI inside a Reddit webview and inject window.Devvit
  - Connect realtime via Devvit.connectRealtime if available
- Ensure devvit.json is present at repo root and points to the compiled artifacts:
  - server.entry should be: dist/server/src/main.js
  - post.dir should be: dist/client
- The Vite proxy is configured to forward /api requests to the local API during development.

DevVit-specific Type Declarations
- This repo includes a lightweight TS declaration file to describe the DevVit global in TypeScript:
  - src/types/devvit.d.ts provides declarations for Devvit.createElement, Devvit.Fragment, and window.devvit.connectRealtime.

Notes
- If you see TS errors about Devvit types, ensure the DevVit runtime is present in the Reddit webview context.
- The code paths in src are the ones used by the Vite build; the folder frontend contains older/alternate assets that are not used by the current build.

Patch Summary
- Added: src/types/devvit.d.ts to declare global Devvit and window.devvit surface
- Added: docs/DEVVIT-Guide.md with quickstart steps
