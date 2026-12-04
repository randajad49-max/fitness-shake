// Progression by "easy / normal / hard" ratings (spec §6.3).

export const MIN_REPS = 8;
export const MAX_REPS = 12;

export function initialLevel() {
  return { step: 0, reps: MIN_REPS, easy: 0, hard: 0 };
}

/** Returns the new level and what happened: 'reps' | 'suggestUp' | 'down' | null. */
export function applyRating(level, rating, ex, ladderLen) {
  const lv = { ...initialLevel(), ...level };
  if (rating === 'easy') {
    const easy = lv.easy + 1;
    if (easy < 2) return { level: { ...lv, easy, hard: 0 }, event: null };
    const reset = { ...lv, easy: 0, hard: 0 };
    if (ex.mode === 'reps' && lv.reps < MAX_REPS) {
      return { level: { ...reset, reps: Math.min(MAX_REPS, lv.reps + 2) }, event: 'reps' };
    }
    return { level: reset, event: lv.step < ladderLen - 1 ? 'suggestUp' : null };
  }
  if (rating === 'hard') {
    const hard = lv.hard + 1;
    if (hard < 2) return { level: { ...lv, hard, easy: 0 }, event: null };
    if (lv.step === 0) return { level: { ...lv, easy: 0, hard: 0 }, event: null };
    return { level: { step: lv.step - 1, reps: 10, easy: 0, hard: 0 }, event: 'down' };
  }
  return { level: { ...lv, easy: 0, hard: 0 }, event: null };
}

export function stepUp(level, ladderLen) {
  return { step: Math.min(level.step + 1, ladderLen - 1), reps: MIN_REPS, easy: 0, hard: 0 };
}
