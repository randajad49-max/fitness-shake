// Builds a workout (list of steps) from the library, the user's levels and today's context.
import { ladder, byId } from '../data/exercises.js';
import { initialLevel } from './progression.js';

export const FOCI = {
  legs: ['squat', 'hinge', 'lunge', 'balance'],
  upper: ['push', 'pull', 'press', 'core'],
  core: ['core', 'balance', 'hinge', 'pull'],
  full: ['squat', 'push', 'hinge', 'pull'],
};
export const FOCUS_ORDER = ['legs', 'upper', 'core', 'full'];
export const FOCUS_NAMES = { legs: 'ноги и ягодицы', upper: 'верх тела', core: 'кор и баланс', full: 'всё тело' };

const WORK = 40;
const REST = 20;
const BIG_REST = 60;
const BIG_TIME_SET = 40;
const SEC_PER_REP = 4;
const SET_SETUP = 5;

const BIG_PLAN = [
  ['squat', 3], ['hinge', 3], ['push', 2], ['pull', 2], ['lunge', 2], ['core', 2],
];

export function allowed(ex, { mode, equipment = {}, restr = {} }) {
  if (mode === 'travel' && !ex.travel) return false;
  for (const item of ex.equip) {
    if (item === 'dumbbells' && (mode === 'travel' || !(equipment.dumbbells || []).length)) return false;
    if (item === 'miniBand' && !equipment.miniBand) return false;
    if (item === 'longBand' && !equipment.longBand) return false;
  }
  if (restr.noJumps && ex.tags.includes('jump')) return false;
  if (restr.noDeepLunges && ex.tags.includes('deepLunge')) return false;
  if (restr.noLoadedFlexion && ex.tags.includes('loadedFlexion')) return false;
  return true;
}

/**
 * Exercise of `pattern` closest to level.step (lower first). Her level always wins:
 * `recent` only breaks ties between exercises of the same step; `exclude` is a hard
 * "not this one" (used by «Заменить»).
 */
export function pickExercise(pattern, level, ctx) {
  const target = (level || initialLevel()).step;
  const exclude = ctx.exclude || [];
  const candidates = ladder(pattern)
    .filter((e) => allowed(e, ctx) && !exclude.includes(e.id))
    .sort((a, b) => rank(a.step, target) - rank(b.step, target));
  if (!candidates.length) return null;
  const recent = ctx.recent || [];
  const best = candidates.filter((e) => e.step === candidates[0].step);
  return best.find((e) => !recent.includes(e.id)) || best[0];
}

function rank(step, target) {
  return step <= target ? target - step : 100 + step - target;
}

function rotate(list, start, count) {
  return Array.from({ length: Math.min(count, list.length) }, (_, i) => list[(start + i) % list.length]);
}

function levelFor(progress, pattern, version) {
  const lv = progress?.levels?.[pattern] || initialLevel();
  return version === 'light' ? { ...lv, step: Math.max(0, lv.step - 1) } : lv;
}

export function stepSeconds(step) {
  if (step.sec) return step.sec;
  return step.reps * SEC_PER_REP + SET_SETUP;
}

export function buildSession({ type, version, mode, profile, progress, restr = {}, focusIdx = 0, recent = [] }) {
  if (restr.lightOnly) version = 'light';
  const ctx = { mode, equipment: profile?.equipment || {}, restr, recent: type === 'big' ? [] : recent };
  const focus = FOCUS_ORDER[((focusIdx % 4) + 4) % 4];
  const warm = ladder('warmup');
  const cool = ladder('cooldown');
  const steps = [];
  const timed = (kind, list, sec) => list.forEach((e) => steps.push({ kind, exId: e.id, sec }));

  if (type === 'big') {
    timed('warmup', rotate(warm, focusIdx, 4), 30);
    const work = [];
    for (const [pattern, fullSets] of BIG_PLAN) {
      const sets = version === 'full' ? fullSets : version === 'normal' ? 2 : Math.ceil(fullSets / 2);
      const lv = levelFor(progress, pattern, version);
      const e = pickExercise(pattern, lv, ctx);
      if (!e) continue;
      for (let set = 1; set <= sets; set++) {
        work.push(e.mode === 'reps'
          ? { kind: 'work', exId: e.id, reps: lv.reps, set, sets }
          : { kind: 'work', exId: e.id, sec: BIG_TIME_SET, set, sets });
      }
    }
    const jumpsOk = version !== 'light' && !restr.noJumps;
    const jump = jumpsOk ? pickExercise('jump', levelFor(progress, 'jump', version), ctx) : null;
    if (jump) for (let round = 1; round <= 2; round++) work.push({ kind: 'work', exId: jump.id, sec: 30, round, rounds: 2 });
    work.forEach((w, i) => {
      steps.push(w);
      if (i < work.length - 1) steps.push({ kind: 'rest', sec: w.exId === jump?.id ? 30 : BIG_REST, nextExId: work[i + 1].exId });
    });
    timed('cooldown', rotate(cool, focusIdx, 4), 30);
  } else {
    const isSip = type === 'sip';
    const rounds = isSip ? 1 : version === 'full' ? 3 : 2;
    timed('warmup', rotate(warm, focusIdx, isSip ? 1 : 4), 30);
    const picks = FOCI[focus]
      .map((p) => pickExercise(p, levelFor(progress, p, version), ctx))
      .filter(Boolean);
    for (let round = 1; round <= rounds; round++) {
      picks.forEach((e, i) => {
        steps.push({ kind: 'work', exId: e.id, sec: WORK, round, rounds });
        const next = picks[i + 1] || (round < rounds ? picks[0] : null);
        steps.push({ kind: 'rest', sec: REST, nextExId: next ? next.id : null });
      });
    }
    timed('cooldown', rotate(cool, focusIdx, isSip ? 1 : 2), 30);
  }

  const estSec = steps.reduce((sum, s) => sum + stepSeconds(s), 0);
  return { type, version, mode, focus, steps, estSec, exerciseIds: [...new Set(steps.filter((s) => s.kind === 'work').map((s) => s.exId))] };
}

export { byId };
