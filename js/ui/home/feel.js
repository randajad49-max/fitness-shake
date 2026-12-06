// «Как ты сегодня?»: energy and mood in one tap each, plus a short note.
import { h, toast } from '../dom.js';
import { setFeel } from '../../logic/days.js';
import { todayStr } from '../../logic/dates.js';
import { FEEL_OPTIONS } from '../../data/routine.js';
import { updateDay } from './save.js';

// What she is typing survives any redraw of the screen (another tap, coming back to the app)
// until it is saved: the note itself is saved only when the field loses focus.
let draft = null; // { date, text }

export function feelCard(ctx, day) {
  const feel = day.feel || { energy: null, mood: null, note: '' };
  const today = todayStr();

  const faces = (key, title) => h('div', { class: 'stack', style: { gap: '8px' } },
    h('p', { class: 'small muted', style: { fontWeight: 600 } }, title),
    h('div', { class: 'choices equal', role: 'group', 'aria-label': title },
      FEEL_OPTIONS.map((o) => h('button', {
        type: 'button', class: 'choice face',
        'aria-pressed': String(feel[key] === o.value), 'aria-label': `${title}: ${o.label}`,
        // A second tap on the chosen face clears it.
        onclick: () => updateDay(ctx, todayStr(), (d) => setFeel(d, { [key]: d.feel?.[key] === o.value ? null : o.value })),
      }, o.face))));

  const note = h('textarea', { maxlength: '200', rows: '3', placeholder: 'Пара слов о дне, если хочется', 'aria-label': 'Заметка о дне' });
  note.value = draft && draft.date === today ? draft.text : (feel.note || '');
  note.addEventListener('input', () => { draft = { date: today, text: note.value }; });
  note.addEventListener('change', async () => {
    const err = await updateDay(ctx, today, (d) => setFeel(d, { note: note.value }), { refresh: false });
    if (!err) toast('Сохранено');
  });

  return h('div', { class: 'card card-line stack feel' },
    h('h3', {}, 'Как ты сегодня?'),
    faces('energy', 'Энергия'),
    faces('mood', 'Настроение'),
    note);
}
