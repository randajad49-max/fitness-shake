// Progress: streak, calendar, strength in numbers, totals (spec §4.7).
import { h, add, choices, toast, withLoading } from './dom.js';
import { todayStr, addDays, weekday } from '../logic/dates.js';
import { BODY_FIELDS, parseBodyForm, upsertBody, bodySeries, bodyChange } from '../logic/body.js';
import { saveBody } from '../state.js';
import { lineChart } from './chart.js';
import { SAVE_ERROR } from './home/save.js';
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

let bodyKey = null;
const fmt = (n) => n.toLocaleString('ru-RU');

function bodySection(ctx, today) {
  const list = ctx.state.body;
  const todays = list.find((e) => e.date === today) || {};
  const inputs = {};
  const error = h('p', { class: 'small error-text', role: 'alert' });
  const fields = BODY_FIELDS.map(({ key, label, unit }) => {
    inputs[key] = h('input', {
      id: `body-${key}`, type: 'text', inputmode: 'decimal', autocomplete: 'off',
      value: typeof todays[key] === 'number' ? fmt(todays[key]) : '',
    });
    inputs[key].addEventListener('input', () => { error.textContent = ''; });
    return h('div', { class: 'field' }, h('label', { for: `body-${key}` }, `${label}, ${unit}`), inputs[key]);
  });

  const save = async (btn) => {
    const r = parseBodyForm(Object.fromEntries(Object.entries(inputs).map(([k, el]) => [k, el.value])));
    if (!r.ok) { error.textContent = r.error; return; }
    try {
      await withLoading(btn, () => saveBody(upsertBody(list, today, r.entry)));
    } catch (err) {
      console.error(err);
      toast(SAVE_ERROR);
      return;
    }
    toast('Замеры сохранены');
    ctx.refresh();
  };

  const withData = BODY_FIELDS.filter((f) => bodySeries(list, f.key).length > 0);
  if (!withData.some((f) => f.key === bodyKey)) bodyKey = withData[0]?.key || null;
  const field = BODY_FIELDS.find((f) => f.key === bodyKey);
  const series = field ? bodySeries(list, field.key) : [];
  const change = bodyChange(series);
  const changeText = () => {
    if (!change) return 'Добавь ещё одну запись, чтобы увидеть изменения';
    const since = `${change.since.slice(8)}.${change.since.slice(5, 7)}`;
    if (change.delta === 0) return `Без изменений с ${since}`;
    return `${change.delta > 0 ? '+' : '−'}${fmt(Math.abs(change.delta))} ${field.unit} с ${since}`;
  };

  return h('section', { class: 'card card-line stack' },
    h('h2', {}, 'Тело'),
    h('p', { class: 'small muted' }, 'Запись на сегодня. Любое поле можно оставить пустым.'),
    h('div', { class: 'body-grid' }, fields),
    error,
    h('button', { class: 'btn btn-primary btn-block', type: 'button', onclick: (e) => save(e.currentTarget) }, 'Сохранить замеры'),
    field ? h('div', { class: 'stack' },
      withData.length > 1
        ? choices(withData.map((f) => ({ value: f.key, label: f.label })), bodyKey, (v) => { bodyKey = v; ctx.refresh(); })
        : h('h3', {}, field.label),
      lineChart(series, { unit: field.unit, label: field.label }),
      h('p', { style: { fontWeight: 700 } }, changeText()),
      h('div', { class: 'stack', style: { gap: '4px' } },
        h('p', { class: 'small muted', style: { fontWeight: 600 } }, 'Последние записи'),
        [...series].reverse().slice(0, 5).map((p) => h('div', { class: 'list-row small' },
          h('span', {}, `${p.date.slice(8)}.${p.date.slice(5, 7)}`), h('span', {}, `${fmt(p.value)} ${field.unit}`))))) : null,
  );
}

export function render(root, ctx) {
  const { sessions, progress, days } = ctx.state;
  const today = todayStr();
  const streak = computeStreak(sessions, today, days);
  const counted = countedDays(sessions, days);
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
        h('span', { class: 'row', style: { gap: '4px' } }, h('span', { class: 'dot', style: { width: '12px', height: '12px', background: 'var(--berry-deep)' } }), 'Большой шейк')),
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
    bodySection(ctx, today),
  );
}
