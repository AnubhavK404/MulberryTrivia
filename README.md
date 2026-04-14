# Mulberry

A fast-paced, competitive 1v1 trivia game built specifically for the Reddit ecosystem. Mulberry focuses on a refined, minimalist experience that prioritizes speed and accuracy over visual clutter.

## The Concept

In an era of over-designed and over-saturated digital experiences, Mulberry offers a return to simple, elegant competition. It is designed to be a quiet, focused bridge between two Redditors—a way to test knowledge in a space that feels calm, premium, and human.

## Vision and Aesthetic

The design of Mulberry is guided by a philosophy of Melancholic Minimalism:
*   **Aesthetic Tone**: A palette of dark navy, muted gold, and pale cream creates a space that feels established and cinematic rather than transient.
*   **Typography**: Utilizing elegant serifs like Playfair Display to lend a sense of history and weight to the questions.
*   **Interactive Design**: Subtle glows and soft shadows replace aggressive animations, ensuring the player's focus remains entirely on the competition.

## Crafting the Experience

The game is built using a modern, type-safe stack designed for low-latency synchronization and reliability.

*   **Frontend**: Built with React, TypeScript, and Vite. State management is handled by Zustand to ensure highly responsive UI transitions.
*   **Infrastructure**: Powered by the Reddit Devvit platform. It utilizes native Serverless functions and Redis for high-performance state persistence.
*   **Realtime**: Leveraging Devvit's realtime capabilities to synchronize match states between players with minimal delay.
*   **Integrity**: Zod is utilized for schema validation, ensuring all interactions between the client and server are secure and predictable.

## Project Structure

*   **/src/client**: The React application and cinematic webview.
*   **/src/server**: Hono-based API handlers and the primary Devvit entry point.
*   **/src/shared**: A shared source of truth for types, constants, and the trivia pool.
*   **/src/server/services**: Domain logic for matchmaking, question delivery, and global statistics.

## Setup and Deployment

### Prerequisites

You will need the Devvit CLI and Node.js (version 18 or later) installed on your system.

### Local Development

To begin development, install the project dependencies:

```bash
npm install
```

Start the Vite development server for the client:

```bash
npm run dev
```

In a separate terminal, initiate the build and playtest on Reddit:

```bash
devvit playtest <your-subreddit-name>
```

### Production Release

When you are ready to publish, build the production assets:

```bash
npm run build
```

Then, upload and publish the stable version to the Reddit App Directory:

```bash
devvit upload
devvit publish
```

## Rules of Engagement

*   **Format**: Matches are decided in a best-of-five format (the first player to secure three points wins).
*   **Timing**: Players have ten seconds to respond to each question.
*   **Scoring**: In the event that both players answer correctly, the point is awarded to whoever submitted their answer the fastest.
*   **Security**: All validation occurs server-side. The correct answer is never exposed to the client until the round has officially concluded.

## Maintenance

*   **Logging**: Use the command `devvit logs` to monitor server-side activity.
*   **State Management**: Redis state can be inspected via the Devvit Dashboard for debugging matchmaking or persistence issues.
*   **Type Safety**: Global types are maintained in `src/shared/types.ts`.
