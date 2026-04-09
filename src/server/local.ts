/**
 * Local Development Server
 *
 * Runs the Hono API locally so you can test without the Devvit platform.
 * Run: npx tsx src/server/local.ts
 *
 * This file is NEVER imported by main.tsx — it only exists for local dev.
 * All Reddit/Devvit context is simulated via the X-Local-User-ID header.
 */

import { serve } from '@hono/node-server';
import app from './api.js';

const PORT = Number(process.env.PORT) || 3001;

console.log(`\n🫐  Mulberry Local Dev Server`);
console.log(`    API     → http://localhost:${PORT}`);
console.log(`    UI      → http://localhost:5173  (run: npm run dev)\n`);
console.log(`    Open two tabs with different sessions to simulate Host + Guest.\n`);

serve({
  fetch: app.fetch,
  port: PORT,
});
