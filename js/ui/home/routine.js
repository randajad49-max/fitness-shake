// Routine for the day: morning, day and evening blocks with ticks, sorted by time.
// The routine itself is written on the «Мой режим» screen.
import { h } from '../dom.js';
import { PARTS } from '../../data/routine.js';
import { sortByTime } from '../../logic/routine.js';
import { toggleDone, partOfDay, routineProgress } from '../../logic/days.js';
import { todayStr } from '../../logic/dates.js';
import { state } from '../../state.js';
import { updateDay } from './save.js';
import { feelCard } from './feel.js';
import { CHECK, PLAY, PENCIL } from '../art.js';

export function routineBlocks(ctx, day, now = new Date()) {
  const current = partOfDay(now);
  const empty = !state.profile.routine.length;
  return h('section', { class: 'stack' },
    h('div', { class: 'row-between' },
      h('h2', {}, 'Режим дня'),
      empty ? null : h('button', { class: 'btn-text', type: 'button', onclick: () => ctx.go('routine') }, h('span', { html: PENCIL, style: { display: 'contents' } }), 'Мой режим')),
    empty
      ? h('div', { class: 'card stack' },
        h('p', { class: 'muted' }, 'Распиши свой день по времени: утро, день и вечер. Здесь ты будешь отмечать, что уже сделала.'),
        h('button', { class: 'btn btn-primary btn-block', type: 'button', onclick: () => ctx.go('routine') }, 'Расписать режим'))
      : PARTS.map((part) => partBlock(ctx, part, day, part.id === current)),
    empty ? feelCard(ctx, day) : null);
}

function partBlock(ctx, part, day, isCurrent) {
  const items = sortByTime(state.profile.routine.filter((x) => x.part === part.id));
  const rp = routineProgress(day, items);

  return h('section', { class: `card part stack${isCurrent ? ' current' : ''}`, 'data-part': part.id, 'aria-label': part.title },
    h('div', { class: 'row part-title' },
      h('h3', {}, part.title),
      isCurrent ? h('span', { class: 'chip chip-yellow' }, 'сейчас') : null,
      rp.total ? h('span', { class: 'chip' }, `${rp.done} из ${rp.total}`) : null),
    items.length
      ? h('div', {}, items.map((item) => checkRow(ctx, item, day)))
      : h('p', { class: 'muted' }, 'Пока пусто'),
    part.id === 'evening' ? feelCard(ctx, day) : null,
  );
}

function checkRow(ctx, item, day) {
  const done = day.done.includes(item.id);
  return h('div', { class: 'check-row' },
    h('button', {
      class: 'check', type: 'button', role: 'checkbox', 'aria-checked': String(done),
      onclick: () => updateDay(ctx, todayStr(), (d) => toggleDone(d, item.id)),
    },
    h('span', { class: 'box', 'aria-hidden': 'true', html: done ? CHECK : '' }),
    item.time ? h('span', { class: 'time' }, item.time) : null,
    item.workout
      ? h('span', { class: 'label-wrap' }, h('span', { class: 'label' }, item.label), h('span', { class: 'sub' }, 'Глоток, 5 мин'))
      : h('span', { class: 'label' }, item.label)),
    item.workout ? h('button', {
      class: 'play-btn', type: 'button', 'aria-label': `Начать Глоток: ${item.label}`, html: PLAY,
      onclick: () => ctx.go('precheck', { type: 'sip', routineId: item.id }),
    }) : null);
}
