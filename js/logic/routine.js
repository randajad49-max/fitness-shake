// Routine items: one list for every day, split into morning, day and evening.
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

export function addItem(routine, { part, label, workout }, id) {
  const text = String(label || '').trim();
  if (!text) return { error: 'Напиши, что хочешь сделать' };
  if (text.length > MAX_LABEL) return { error: `Слишком длинно: уложись в ${MAX_LABEL} знаков` };
  const inPart = routine.filter((x) => x.part === part);
  if (inPart.some((x) => x.label.toLowerCase() === text.toLowerCase())) return { error: 'Такое дело уже есть' };
  if (inPart.length >= MAX_ITEMS_PER_PART) return { error: `В этом блоке уже ${MAX_ITEMS_PER_PART} дел, этого хватит` };
  return { routine: [...routine, { id, part, label: text, workout: !!workout }] };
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
