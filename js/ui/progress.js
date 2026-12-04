// Progress: streak, calendar, strength in numbers, totals (spec §4.7).
import { h, add } from './dom.js';
import { todayStr, addDays, weekday } from '../logic/dates.js';
import { computeStreak, countedDays } from '../logic/streak.js';
import { MAIN_PATTERNS, ladder } from '../data/exercises.js';
import { daysWord } from './today.js';

const PATTERN_NAMES = {
  squat: 'Приседания', hinge: 'Мост и наклон', lunge: 'Выпады', push: 'Жим от себя',
  pull: 'Тяга к себе', press: 'Жим вверх', core: 'Кор', balance: 'Баланс',
};

export function strengthRows(progress, today) {
  const monthAgo = addDays(today, -30);
  return MAIN_PATTERNS.map((pattern) => {
    const lv = progress.levels?.[pattern];
    if (!lv) return null;
    const entries = (progress.history || []).filter((e) => e.pattern === pattern).sort((a, b) => (a.date < b.date ? -1 : 1));
    const past = [...entries].reverse().find((e) => e.date <= monthAgo) || entries[0] || null;
    const lad = ladder(pattern);
    const label = (step, reps) => `${lad[Math.min(step, lad.length - 1)].name.toLowerCase()} × ${reps}`;
    return { pattern, name: PATTERN_NAMES[pattern], now: label(lv.step, lv.reps), then: past ? label(past.step, past.reps) : null, since: past?.date };
  }).filter(Boolean);
}

export function render(root, ctx) {
  const { sessions, progress } = ctx.state;
  const today = todayStr();
  const streak = computeStreak(sessions, today);
  const counted = countedDays(sessions);
  const bigDays = new Set(sessions.filter((s) => s.type === 'big' && s.completedRatio >= 0.8).map((s) => s.date));
  const minutes = Math.round(sessions.reduce((sum, s) => sum + (s.durationSec || 0), 0) / 60);

  const first = `${today.slice(0, 8)}01`;
  const offset = (weekday(first) + 6) % 7; // Monday first
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(h('span'));
  for (let d = first; d.slice(0, 7) === today.slice(0, 7); d = addDays(d, 1)) {
    const cls = ['day', bigDays.has(d) ? 'big' : counted.has(d) ? 'on' : '', d === today ? 'today' : ''].filter(Boolean).join(' ');
    cells.push(h('span', { class: cls }, String(Number(d.slice(8)))));
  }
  const monthName = new Date().toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
  const rows = strengthRows(progress, today);

  const metric = (label, value) => h('div', { class: 'card stack', style: { gap: '4px' } },
    h('p', { class: 'small muted' }, label), h('p', { class: 'num', style: { fontSize: '28px' } }, value));

  add(root, 
    h('h1', {}, 'Прогресс'),
    h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' } },
      metric('Серия сейчас', `${streak.current} ${daysWord(streak.current)}`),
      metric('Рекорд', `${streak.best} ${daysWord(streak.best)}`),
      metric('Тренировок', String(sessions.filter((s) => s.completedRatio >= 0.8).length)),
      metric('Минут всего', String(minutes)),
    ),
    h('div', { class: 'card card-line stack' },
      h('h3', {}, monthName.charAt(0).toUpperCase() + monthName.slice(1)),
      h('div', { class: 'cal' }, ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => h('span', { class: 'wd' }, d)), cells),
      h('div', { class: 'row small muted', style: { gap: '16px' } },
        h('span', { class: 'row', style: { gap: '4px' } }, h('span', { class: 'dot on', style: { width: '12px', height: '12px' } }), 'день засчитан'),
        h('span', { class: 'row', style: { gap: '4px' } }, h('span', { class: 'dot', style: { width: '12px', height: '12px', background: 'var(--yellow)' } }), 'Большой шейк')),
    ),
    h('div', { class: 'stack' },
      h('h2', {}, 'Рост силы'),
      rows.length
        ? rows.map((r) => h('div', { class: 'card stack', style: { gap: '4px' } },
          h('h3', {}, r.name),
          h('p', {}, `Сейчас: ${r.now}`),
          r.then && r.then !== r.now ? h('p', { class: 'small muted' }, `Было ${r.since.split('-').reverse().slice(0, 2).join('.')}: ${r.then}`) : null))
        : h('p', { class: 'muted' }, 'Цифры появятся после первых тренировок.'),
    ),
  );
}
