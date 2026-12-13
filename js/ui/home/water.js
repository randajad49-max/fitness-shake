// Water tracker: glasses of 250 ml towards the daily goal.
import { h, toast } from '../dom.js';
import { addWater } from '../../logic/days.js';
import { GLASS_ML } from '../../data/routine.js';
import { todayStr } from '../../logic/dates.js';
import { updateDay } from './save.js';
import { WATER_GLASS } from '../art.js';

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

  return h('div', { class: 'card card-line stack', style: { gap: '16px' } },
    h('div', { class: 'row-between' },
      h('h3', {}, 'Вода'),
      h('p', { class: 'water-count' }, h('span', { class: 'num' }, String(n)), ` из ${goal}`)),
    h('div', { class: 'glasses', 'aria-hidden': 'true' },
      Array.from({ length: Math.max(goal, n) }, (_, i) => h('span', { class: `glass${i < n ? ' on' : ''}`, html: WATER_GLASS }))),
    h('div', { class: 'row-between' },
      h('p', { class: 'muted strong' }, `${litres(n)} л из ${litres(goal)} л`),
      n > goal ? h('span', { class: 'chip' }, `+${n - goal} сверх цели`) : null),
    h('div', { class: 'row', style: { gap: '12px' } },
      h('button', { class: 'btn btn-ghost btn-round', type: 'button', 'aria-label': 'Убрать стакан', disabled: n === 0, onclick: () => change(-1) }, '−'),
      h('button', { class: 'btn btn-primary grow', type: 'button', onclick: () => change(1) }, '+ стакан')),
  );
}
