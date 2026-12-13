// After the workout: save, apply ratings, celebrate (spec §4.6, §6.1, §6.3).
import { h, fill, add } from './dom.js';
import { byId, ladder, MAIN_PATTERNS } from '../data/exercises.js';
import { applyRating, initialLevel, MIN_REPS } from '../logic/progression.js';
import { pickExercise, allowed } from '../logic/builder.js';
import { restrictions } from '../logic/health.js';
import { computeStreak, crossedMilestone, COUNT_RATIO } from '../logic/streak.js';
import { todayStr } from '../logic/dates.js';
import { getDay, putDay, markWorkoutDone } from '../logic/days.js';
import { addSession, saveProgress, saveMeta, saveDays } from '../state.js';
import { PHRASES } from '../data/phrases.js';
import { daysWord, plural } from './today.js';
import { shakeArt, halfGlassArt, CHECK } from './art.js';

const MILESTONE_TEXT = {
  7: 'Неделя подряд! Первая настоящая серия.',
  21: '21 день — привычка уже пускает корни.',
  30: 'Месяц подряд! Это серьёзно.',
  66: '66 дней — в среднем именно столько нужно, чтобы привычка стала автоматической.',
  100: '100 дней. Это уже образ жизни.',
};

/**
 * Applies ratings to levels. A rating counts only for the exercise the app would serve
 * for her level at home (her equipment, today's restrictions), and never on a light day.
 * ctx = { version, equipment, restr }.
 */
export function applyRatings(progress, ratings, date, ctx = {}) {
  const levels = { ...(progress.levels || {}) };
  const history = [...(progress.history || [])];
  const events = [];
  if (ctx.version === 'light') return { progress: { levels, history }, events };
  // Levels describe her home training: travel-only substitutes don't move them.
  const homeCtx = { mode: 'home', equipment: ctx.equipment || {}, restr: ctx.restr || {} };
  for (const [exId, rating] of Object.entries(ratings)) {
    const ex = byId(exId);
    if (!ex || ![...MAIN_PATTERNS, 'jump'].includes(ex.pattern)) continue;
    const lv = levels[ex.pattern] || initialLevel();
    if (pickExercise(ex.pattern, lv, homeCtx)?.id !== ex.id) continue;
    const r = applyRating(lv, rating, ex, ladder(ex.pattern).length);
    levels[ex.pattern] = r.level;
    if (r.event === 'suggestUp') {
      const next = ladder(ex.pattern).find((e) => e.step > ex.step && allowed(e, homeCtx));
      if (next) events.push({ event: r.event, pattern: ex.pattern, exId, level: r.level, nextExId: next.id });
    } else if (r.event) events.push({ event: r.event, pattern: ex.pattern, exId, level: r.level });
    if (MAIN_PATTERNS.includes(ex.pattern)) history.push({ date, pattern: ex.pattern, step: r.level.step, reps: r.level.reps });
  }
  return { progress: { levels, history }, events };
}

