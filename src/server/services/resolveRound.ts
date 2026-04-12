/**
 * resolveRound — Pure, deterministic round resolution.
 *
 * Server-authoritative: this function decides who (if anyone) wins a round.
 * It has zero side-effects and depends on no external state,
 * making it trivially testable.
 */

export type RoundResultType = 'CORRECT' | 'FASTEST' | 'DRAW' | 'DRAW_NONE';

export interface RoundResult {
  /** ID of the winning player, or null for draws */
  winnerId: string | null;
  /** Discriminated result type for UI rendering */
  resultType: RoundResultType;
}

interface PlayerAnswer {
  playerId: string;
  answerIndex: number;
  timeTakenMs: number;
}

/**
 * Resolve the outcome of a single round.
 *
 * @param p1 - Host player's answer data
 * @param p2 - Guest player's answer data
 * @param correctIndex - The correct answer index for the question
 * @returns A deterministic RoundResult
 *
 * Cases:
 *  1. Both correct, different times → FASTEST (faster player wins)
 *  2. Both correct, same time      → DRAW
 *  3. One correct                   → CORRECT (that player wins)
 *  4. Both incorrect                → DRAW_NONE
 */
export function resolveRound(
  p1: PlayerAnswer,
  p2: PlayerAnswer,
  correctIndex: number
): RoundResult {
  const p1Correct = p1.answerIndex === correctIndex;
  const p2Correct = p2.answerIndex === correctIndex;

  // Case 4: Both wrong → no points awarded
  if (!p1Correct && !p2Correct) {
    return { winnerId: null, resultType: 'DRAW_NONE' };
  }

  // Case 3: Only one player correct
  if (p1Correct && !p2Correct) {
    return { winnerId: p1.playerId, resultType: 'CORRECT' };
  }
  if (!p1Correct && p2Correct) {
    return { winnerId: p2.playerId, resultType: 'CORRECT' };
  }

  // Case 1 & 2: Both correct — resolve by speed
  if (p1.timeTakenMs < p2.timeTakenMs) {
    return { winnerId: p1.playerId, resultType: 'FASTEST' };
  }
  if (p2.timeTakenMs < p1.timeTakenMs) {
    return { winnerId: p2.playerId, resultType: 'FASTEST' };
  }

  // Exact same time → draw (no points)
  return { winnerId: null, resultType: 'DRAW' };
}
