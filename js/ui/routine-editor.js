// «Мой режим»: the whole day in one list sorted by time; tap an item to change it.
import { h, add, fill, toast, withLoading } from './dom.js';
import { PARTS, ROUTINE_SUGGESTIONS, ANCHOR_GROUPS, MAX_LABEL } from '../data/routine.js';
import { addItem, updateItem, removeItem, newId, sortByTime, partForTime, isTime } from '../logic/routine.js';
import { state, saveProfile } from '../state.js';
import { SAVE_ERROR, allowDelete } from './home/save.js';

const HOURS = { morning: 'до 12:00', day: '12:00–18:00', evening: 'после 18:00' };

// Which form is open: an item id, 'new', or null.
let openId = null;

/** Next half hour from now, as a starting time for a new item. */
function nextHalfHour(now = new Date()) {
  const mins = Math.ceil((now.getHours() * 60 + now.getMinutes() + 1) / 30) * 30 % (24 * 60);
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
}

async function saveRoutine(routine) {
  try {
    await saveProfile({ ...state.profile, routine });
    return null;
  } catch (err) {
    console.error(err);
    toast(SAVE_ERROR);
    return SAVE_ERROR;
  }
}

export function render(root, ctx) {
  if (ctx.entered) openId = null;
  const routine = state.profile.routine;
  const open = (id) => { openId = id; ctx.refresh(); };

  add(root,
    h('div', { class: 'stack', style: { gap: '4px' } },
      // While a form is open, leaving goes through «Сохранить» or «Отмена», so nothing typed is lost.
      openId ? null : h('div', {}, h('button', { class: 'btn-text', type: 'button', style: { paddingLeft: 0 }, onclick: () => ctx.go('today') }, '← Готово')),
      h('h1', {}, 'Мой режим'),
      h('p', { class: 'muted' }, 'Утро, день или вечер подберутся сами по времени.')),
    openId === 'new'
      ? h('div', { class: 'card stack' }, h('h3', {}, 'Новое дело'), itemForm(ctx, null))
      : h('button', { class: 'btn btn-primary btn-block', type: 'button', onclick: () => open('new') }, '+ дело'),
    PARTS.map((part) => {
      const items = sortByTime(routine.filter((x) => x.part === part.id));
      return h('section', { class: 'card stack', 'aria-label': part.title },
        h('div', { class: 'row-between' },
          h('h3', {}, `${part.emoji} ${part.title}`),
          h('span', { class: 'small muted' }, HOURS[part.id])),
        items.length
          ? h('div', {}, items.map((item) => (openId === item.id
            ? h('div', { class: 'routine-edit' }, itemForm(ctx, item))
            : itemRow(item, () => open(item.id)))))
          : h('p', { class: 'muted' }, 'Пока пусто'));
    }),
  );
}

function itemRow(item, onOpen) {
  return h('button', { class: 'routine-row', type: 'button', 'aria-label': `Изменить «${item.label}»`, onclick: onOpen },
    item.time ? h('span', { class: 'time' }, item.time) : h('span', { class: 'time no-time' }, 'без времени'),
    h('span', { class: 'grow' }, item.label, item.workout ? h('span', { class: 'muted' }, ' · Глоток') : null),
    h('span', { class: 'muted', 'aria-hidden': 'true' }, '›'));
}

/** Form for a new item (item = null) or for changing an existing one. */
function itemForm(ctx, item) {
  const isNew = !item;
  const time = h('input', { type: 'time', value: isNew ? nextHalfHour() : (item.time || ''), 'aria-label': 'Время', class: 'time-input' });
  const label = h('input', { type: 'text', maxlength: String(MAX_LABEL), value: isNew ? '' : item.label, placeholder: 'что хочешь сделать', 'aria-label': 'Что сделать' });
  const toggle = h('input', { type: 'checkbox', class: 'switch' });
  toggle.checked = !isNew && item.workout;
  const error = h('p', { class: 'small error-text', role: 'alert' });
  const clearError = () => { error.textContent = ''; };
  label.addEventListener('input', clearError);

  // Suggestions follow the part of day of the chosen time.
  const suggestBox = h('div', { class: 'stack', style: { gap: '8px' } });
  const showSuggestions = () => {
    if (!isTime(time.value)) { fill(suggestBox); return; }
    const part = partForTime(time.value);
    const taken = new Set(state.profile.routine.filter((x) => x.part === part).map((x) => x.label.toLowerCase()));
    const anchors = ANCHOR_GROUPS.find(([id]) => id === part)[2];
    const chip = (text, isAnchor) => h('button', {
      type: 'button', class: 'choice',
      onclick: () => { label.value = text; toggle.checked = isAnchor; clearError(); label.focus(); },
    }, isAnchor ? `${text} · Глоток` : text);
    const list = [
      ...ROUTINE_SUGGESTIONS[part].filter((l) => !taken.has(l)).map((l) => chip(l, false)),
      ...anchors.filter((l) => !taken.has(l)).map((l) => chip(l, true)),
    ];
    fill(suggestBox, list.length ? [
      h('p', { class: 'small muted', style: { fontWeight: 600 } }, 'Подсказки'),
      h('div', { class: 'choices' }, list),
    ] : null);
  };
  time.addEventListener('input', () => { clearError(); if (isNew) showSuggestions(); });
  if (isNew) showSuggestions();

  const save = async (btn) => {
    const fields = { label: label.value, time: time.value, workout: toggle.checked };
    const r = isNew ? addItem(state.profile.routine, fields, newId()) : updateItem(state.profile.routine, item.id, fields);
    if (r.error) {
      error.textContent = r.error;
      (r.error === 'Укажи время' ? time : label).focus();
      return;
    }
    const err = await withLoading(btn, () => saveRoutine(r.routine));
    if (err) return;
    openId = null;
    toast(isNew ? 'Дело добавлено' : 'Сохранено');
    ctx.refresh();
  };
  const saveBtn = h('button', { class: 'btn btn-primary grow', type: 'button', onclick: () => save(saveBtn) }, 'Сохранить');
  label.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(saveBtn); });

  const remove = async (btn) => {
    if (!allowDelete()) return;
    const err = await withLoading(btn, () => saveRoutine(removeItem(state.profile.routine, item.id)));
    if (err) return;
    openId = null;
    toast('Дело удалено');
    ctx.refresh();
  };
  const removeBtn = isNew ? null
    : h('button', { class: 'btn btn-ghost btn-block danger-text', type: 'button', onclick: () => remove(removeBtn) }, 'Удалить');

  // Focus the text of a new item, or the time of an old item that has none yet.
  requestAnimationFrame(() => { if (isNew) label.focus(); else if (!item.time) time.focus(); });

  return h('div', { class: 'stack' },
    h('label', { class: 'field-row' }, h('span', { class: 'small muted' }, 'Время'), time),
    label,
    isNew ? suggestBox : null,
    h('label', { class: 'toggle-row' }, h('span', {}, 'Здесь будет Глоток'), toggle),
    error,
    h('div', { class: 'row' },
      h('button', { class: 'btn btn-ghost grow', type: 'button', onclick: () => { openId = null; ctx.refresh(); } }, 'Отмена'),
      saveBtn),
    removeBtn);
}