export function render(root, ctx) {
  const p = ctx.params;
  if (!p.session) { ctx.go('today'); return; }
  const today = todayStr();
  const counted = p.ratio >= COUNT_RATIO;

  if (p.saveError) {
    add(root,
      h('div', { class: 'card card-pink stack' },
        h('h2', {}, 'Не получилось сохранить'),
        h('p', {}, 'Тренировка сделана, но телефон не дал записать данные. Проверь, что в памяти есть свободное место, и попробуй ещё раз.')),
      h('button', { class: 'btn btn-primary btn-block btn-lg', type: 'button', onclick: () => { p.saveError = false; p.saved = false; ctx.refresh(); } }, 'Попробовать ещё раз'),
      h('button', { class: 'btn btn-ghost btn-block', type: 'button', onclick: () => ctx.go('today') }, 'На главную'));
    return;
  }

  if (!p.saved) {
    p.saved = true;
    if (p.before === undefined) p.before = computeStreak(ctx.state.sessions, today, ctx.state.days).current;
    const rateCtx = { version: p.session.version, mode: p.session.mode, equipment: ctx.state.profile.equipment, restr: p.restr || restrictions(ctx.state.profile.health) };
    const applied = counted ? applyRatings(ctx.state.progress, p.ratings || {}, today, rateCtx) : { progress: ctx.state.progress, events: [] };
    if (!p.doneProgress) p.events = applied.events;
    p.pending = (async () => {
      try {
        // Each step is remembered, so "Попробовать ещё раз" never saves the session twice.
        if (!p.doneSession) {
          await addSession({
            date: today, type: p.session.type, version: p.session.version, mode: p.session.mode,
            completedRatio: Math.round(p.ratio * 100) / 100, durationSec: p.durationSec,
          });
          p.doneSession = true;
        }
        if (counted && !p.doneProgress) { await saveProgress(applied.progress); p.doneProgress = true; }
        if (!p.doneMeta) {
          await saveMeta({ ...ctx.state.meta, focusIdx: (ctx.state.meta.focusIdx || 0) + 1, recent: p.session.exerciseIds });
          p.doneMeta = true;
        }
        // A counted workout ticks its Глоток item in the routine (or the first one still open).
        if (counted && !p.doneRoutine) {
          const day = markWorkoutDone(getDay(ctx.state.days, today), ctx.state.profile.routine, p.routineId);
          await saveDays(putDay(ctx.state.days, today, day));
          p.doneRoutine = true;
        }
        const after = computeStreak(ctx.state.sessions, today, ctx.state.days).current;
        p.streak = after;
        p.milestone = counted ? crossedMilestone(p.before, after) : null;
      } catch (err) {
        console.error(err);
        p.saveError = true;
      }
      ctx.refresh();
    })();
    add(root, h('p', { class: 'muted' }, 'Сохраняю…'));
    return;
  }
  if (p.streak === undefined) { add(root, h('p', { class: 'muted' }, 'Сохраняю…')); return; }

  const minutes = Math.max(1, Math.round(p.durationSec / 60));
  const care = PHRASES.filter((x) => x.kind === 'care');
  const phrase = care[Math.floor(Math.random() * care.length)];

  if (!counted) {
    add(root, 
      h('div', { class: 'celebrate' },
        h('span', { html: halfGlassArt(), style: { display: 'contents' } }),
        h('h1', { class: 'mid' }, 'Это тоже польза'),
        h('p', { class: 'muted strong' }, `Ты позанималась ${minutes} мин. Чтобы день засчитался, хватит одного Глотка до конца.`)),
      h('button', { class: 'btn btn-primary btn-block btn-lg', type: 'button', onclick: () => ctx.go('precheck', { type: 'sip' }) }, 'Сделать Глоток'),
      h('button', { class: 'btn btn-ghost btn-block', type: 'button', onclick: () => ctx.go('today') }, 'На главную'),
    );
    return;
  }

  const eventCards = (p.events || []).map((e) => {
    const name = byId(e.exId).name;
    if (e.event === 'reps') return h('div', { class: 'card card-mint' }, `«${name}» идёт легко — добавим повторов: теперь ${e.level.reps}.`);
    if (e.event === 'down') return h('div', { class: 'card' }, `«${name}» сделаем чуть проще. Это нормально: сила растёт волнами.`);
    if (e.event === 'suggestUp') {
      const nextEx = byId(e.nextExId);
      const card = h('div', { class: 'card card-yellow stack' },
        h('p', {}, `«${name}» стало лёгким. В следующий раз попробуем «${nextEx.name}»?`),
        h('div', { class: 'row' },
          h('button', {
            class: 'btn btn-primary grow', type: 'button',
            onclick: async () => {
              const levels = { ...ctx.state.progress.levels, [e.pattern]: { step: nextEx.step, reps: MIN_REPS, easy: 0, hard: 0 } };
              await saveProgress({ ...ctx.state.progress, levels });
              fill(card, h('p', {}, `Договорились! В следующий раз — «${nextEx.name}».`));
            },
          }, 'Да'),
          h('button', { class: 'btn btn-ghost grow', type: 'button', style: { background: '#fff' }, onclick: () => fill(card, h('p', {}, 'Хорошо, остаёмся на этой ступеньке.')) }, 'Пока нет')));
      return card;
    }
    return null;
  });

  add(root, 
    h('div', { class: 'celebrate' },
      h('span', { html: shakeArt(), style: { display: 'contents' } }),
      h('h1', {}, 'Готово!'),
      h('p', { class: 'counted-pill' }, h('span', { class: 'tick', html: CHECK }), 'День засчитан')),
    h('div', { class: 'stats' },
      h('div', { class: 'stat' }, h('span', { class: 'n' }, String(p.streak)), h('span', { class: 'u' }, `${daysWord(p.streak)} подряд`)),
      h('div', { class: 'stat' }, h('span', { class: 'n' }, String(minutes)), h('span', { class: 'u' }, plural(minutes, 'минута', 'минуты', 'минут')))),
    p.milestone ? h('div', { class: 'card card-yellow stack' }, h('h3', {}, `${p.milestone} ${daysWord(p.milestone)}!`), h('p', {}, MILESTONE_TEXT[p.milestone])) : null,
    ...eventCards,
    h('p', { class: 'quote-bubble' }, phrase.text),
    h('button', { class: 'btn btn-primary btn-block btn-lg', type: 'button', onclick: () => ctx.go('today') }, 'На главную'),
  );
}
