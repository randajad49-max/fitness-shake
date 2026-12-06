// Last 7 days: three marks per day (activity, water goal, whole routine) and details on tap.
import { h } from '../dom.js';
import { weekday } from '../../logic/dates.js';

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
export function weekCard(ctx, marks, last7, streakText, details) {
  const today = marks[marks.length - 1].date;
  const current = marks.some((m) => m.date === selected) ? selected : today;
  const describe = (m) => {
    const on = MARKS.filter(([key]) => m[key]).map(([, label]) => label);
    return `${WD[weekday(m.date)]} ${Number(m.date.slice(8))}: ${on.length ? on.join(', ') : 'без отметок'}`;
  };

  return h('section', { class: 'card card-line stack' },
    h('div', { class: 'row-between' },
      h('h3', {}, 'Неделя'),
      h('span', { class: 'chip' }, `${last7} из 7`)),
    h('div', { class: 'week' }, marks.map((m) => h('button', {
      type: 'button',
      class: `week-day${m.date === today ? ' today' : ''}`,
      'aria-pressed': String(m.date === current),
      'aria-label': describe(m),
      onclick: () => { selected = m.date; ctx.refresh(); },
    },
    h('span', { class: 'wd' }, WD[weekday(m.date)]),
    h('span', { class: 'wd-num' }, String(Number(m.date.slice(8)))),
    h('span', { class: 'marks', 'aria-hidden': 'true' }, MARKS.map(([key]) => h('span', { class: `mark${m[key] ? ` ${key}` : ''}` })))))),
    h('div', { class: 'row small muted', style: { gap: '12px', flexWrap: 'wrap' } },
      MARKS.map(([key, label]) => h('span', { class: 'row', style: { gap: '4px' } }, h('span', { class: `mark ${key}` }), label))),
    details(current),
    h('div', { class: 'stack', style: { gap: '4px' } },
      h('p', { style: { fontWeight: 700 } }, streakText.title),
      h('p', { class: 'small muted' }, streakText.note)),
  );
}
