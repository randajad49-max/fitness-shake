// Phrase of the day: deterministic by date, no repeats within phrases.length days.
import { diffDays } from './dates.js';

const EPOCH = '2026-01-01';

export function phraseForDate(dateStr, phrases) {
  const n = phrases.length;
  const idx = ((diffDays(EPOCH, dateStr) % n) + n) % n;
  return phrases[idx];
}
