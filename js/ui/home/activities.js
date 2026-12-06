// Activities today: workouts from the app count by themselves, others she marks by hand.
import { h, choices, toast, withLoading } from '../dom.js';
import { addActivity, removeActivity } from '../../logic/days.js';
import { todayStr } from '../../logic/dates.js';
import { ACTIVITY_KINDS, ACTIVITY_MINUTES } from '../../data/routine.js';
import { updateDay, allowDelete } from './save.js';

const OWN = '__own';
let panelOpen = false;

export function resetActivities() {
  panelOpen = false;
}

/** sessionsToday = [{ title, minutes }] — counted workouts from the app. */
export function activitiesCard(ctx, day, sessionsToday) {
  const total = sessionsToday.reduce((s, x) => s + x.minutes, 0) + day.activities.reduce((s, x) => s + x.minutes, 0);
  const empty = sessionsToday.length === 0 && day.activities.length === 0;

  const rows = [
    ...sessionsToday.map((x) => h('div', { class: 'list-row' },
      h('span', {}, `${x.title} · ${x.minutes} мин`),
      h('span', { class: 'chip chip-mint' }, 'тренировка'))),
    ...day.activities.map((a, i) => h('div', { class: 'list-row' },
      h('span', {}, `${a.kind} · ${a.minutes} мин`),
      h('button', {
        class: 'icon-btn', type: 'button', 'aria-label': `Удалить «${a.kind}»`,
        onclick: () => { if (allowDelete()) updateDay(ctx, todayStr(), (d) => removeActivity(d, i)); },
      }, '✕'))),
  ];

  return h('div', { class: 'card card-line stack' },
    h('div', { class: 'row-between' },
      h('h3', {}, '🏃 Занятия'),
      empty ? null : h('span', { class: 'chip' }, `Всего ${total} мин`)),
    empty ? h('p', { class: 'muted' }, 'Пока ничего — любое движение засчитает день') : h('div', {}, rows),
    panelOpen
      ? addPanel(ctx)
      : h('button', { class: 'btn btn-ghost btn-block', type: 'button', onclick: () => { panelOpen = true; ctx.refresh(); } }, '+ занятие'),
  );
}

function addPanel(ctx) {
  let kind = null;
  let minutes = null;
  const kindInput = h('input', { type: 'text', maxlength: '40', placeholder: 'например, теннис', 'aria-label': 'Своё занятие', hidden: true });
  const minInput = h('input', { type: 'number', inputmode: 'numeric', min: '1', max: '600', placeholder: 'минут', 'aria-label': 'Своё число минут', hidden: true });
  const error = h('p', { class: 'small error-text', role: 'alert' });
  const clearError = () => { error.textContent = ''; };
  kindInput.addEventListener('input', clearError);
  minInput.addEventListener('input', clearError);

  const save = async (btn) => {
    const value = {
      kind: kind === OWN ? kindInput.value : (kind || ''),
      minutes: minutes === OWN ? Number(minInput.value) : (minutes ?? NaN),
    };
    panelOpen = false;
    const err = await withLoading(btn, () => updateDay(ctx, todayStr(), (d) => addActivity(d, value)));
    if (err) { panelOpen = true; error.textContent = err; return; }
    toast('Занятие записано');
  };

  return h('div', { class: 'panel stack' },
    h('p', { class: 'small muted', style: { fontWeight: 600 } }, 'Чем занималась?'),
    choices([...ACTIVITY_KINDS.map((k) => ({ value: k, label: k })), { value: OWN, label: 'Своё' }], kind, (v) => {
      kind = v; kindInput.hidden = v !== OWN; clearError(); if (v === OWN) kindInput.focus();
    }),
    kindInput,
    h('p', { class: 'small muted', style: { fontWeight: 600 } }, 'Сколько минут?'),
    choices([...ACTIVITY_MINUTES.map((m) => ({ value: m, label: String(m) })), { value: OWN, label: 'Своё' }], minutes, (v) => {
      minutes = v; minInput.hidden = v !== OWN; clearError(); if (v === OWN) minInput.focus();
    }),
    minInput,
    error,
    h('div', { class: 'row' },
      h('button', { class: 'btn btn-ghost grow', type: 'button', onclick: () => { panelOpen = false; ctx.refresh(); } }, 'Отмена'),
      h('button', { class: 'btn btn-primary grow', type: 'button', onclick: (e) => save(e.currentTarget) }, 'Сохранить')),
  );
}
