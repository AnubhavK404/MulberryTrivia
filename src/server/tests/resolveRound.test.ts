/**
 * Unit tests for the resolveRound function.
 * Run with: npx tsx src/server/tests/resolveRound.test.ts
 */

import { resolveRound, RoundResult } from '../services/resolveRound.js';

const CORRECT_INDEX = 2;

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`❌ FAIL: ${message}`);
    process.exit(1);
  }
  console.log(`✅ PASS: ${message}`);
}

// ── Case 1: Both correct, P1 faster → P1 wins (FASTEST)
{
  const result = resolveRound(
    { playerId: 'host', answerIndex: 2, timeTakenMs: 3000 },
    { playerId: 'guest', answerIndex: 2, timeTakenMs: 5000 },
    CORRECT_INDEX
  );
  assert(result.winnerId === 'host', 'Both correct, P1 faster → host wins');
  assert(result.resultType === 'FASTEST', 'Result type is FASTEST');
}

// ── Case 2: Both correct, P2 faster → P2 wins (FASTEST)
{
  const result = resolveRound(
    { playerId: 'host', answerIndex: 2, timeTakenMs: 7000 },
    { playerId: 'guest', answerIndex: 2, timeTakenMs: 4000 },
    CORRECT_INDEX
  );
  assert(result.winnerId === 'guest', 'Both correct, P2 faster → guest wins');
  assert(result.resultType === 'FASTEST', 'Result type is FASTEST');
}

// ── Case 3: Both correct, same time → DRAW
{
  const result = resolveRound(
    { playerId: 'host', answerIndex: 2, timeTakenMs: 5000 },
    { playerId: 'guest', answerIndex: 2, timeTakenMs: 5000 },
    CORRECT_INDEX
  );
  assert(result.winnerId === null, 'Both correct, same time → no winner');
  assert(result.resultType === 'DRAW', 'Result type is DRAW');
}

// ── Case 4: Only P1 correct → P1 wins (CORRECT)
{
  const result = resolveRound(
    { playerId: 'host', answerIndex: 2, timeTakenMs: 6000 },
    { playerId: 'guest', answerIndex: 1, timeTakenMs: 3000 },
    CORRECT_INDEX
  );
  assert(result.winnerId === 'host', 'Only P1 correct → host wins');
  assert(result.resultType === 'CORRECT', 'Result type is CORRECT');
}

// ── Case 5: Only P2 correct → P2 wins (CORRECT)
{
  const result = resolveRound(
    { playerId: 'host', answerIndex: 0, timeTakenMs: 2000 },
    { playerId: 'guest', answerIndex: 2, timeTakenMs: 8000 },
    CORRECT_INDEX
  );
  assert(result.winnerId === 'guest', 'Only P2 correct → guest wins');
  assert(result.resultType === 'CORRECT', 'Result type is CORRECT');
}

// ── Case 6: Both incorrect → DRAW_NONE
{
  const result = resolveRound(
    { playerId: 'host', answerIndex: 0, timeTakenMs: 3000 },
    { playerId: 'guest', answerIndex: 1, timeTakenMs: 4000 },
    CORRECT_INDEX
  );
  assert(result.winnerId === null, 'Both wrong → no winner');
  assert(result.resultType === 'DRAW_NONE', 'Result type is DRAW_NONE');
}

// ── Case 7: Timeout submissions (answerIndex -1) → DRAW_NONE
{
  const result = resolveRound(
    { playerId: 'host', answerIndex: -1, timeTakenMs: 10000 },
    { playerId: 'guest', answerIndex: -1, timeTakenMs: 10000 },
    CORRECT_INDEX
  );
  assert(result.winnerId === null, 'Both timeout → no winner');
  assert(result.resultType === 'DRAW_NONE', 'Result type is DRAW_NONE');
}

// ── Case 8: One timeout, one correct → CORRECT
{
  const result = resolveRound(
    { playerId: 'host', answerIndex: -1, timeTakenMs: 10000 },
    { playerId: 'guest', answerIndex: 2, timeTakenMs: 5000 },
    CORRECT_INDEX
  );
  assert(result.winnerId === 'guest', 'Host timeout, guest correct → guest wins');
  assert(result.resultType === 'CORRECT', 'Result type is CORRECT');
}

console.log('\n🎉 All resolveRound tests passed!');
