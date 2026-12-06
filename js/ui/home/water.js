// Water tracker: glasses of 250 ml towards the daily goal.
import { h, toast } from '../dom.js';
import { addWater } from '../../logic/days.js';
import { GLASS_ML } from '../../data/routine.js';
import { todayStr } from '../../logic/dates.js';
import { updateDay } from './save.js';

const GLASS_SVG = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M4 3h16l-2.2 22H6.2z"/></svg>';

export const litres = (glasses) => ((glasses * GLASS_ML) / 1000).toLocaleString('ru-RU');

export function waterCard(ctx, day, goal) {
  const n = day.water;
  const change = async (delta) => {
    let reached = false;
    const err = await updateDay(ctx, todayStr(), (d) => {
      reached = delta > 0 && d.water + 1 === goal;
      return addWater(d, delta);
    });
    if (!err && reached) toast('Норма воды на сегодня — есть! 💧');
  };

  return h('div', { class: 'card card-line stack' },
    h('div', { class: 'row-between' },
      h('h3', {}, '💧 Вода'),
      n > goal ? h('span', { class: 'chip' }, `+${n - goal} сверх цели`) : null),
    h('p', {}, h('span', { class: 'num' }, `${n} из ${goal}`), ` · ${litres(n)} л`),
    h('div', { class: 'glasses', 'aria-hidden': 'true' },
      Array.from({ length: Math.max(goal, n) }, (_, i) => h('span', { class: `glass${i < n ? ' on' : ''}`, html: GLASS_SVG }))),
    h('div', { class: 'row' },
      h('button', { class: 'btn btn-ghost btn-round', type: 'button', 'aria-label': 'Убрать стакан', disabled: n === 0, onclick: () => change(-1) }, '−'),
      h('button', { class: 'btn btn-yellow grow', type: 'button', onclick: () => change(1) }, '+ стакан')),
  );
}
