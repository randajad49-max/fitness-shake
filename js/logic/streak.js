// Soft streak: one missed day keeps the chain, two missed days in a row end it.
import { diffDays } from './dates.js';

export const COUNT_RATIO = 0.8;
export const MILESTONES = [7, 21, 30, 66, 100];

/** Dates with at least one activity she marked by hand (walk, yoga…). */
export function activityDates(days = {}) {
  return new Set(Object.entries(days).filter(([, d]) => d?.activities?.length > 0).map(([date]) => date));
}

/** A day counts with a workout done for 80% or more, or with any activity marked by hand. */
export function countedDays(sessions, days = {}) {
  const set = new Set(sessions.filter((s) => s.completedRatio >= COUNT_RATIO).map((s) => s.date));
  for (const d of activityDates(days)) set.add(d);
  return set;
}

export function computeStreak(sessions, today, dayRecords = {}) {
  const days = [...countedDays(sessions, dayRecords)].filter((d) => d <= today).sort();
  let best = 0;
  let run = 0;
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && diffDays(days[i - 1], days[i]) <= 2 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  const last = days[days.length - 1];
  const current = last && diffDays(last, today) <= 2 ? run : 0;
  const last7 = days.filter((d) => diffDays(d, today) <= 6).length;
  return { current, best, last7, countedToday: last === today };
}

export function crossedMilestone(prev, next) {
  return MILESTONES.find((m) => prev < m && next >= m) ?? null;
}
