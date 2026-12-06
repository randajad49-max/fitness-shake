// Routine for the day: morning, day and evening blocks with ticks; edited right here.
import { h, toast, withLoading } from '../dom.js';
import { PARTS, ROUTINE_SUGGESTIONS, ANCHOR_GROUPS, MAX_LABEL } from '../../data/routine.js';
import { addItem, removeItem, newId } from '../../logic/routine.js';
import { toggleDone, partOfDay, routineProgress } from '../../logic/days.js';
import { todayStr } from '../../logic/dates.js';
import { state, saveProfile } from '../../state.js';
import { updateDay, SAVE_ERROR, allowDelete } from './save.js';
import { feelCard } from './feel.js';

let editingPart = null;
let addingPart = null;

export function resetRoutine() {
  editingPart = null;
  addingPart = null;
}

async function saveRoutine(ctx, routine) {
  try {
    await saveProfile({ ...state.profile, routine });
  } catch (err) {
    console.error(err);
    toast(SAVE_ERROR);
    return SAVE_ERROR;
  }
  ctx.refresh();
  return null;
}

export function routineBlocks(ctx, day, now = new Date()) {
  const current = partOfDay(now);
  return h('section', { class: 'stack' },
    h('h2', {}, 'Режим дня'),
    PARTS.map((part) => partBlock(ctx, part, day, part.id === current)));
}

function partBlock(ctx, part, day, isCurrent) {
  const routine = state.profile.routine;
  const items = routine.filter((x) => x.part === part.id);
  const editing = editingPart === part.id;
  const rp = routineProgress(day, items);

  return h('section', { class: `card part stack${isCurrent ? ' current' : ''}`, 'data-part': part.id, 'aria-label': part.title },
    h('div', { class: 'row-between' },
      h('div', { class: 'row part-title' },
        h('h3', {}, `${part.emoji} ${part.title}`),
        isCurrent ? h('span', { class: 'chip chip-yellow' }, 'сейчас') : null,
        !editing && rp.total ? h('span', { class: 'chip' }, `${rp.done} из ${rp.total}`) : null),
      h('button', {
        class: 'btn-text', type: 'button',
        onclick: () => { editingPart = editing ? null : part.id; addingPart = null; ctx.refresh(); },
      }, editing ? 'готово' : 'изменить')),
    !items.length && !editing ? h('p', { class: 'muted' }, 'Пока пусто. Нажми «изменить», чтобы добавить дела.') : null,
    items.length ? h('div', {}, items.map((item) => (editing ? editRow(ctx, item) : checkRow(ctx, item, day)))) : null,
    editing
      ? (addingPart === part.id
        ? addForm(ctx, part, items)
        : h('button', { class: 'btn btn-ghost btn-block', type: 'button', onclick: () => { addingPart = part.id; ctx.refresh(); } }, '+ добавить'))
      : null,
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
    h('span', { class: 'box', 'aria-hidden': 'true' }, done ? '✓' : ''),
    h('span', { class: 'label' }, item.label)),
    item.workout ? h('button', {
      class: 'btn btn-yellow btn-compact', type: 'button', 'aria-label': `Начать Глоток: ${item.label}`,
      onclick: () => ctx.go('precheck', { type: 'sip', routineId: item.id }),
    }, '▶ Глоток') : null);
}

function editRow(ctx, item) {
  return h('div', { class: 'check-row' },
    h('span', { class: 'grow' }, item.label, item.workout ? h('span', { class: 'muted' }, ' · Глоток') : null),
    h('button', {
      class: 'icon-btn', type: 'button', 'aria-label': `Удалить «${item.label}»`,
      onclick: () => { if (allowDelete()) saveRoutine(ctx, removeItem(state.profile.routine, item.id)); },
    }, '✕'));
}

function addForm(ctx, part, items) {
  let workout = false;
  const input = h('input', { type: 'text', maxlength: String(MAX_LABEL), placeholder: 'что хочешь сделать', 'aria-label': `Новое дело: ${part.title}` });
  const error = h('p', { class: 'small error-text', role: 'alert' });
  const toggle = h('input', { type: 'checkbox', class: 'switch', onchange: (e) => { workout = e.target.checked; } });
  input.addEventListener('input', () => { error.textContent = ''; });

  const taken = new Set(items.map((x) => x.label.toLowerCase()));
  const anchors = ANCHOR_GROUPS.find(([id]) => id === part.id)[2];
  const suggestion = (label, isAnchor) => h('button', {
    type: 'button', class: 'choice',
    onclick: () => {
      input.value = label;
      toggle.checked = isAnchor;
      workout = isAnchor;
      error.textContent = '';
      input.focus();
    },
  }, isAnchor ? `${label} · Глоток` : label);
  const suggestions = [
    ...ROUTINE_SUGGESTIONS[part.id].filter((l) => !taken.has(l)).map((l) => suggestion(l, false)),
    ...anchors.filter((l) => !taken.has(l)).map((l) => suggestion(l, true)),
  ];

  const add = async (btn) => {
    const r = addItem(state.profile.routine, { part: part.id, label: input.value, workout }, newId());
    if (r.error) { error.textContent = r.error; input.focus(); return; }
    addingPart = null;
    const err = await withLoading(btn, () => saveRoutine(ctx, r.routine));
    if (err) addingPart = part.id;
  };
  const addBtn = h('button', { class: 'btn btn-primary grow', type: 'button', onclick: () => add(addBtn) }, 'Добавить');
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(addBtn); });

  return h('div', { class: 'panel stack' },
    input,
    suggestions.length ? h('div', { class: 'stack', style: { gap: '8px' } },
      h('p', { class: 'small muted', style: { fontWeight: 600 } }, 'Подсказки'),
      h('div', { class: 'choices' }, suggestions)) : null,
    h('label', { class: 'toggle-row' }, h('span', {}, 'Здесь будет Глоток'), toggle),
    error,
    h('div', { class: 'row' },
      h('button', { class: 'btn btn-ghost grow', type: 'button', onclick: () => { addingPart = null; ctx.refresh(); } }, 'Отмена'),
      addBtn));
}
