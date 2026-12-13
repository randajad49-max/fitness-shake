// Workout player (spec §4.4, §4.5, §9).
import { h, toast, fill } from './dom.js';
import { figureSVG } from './figure.js';
import { byId } from '../data/exercises.js';
import { pickExercise } from '../logic/builder.js';
import { createEngine } from '../player/engine.js';
import { configure, say, buzz, beep, stopVoice } from '../player/voice.js';
import { keepAwake, release } from '../player/wake.js';
import { SESSION_INFO, plural } from './today.js';
import { PLAY, PAUSE } from './art.js';
import { addSession } from '../state.js';
import { todayStr } from '../logic/dates.js';

const RATINGS = [['easy', 'Легко'], ['normal', 'Нормально'], ['hard', 'Тяжело']];
const AUTO_RATE_SEC = 12;

export function render(root, ctx) {
  const { session, restr = {}, routineId } = ctx.params;
  // Phone "Back" can land here again with old data: never restart a workout by accident.
  if (!session || ctx.params.ratio !== undefined || ctx.params.started) { ctx.go('today'); return undefined; }
  ctx.params.started = true;
  const { profile, progress } = ctx.state;
  const fast = new URLSearchParams(location.search).has('fast');
  const steps = session.steps;
  const ratings = {};
  let pendingRate = null; // { exId, left }
  let skipping = false;
  let stopped = false;
  let ended = false;
  const startedAt = Date.now();

  configure({ voice: profile.voice, vibration: profile.vibration });
  keepAwake();

  const view = h('div', { class: 'stack' });
  root.append(view);

  const engine = createEngine(steps, {
    nameOf: (id) => byId(id)?.name || '',
    onSay: (t) => say(t),
    onStep: (s, i) => {
      buzz(s.kind === 'rest' ? [80, 60, 80] : 200);
      if (!profile.voice) beep(s.kind === 'rest' ? 520 : 880);
      const prev = steps[i - 1];
      // Ask "how was it?" only for an exercise she actually did (not skipped).
      if (prev && prev.kind === 'work' && s.exId !== prev.exId && isLastOfExercise(prev) && !skipping) {
        pendingRate = { exId: prev.exId, left: AUTO_RATE_SEC };
      }
      draw();
    },
    onTick: () => drawTick(),
    onDone: (st) => finish(st),
  });

  function isLastOfExercise(s) {
    if (s.sets) return s.set === s.sets;
    if (s.rounds) return s.round === s.rounds;
    return true;
  }

  function finish(st) {
    ended = true;
    clearInterval(timer);
    release();
    const durationSec = Math.round((Date.now() - startedAt) / 1000);
    ctx.go('finish', { session, restr, routineId, ratio: st.completedRatio, ratings, durationSec: fast ? Math.round(st.totalSec * st.completedRatio) : durationSec });
  }

  const timer = setInterval(() => {
    // No answer in time = no rating (an automatic "normal" would wipe her easy/hard count).
    if (pendingRate && !stopped && !engine.state().paused) {
      pendingRate.left -= 1;
      if (pendingRate.left <= 0) { pendingRate = null; draw(); }
    }
    engine.tick(1);
  }, fast ? 100 : 1000);

  function rate(value) {
    if (!pendingRate) return;
    ratings[pendingRate.exId] = value;
    pendingRate = null;
    draw();
  }

  let timerEl = null;
  let barEl = null;

  function extraCues(ex) {
    const out = [];
    if (restr.breathCues) out.push('Выдох на усилии, не задерживай дыхание');
    if (restr.pelvicCues) out.push('На выдохе мягко подтяни мышцы тазового дна');
    if (ex.equip.includes('dumbbells') && profile.equipment.dumbbells.length) {
      out.push(`Гантели: ${profile.equipment.dumbbells.join(' или ')} кг — бери ту, где последние повторы даются с усилием`);
    }
    return out;
  }

  function replaceCurrent() {
    const st = engine.state();
    const cur = byId(st.step.exId);
    const lv = progress.levels?.[cur.pattern] || { step: cur.step, reps: 8 };
    const alt = pickExercise(cur.pattern, { ...lv, step: cur.step }, {
      mode: session.mode, equipment: profile.equipment, restr, exclude: [cur.id], recent: ctx.state.meta.recent || [],
    });
    if (!alt || alt.id === cur.id) { toast('Других вариантов сейчас нет'); return; }
    for (let i = st.idx; i < steps.length; i++) {
      if (steps[i].exId === cur.id) {
        steps[i].exId = alt.id;
        if (alt.mode === 'time' && steps[i].reps) { delete steps[i].reps; steps[i].sec = 40; }
        if (alt.mode === 'reps' && session.type === 'big' && steps[i].sec) { steps[i].reps = lv.reps || 8; delete steps[i].sec; }
      }
      if (steps[i].nextExId === cur.id) steps[i].nextExId = alt.id;
    }
    say(alt.name);
    toast(`Заменили на «${alt.name}»`);
    draw();
  }

  function stopScreen() {
    stopped = true;
    engine.pause();
    stopVoice();
    fill(view, 
      h('div', { class: 'card card-pink stack', style: { padding: '24px' } },
        h('h2', {}, 'Остановись и отдохни'),
        h('p', {}, 'Сядь или ляг, дыши спокойно.'),
        h('p', { style: { fontWeight: 700 } }, 'Звони 103 или 112, если боль в груди, сильное головокружение, одышка, которая не проходит в покое, или острая боль.'),
        h('p', { class: 'small' }, 'Если такое повторяется, обязательно покажись врачу, прежде чем продолжать тренировки.'),
      ),
      h('button', { class: 'btn btn-primary btn-block btn-lg', type: 'button', onclick: () => engine.finish() }, 'Завершить тренировку'),
      h('button', { class: 'btn btn-ghost btn-block', type: 'button', onclick: () => { stopped = false; engine.resume(); draw(); } }, 'Мне лучше, продолжить'),
    );
  }

  function rateCard() {
    if (!pendingRate) return null;
    const ex = byId(pendingRate.exId);
    return h('div', { class: 'card card-line stack', style: { gap: '8px' } },
      h('p', { style: { fontWeight: 700 } }, `Как прошло «${ex.name}»?`),
      h('div', { class: 'choices equal' }, RATINGS.map(([v, label]) => h('button', {
        class: 'choice', type: 'button', onclick: () => rate(v),
      }, label))),
    );
  }

  function drawTick() {
    const st = engine.state();
    if (timerEl && st.step?.sec) {
      timerEl.querySelectorAll('.n').forEach((el) => { el.textContent = formatTime(st.remaining); });
      timerEl.querySelectorAll('.u').forEach((el) => { el.textContent = timeUnit(st.remaining); });
      timerEl.querySelector('.liquid').style.height = levelOf(st.remaining, st.step.sec);
    }
    if (barEl) barEl.style.width = `${Math.round(st.completedRatio * 100)}%`;
  }

  function draw() {
    if (stopped) return;
    const st = engine.state();
    const s = st.step;
    if (!s) return;
    const isRest = s.kind === 'rest';
    const ex = byId(isRest ? s.nextExId : s.exId);
    const workCount = steps.filter((x) => x.kind === 'work').length;
    const workDone = steps.slice(0, st.idx).filter((x) => x.kind === 'work').length;

    const title = isRest ? 'Отдых' : ex.name;
    let meta = '';
    if (s.kind === 'warmup') meta = 'Разминка';
    else if (s.kind === 'cooldown') meta = 'Заминка';
    else if (!isRest && s.sets) meta = `Подход ${s.set} из ${s.sets}${s.reps ? ` · ${s.reps} повторов` : ''}`;
    else if (!isRest && s.rounds > 1) meta = `Круг ${s.round} из ${s.rounds}`;
    if (!isRest && ex.cues.some((c) => c.includes('каждую'))) meta += meta ? ' · на каждую сторону' : 'На каждую сторону';

    // What comes next: a rest or another exercise (a rest already names its next exercise).
    const next = steps[st.idx + 1];
    let nextText = '';
    if (isRest) nextText = ex ? `Дальше: ${ex.name}` : '';
    else if (next?.kind === 'rest') nextText = `Дальше: отдых ${next.sec} ${plural(next.sec, 'секунда', 'секунды', 'секунд')}`;
    else if (next?.exId && next.exId !== s.exId) nextText = `Дальше: ${byId(next.exId)?.name || ''}`;

    timerEl = s.sec ? glassTimer(st.remaining, s.sec) : null;
    barEl = h('span', { style: { width: `${Math.round(st.completedRatio * 100)}%` } });

    fill(view, 
      h('div', { class: 'row-between' },
        h('p', { style: { fontWeight: 900, fontSize: '17px' } }, `${SESSION_INFO[session.type].title}, ${Math.min(workDone + (s.kind === 'work' ? 1 : 0), workCount)} из ${workCount}`),
        h('button', {
          class: 'btn btn-ghost', type: 'button', style: { minHeight: '40px', padding: '8px 16px' },
          onclick: () => {
            const left = engine.state().completedRatio < 0.8;
            if (!left || window.confirm('Завершить? Чтобы день засчитался, нужно пройти почти всю тренировку. Осталось совсем немного!')) engine.finish();
          },
        }, 'Завершить'),
      ),
      h('div', { class: 'progress-bar' }, barEl),
      rateCard(),
      h('div', { class: `player-figure${isRest ? ' rest' : ''}`, html: ex ? figureSVG(ex, { animate: !isRest }) : '' }),
      h('div', { class: 'player-head' },
        h('div', { class: 'stack grow', style: { gap: '4px' } },
          h('h2', {}, title),
          meta ? h('p', { class: 'muted' }, meta) : null,
          nextText ? h('p', { class: 'muted' }, nextText) : null,
        ),
        timerEl,
      ),
      !s.sec ? h('button', { class: 'btn btn-primary btn-block btn-lg', type: 'button', onclick: () => engine.done() }, 'Готово') : null,
      !isRest && ex ? h('ul', { class: 'cues' }, [...ex.cues, ...extraCues(ex)].map((c) => h('li', {}, c))) : null,
      h('div', { class: 'player-controls' },
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { const p = engine.state().paused; if (p) engine.resume(); else engine.pause(); draw(); } },
          h('span', { html: st.paused ? PLAY : PAUSE, style: { display: 'contents' } }), st.paused ? 'Дальше' : 'Пауза'),
        h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => { skipping = true; engine.skip(); skipping = false; } }, 'Пропустить'),
        h('button', { class: 'btn btn-ghost', type: 'button', disabled: s.kind !== 'work', onclick: replaceCurrent }, 'Заменить'),
      ),
      h('button', { class: 'btn-text danger', type: 'button', onclick: stopScreen }, 'Мне нехорошо'),
    );
  }

  engine.start();

  return () => {
    clearInterval(timer);
    if (!ended) stopVoice(); // after a finished workout let «Готово!» play to the end
    release();
    // Left the workout without finishing (e.g. phone "Back"): keep what she did.
    const st = engine.state();
    if (!ended && st.completedRatio > 0) {
      addSession({
        date: todayStr(), type: session.type, version: session.version, mode: session.mode,
        completedRatio: Math.round(st.completedRatio * 100) / 100, durationSec: Math.round((Date.now() - startedAt) / 1000),
      }).then(() => toast('Тренировка прервана. То, что успела, сохранено'), () => toast('Не получилось сохранить тренировку'));
    }
  };
}

/** A glass that empties as the seconds run out; the white copy of the number shows over the juice. */
function glassTimer(remaining, total) {
  const face = (hidden) => h('span', { class: 'face', 'aria-hidden': hidden ? 'true' : null },
    h('span', { class: 'n' }, formatTime(remaining)),
    h('span', { class: 'u' }, timeUnit(remaining)));
  return h('div', { class: 'glass-timer', role: 'timer' },
    face(false),
    h('span', { class: 'liquid', style: { height: levelOf(remaining, total) } }, face(true)));
}

const levelOf = (remaining, total) => `${Math.max(0, Math.min(100, (remaining / total) * 100))}%`;

function timeUnit(sec) {
  if (sec >= 60) return '';
  const n = Math.max(0, Math.ceil(sec));
  return plural(n, 'секунда', 'секунды', 'секунд');
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.max(0, Math.ceil(sec % 60));
  return m ? `${m}:${String(s).padStart(2, '0')}` : String(s);
}
