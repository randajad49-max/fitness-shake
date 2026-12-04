// Workout clock: walks through steps, counts time, announces what's next.
// Pure logic (no DOM): the UI calls tick(1) every second.
import { stepSeconds } from '../logic/builder.js';

export { stepSeconds };

export function createEngine(steps, { nameOf = (id) => id, onStep = () => {}, onTick = () => {}, onDone = () => {}, onSay = () => {} } = {}) {
  const totalSec = steps.reduce((sum, s) => sum + stepSeconds(s), 0) || 1;
  const lastWorkIdx = steps.map((s) => s.kind).lastIndexOf('work');
  let idx = -1;
  let remaining = 0;
  let paused = false;
  let finished = false;
  let credit = 0;
  let elapsed = 0;
  let saidTen = false;

  const step = () => steps[idx];
  const partial = () => {
    const s = step();
    return s && s.sec ? s.sec - remaining : 0;
  };
  const state = () => ({
    idx, step: step(), remaining, paused, elapsed, totalSec, finished,
    completedRatio: Math.min(1, (credit + partial()) / totalSec),
  });

  function announce(i) {
    const s = steps[i];
    const name = nameOf(s.exId);
    if (s.kind === 'work') onSay(i === lastWorkIdx && i > steps.findIndex((x) => x.kind === 'work') ? `Последнее упражнение. ${name}` : name);
    else if (s.kind === 'rest') onSay(s.nextExId ? `Отдых. Дальше: ${nameOf(s.nextExId)}` : 'Отдых');
    else if (s.kind === 'warmup' && (i === 0 || steps[i - 1].kind !== 'warmup')) onSay(`Разминка. ${name}`);
    else if (s.kind === 'cooldown' && steps[i - 1]?.kind !== 'cooldown') onSay(`Заминка. ${name}`);
    else onSay(name);
  }

  function enter(i) {
    if (i >= steps.length) return end();
    idx = i;
    remaining = steps[i].sec || 0;
    saidTen = false;
    announce(i);
    onStep(steps[i], i);
  }

  function end() {
    if (finished) return;
    finished = true;
    onSay('Готово!');
    onDone(state());
  }

  function advance(withCredit) {
    if (finished) return;
    if (withCredit) credit += stepSeconds(step());
    remaining = 0;
    enter(idx + 1);
  }

  return {
    start: () => enter(0),
    tick(sec = 1) {
      if (paused || finished || idx < 0) return;
      elapsed += sec;
      const s = step();
      if (s.sec) {
        const before = remaining;
        remaining = Math.max(0, remaining - sec);
        if (s.kind === 'work' && s.sec > 15 && before > 10 && remaining <= 10 && remaining > 0 && !saidTen) {
          saidTen = true;
          onSay('Ещё 10 секунд');
        }
        if (remaining <= 0) { advance(true); return; }
      }
      onTick(state());
    },
    done: () => advance(true),
    skip: () => advance(false),
    pause: () => { paused = true; },
    resume: () => { paused = false; },
    finish: () => end(),
    state,
  };
}
