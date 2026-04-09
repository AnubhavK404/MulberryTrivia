# Mulberry Trivia 🍇

A fast, competitive 1v1 trivia game for Redditors. Built with Devvit Web, React, and Redis.

## Core Aesthetic
- **Melancholic Minimalism**: Dark navy, muted gold, pale cream.
- **Premium Feel**: Elegant typography (Playfair Display), soft shadows, and subtle glows.
- **Human-Centric**: No "gamer neon", no exaggerated language, just clean and competitive.

## Tech Stack
- **Frontend**: React + TypeScript, Vite, Tailwind CSS, Zustand.
- **Backend**: Hono (running on Devvit Serverless), Redis for persistence.
- **Realtime**: Devvit Realtime for 1v1 state synchronization.
- **Validation**: Zod for type-safe API requests.

## Project Structure
- `/src/client`: React application (Webview).
- `/src/server`: Hono API and Devvit entry point.
- `/src/shared`: Shared types, constants, and trivia question pool.
- `/src/server/services`: Business logic for matches, questions, and stats.

## Getting Started

### Prerequisites
1. Install [Devvit CLI](https://developers.reddit.com/docs/cli).
2. Node.js (v18 or later).

### Installation
```bash
# Install dependencies
npm install
```

### Local Development
```bash
# Start the Vite dev server for the client
npm run dev

# In another terminal, start the Devvit playtest
devvit playtest <subreddit-name>
```

### Deployment
```bash
# Build the client and server
npm run build

# Upload and publish to Reddit
devvit upload
devvit publish
```

## Game Rules
- **Match Format**: Best of 5 rounds (First to 3 wins).
- **Timer**: 10 seconds per question.
- **Scoring**: Points go to the player who answers correctly first.
- **Anti-Cheat**: All answers are validated server-side; the client never sees the correct answer until the round ends.

## Features Included in MVP
- [x] Home Screen with Difficulty Selector
- [x] Public/Private Matchmaking
- [x] Join by Code
- [x] Realtime 1v1 Multiplayer
- [x] Global Stats Bar (Online/Playing/Waiting)
- [x] Redis-backed Match Persistence
- [x] Reconnect Support (30s window)
- [x] 50 Sample Questions across 8 categories

## Maintenance & Debugging
- **Logs**: Use `devvit logs` to see server-side output.
- **Redis**: Use the Devvit CLI or Dashboard to inspect Redis state if needed.
- **Types**: All shared types are in `src/shared/types.ts`.
