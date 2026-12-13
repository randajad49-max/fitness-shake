// Last 7 days: a cup per day, filled by how much was done (activity, water goal, whole routine),
// and details on tap.
import { h } from '../dom.js';
import { weekday } from '../../logic/dates.js';
import { state } from '../../state.js';

const WD = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MARKS = [['moved', 'занятие'], ['water', 'вода'], ['routine', 'режим']];
let selected = null;

export function resetWeek() {
  selected = null;
}

/**
 * marks = weekMarks(...) (7 days, today last); streakText = { title, note };
 * details(date) -> HTMLElement for the chosen day.
 */
export function weekCard(ctx, marks, streakText, details) {
  const today = marks[marks.length - 1].date;
  const current = marks.some((m) => m.date === selected) ? selected : today;
  // Without a routine its mark can never be set, so a day is full with the other two.
  const keys = state.profile.routine.length ? MARKS : MARKS.filter(([key]) => key !== 'routine');
  const describe = (m) => {
    const on = keys.filter(([key]) => m[key]).map(([, label]) => label);
    return `${WD[weekday(m.date)]} ${Number(m.date.slice(8))}: ${on.length ? on.join(', ') : 'без отметок'}`;
  };
  const level = (m) => Math.round((keys.filter(([key]) => m[key]).length / keys.length) * 100);

  return h('section', { class: 'card stack', style: { gap: '16px' } },
    h('h2', { style: { fontSize: '22px' } }, streakText.title),
    h('div', { class: 'week' }, marks.map((m) => h('button', {
      type: 'button',
      class: `week-day${m.date === today ? ' today' : ''}`,
      'aria-pressed': String(m.date === current),
      'aria-label': describe(m),
      onclick: () => { selected = m.date; ctx.refresh(); },
    },
    h('span', { class: 'cup', 'aria-hidden': 'true' }, h('span', { style: { height: `${level(m)}%` } })),
    h('span', { class: 'wd' }, WD[weekday(m.date)]),
    h('span', { class: 'wd-num' }, String(Number(m.date.slice(8))))))),
    details(current),
    h('p', { class: 'muted', style: { fontWeight: 600 } }, `Чем полнее кружок, тем больше сделано за день. ${streakText.note}`),
  );
}
