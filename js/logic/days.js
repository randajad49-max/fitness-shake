// One record per calendar day: water, routine ticks, activities, how she felt.
import { addDays } from './dates.js';
import { countedDays, activityDates } from './streak.js';
import { partOfHour, sortByTime } from './routine.js';
import { PARTS } from '../data/routine.js';

export { activityDates };

const WATER_MAX = 30;
const KIND_MAX = 40;
const NOTE_MAX = 200;

export function emptyDay() {
  return { water: 0, done: [], activities: [], feel: null };
}

export function getDay(days, date) {
  return { ...emptyDay(), ...(days?.[date] || {}) };
}

export function putDay(days, date, day) {
  return { ...days, [date]: day };
}

export function addWater(day, delta) {
  return { ...day, water: Math.min(WATER_MAX, Math.max(0, day.water + delta)) };
}

export function toggleDone(day, id) {
  return { ...day, done: day.done.includes(id) ? day.done.filter((x) => x !== id) : [...day.done, id] };
}

/** After a counted workout: tick the Глоток item it was started from, or the first one still open. */
export function markWorkoutDone(day, routine, routineId) {
  // Day order as on screen: part by part, by time inside a part.
  const workouts = PARTS.flatMap((p) => sortByTime(routine.filter((x) => x.part === p.id))).filter((x) => x.workout);
  const target = workouts.find((x) => x.id === routineId) || workouts.find((x) => !day.done.includes(x.id));
  if (!target || day.done.includes(target.id)) return day;
  return { ...day, done: [...day.done, target.id] };
}

export function addActivity(day, { kind, minutes }) {
  const text = String(kind || '').trim();
  if (!text || text.length > KIND_MAX) return { error: 'Напиши, чем занималась' };
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 600) return { error: 'Сколько минут? Напиши число от 1 до 600' };
  return { day: { ...day, activities: [...day.activities, { kind: text, minutes }] } };
}

export function removeActivity(day, index) {
  return { ...day, activities: day.activities.filter((_, i) => i !== index) };
}

export function setFeel(day, patch) {
  const feel = { energy: null, mood: null, note: '', ...(day.feel || {}), ...patch };
  feel.note = String(feel.note || '').slice(0, NOTE_MAX);
  return { ...day, feel };
}

export function partOfDay(date = new Date()) {
  return partOfHour(date.getHours());
}

export function routineProgress(day, routine) {
  return { done: routine.filter((x) => day.done.includes(x.id)).length, total: routine.length };
}

export function routineComplete(day, routine) {
  const { done, total } = routineProgress(day, routine);
  return total > 0 && done === total;
}

export function weekMarks(today, { sessions, days, routine, waterGoal }) {
  const counted = countedDays(sessions, days);
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    const day = getDay(days, date);
    return { date, moved: counted.has(date), water: day.water >= waterGoal, routine: routineComplete(day, routine) };
  });
}
