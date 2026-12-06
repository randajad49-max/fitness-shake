// Routine items: one list for every day, each with a time; the time decides morning, day or evening.
import { ANCHOR_GROUPS, MAX_ITEMS_PER_PART, MAX_LABEL, WATER_DEFAULT_GOAL } from '../data/routine.js';

/** Anchors from version 1 become Глоток items in their part of the day. */
export function anchorsToRoutine(anchors) {
  return anchors.map((a, i) => {
    const group = ANCHOR_GROUPS.find(([, , labels]) => labels.includes(a.label));
    return { id: `a${i + 1}`, part: group ? group[0] : 'day', label: a.label, workout: true };
  });
}

export function migrateProfile(raw) {
  const profile = { ...raw };
  let changed = false;
  if (!Array.isArray(profile.routine)) {
    profile.routine = anchorsToRoutine(profile.anchors || []);
    changed = true;
  }
  if (typeof profile.waterGoal !== 'number') {
    profile.waterGoal = WATER_DEFAULT_GOAL;
    changed = true;
  }
  return { profile, changed };
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** «07:15» style, 24h. */
export function isTime(t) {
  return typeof t === 'string' && TIME_RE.test(t);
}

/** Same boundaries everywhere: before 12 morning, before 18 day, then evening. */
export function partOfHour(hour) {
  if (hour < 12) return 'morning';
  if (hour < 18) return 'day';
  return 'evening';
}

export function partForTime(time) {
  return partOfHour(Number(time.slice(0, 2)));
}

/** By time; items without a time (saved before times existed) go last, in their old order. */
export function sortByTime(items) {
  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => {
      const ta = a.item.time || '99:99';
      const tb = b.item.time || '99:99';
      return ta < tb ? -1 : ta > tb ? 1 : a.i - b.i;
    })
    .map((x) => x.item);
}

/** Validates a new or edited item; selfId is the item being edited. */
function checkItem(routine, { label, time }, selfId) {
  const text = String(label || '').trim();
  if (!text) return { error: 'Напиши, что хочешь сделать' };
  if (text.length > MAX_LABEL) return { error: `Слишком длинно: уложись в ${MAX_LABEL} знаков` };
  if (!isTime(time)) return { error: 'Укажи время' };
  const part = partForTime(time);
  const others = routine.filter((x) => x.part === part && x.id !== selfId);
  if (others.some((x) => x.label.toLowerCase() === text.toLowerCase())) return { error: 'Такое дело уже есть' };
  if (others.length >= MAX_ITEMS_PER_PART) return { error: `В этом блоке уже ${MAX_ITEMS_PER_PART} дел, этого хватит` };
  return { part, label: text };
}

export function addItem(routine, { label, time, workout }, id) {
  const c = checkItem(routine, { label, time }, null);
  if (c.error) return c;
  return { routine: [...routine, { id, part: c.part, label: c.label, time, workout: !!workout }] };
}

/** Same id, so today's ticks and the history still point at it. */
export function updateItem(routine, id, { label, time, workout }) {
  const c = checkItem(routine, { label, time }, id);
  if (c.error) return c;
  return { routine: routine.map((x) => (x.id === id ? { id, part: c.part, label: c.label, time, workout: !!workout } : x)) };
}

export function removeItem(routine, id) {
  return routine.filter((x) => x.id !== id);
}

export function newId() {
  return `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** «1 стакан», «4 стакана», «8 стаканов». */
export function glassesWord(n) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'стакан';
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'стакана';
  return 'стаканов';
}
