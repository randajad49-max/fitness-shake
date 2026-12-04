// Form blocks shared by onboarding and settings. Each calls onChange(newValue).
import { h, choices, fill } from './dom.js';

export const HEALTH_QUESTIONS = [
  ['joints', 'Болят суставы или спина (колени, бёдра, плечи, поясница)?'],
  ['pressure', 'Повышенное давление, которое не держится под контролем лекарствами?'],
  ['pelvic', 'Бывает подтекание при кашле, смехе или прыжках?'],
  ['osteo', 'Есть остеопороз, остеопения или переломы после 40?'],
  ['heart', 'Бывают боль в груди, сильная одышка или головокружение при нагрузке?'],
];

export const SAFETY_TEXT = 'Приложение не заменяет врача. Если во время упражнения появилась боль, остановись. '
  + 'При хронических заболеваниях посоветуйся с врачом, прежде чем увеличивать нагрузку.';

export function healthForm(health, onChange) {
  const value = { ...health };
  return h('div', { class: 'stack' },
    HEALTH_QUESTIONS.map(([key, text]) => h('div', { class: 'stack', style: { gap: '8px' } },
      h('p', {}, text),
      choices([{ value: true, label: 'Да' }, { value: false, label: 'Нет' }], value[key], (v) => {
        value[key] = v;
        onChange({ ...value });
      }, { equal: true }),
    )),
  );
}

const EQUIP = [
  ['mat', 'Коврик'],
  ['miniBand', 'Мини-петли'],
  ['longBand', 'Длинные резинки'],
  ['dumbbells', 'Гантели'],
];

export function parseWeights(text) {
  return String(text)
    .split(/[,;\s]+/)
    .map((s) => Number(s.replace(',', '.')))
    .filter((n) => Number.isFinite(n) && n > 0 && n <= 50)
    .sort((a, b) => a - b);
}

export function equipmentForm(equipment, onChange) {
  const value = { ...equipment, dumbbells: [...(equipment.dumbbells || [])] };
  const selected = EQUIP.filter(([k]) => (k === 'dumbbells' ? value.dumbbells.length > 0 : value[k])).map(([k]) => k);
  const weightField = h('div', { class: 'field' },
    h('label', { for: 'weights' }, 'Вес гантелей, кг'),
    h('input', {
      id: 'weights', type: 'text', inputmode: 'decimal', placeholder: '3, 5',
      value: value.dumbbells.join(', '),
      oninput: (e) => {
        value.dumbbells = parseWeights(e.target.value);
        hint.textContent = value.dumbbells.length ? '' : 'Напиши вес, например: 3 или 3, 5';
        onChange({ ...value });
      },
    }),
  );
  const hint = h('p', { class: 'small muted' }, value.dumbbells.length ? '' : 'Напиши вес, например: 3 или 3, 5');
  weightField.append(hint);
  weightField.style.display = selected.includes('dumbbells') ? '' : 'none';

  const chips = choices(EQUIP.map(([k, label]) => ({ value: k, label })), selected, (list) => {
    for (const [k] of EQUIP) if (k !== 'dumbbells') value[k] = list.includes(k);
    const dbOn = list.includes('dumbbells');
    weightField.style.display = dbOn ? '' : 'none';
    if (!dbOn) value.dumbbells = [];
    else value.dumbbells = parseWeights(weightField.querySelector('input').value);
    onChange({ ...value });
  }, { multi: true });
  return h('div', { class: 'stack' }, chips, weightField);
}

// Moments to attach the daily Глоток to. None of them is right after a meal:
// strength work on a full stomach is uncomfortable, before a meal is fine.
export const ANCHOR_GROUPS = [
  ['Утро', ['после умывания', 'пока варится утренний кофе', 'перед завтраком']],
  ['День', ['перед обедом', 'в перерыве между делами']],
  ['Вечер', ['когда пришла домой и переоделась', 'пока готовится ужин', 'перед вечерним душем']],
];
export const ANCHOR_PRESETS = ANCHOR_GROUPS.flatMap(([, labels]) => labels);
const MAX_ANCHORS = 3;

export function anchorsForm(anchors, onChange) {
  let list = anchors.map((a) => ({ label: a.label }));
  const wrap = h('div', { class: 'stack' });
  const isPreset = (label) => ANCHOR_PRESETS.includes(label);
  const commit = () => { onChange(list); draw(); };
  const draw = () => {
    const full = list.length >= MAX_ANCHORS;
    fill(wrap,
      ...ANCHOR_GROUPS.map(([title, labels]) => h('div', { class: 'stack', style: { gap: '8px' } },
        h('p', { class: 'small muted', style: { fontWeight: 600 } }, title),
        choices(labels.map((label) => ({ value: label, label })), list.map((a) => a.label), (picked) => {
          const added = picked.filter((l) => !list.some((a) => a.label === l));
          const removed = labels.filter((l) => !picked.includes(l));
          list = list.filter((a) => !removed.includes(a.label));
          for (const label of added) if (list.length < MAX_ANCHORS) list.push({ label });
          commit();
        }, { multi: true }))),
      full ? h('p', { class: 'small muted' }, 'Три момента — максимум, этого хватит. Чтобы выбрать другой, сначала сними один из выбранных.') : null,
      ...list.filter((a) => !isPreset(a.label)).map((a) => h('div', { class: 'row card card-line', style: { padding: '8px 12px' } },
        h('span', { class: 'grow' }, a.label),
        h('button', {
          class: 'btn btn-ghost', type: 'button', 'aria-label': `Убрать «${a.label}»`, style: { padding: '8px 16px' },
          onclick: () => { list = list.filter((x) => x.label !== a.label); commit(); },
        }, '✕'),
      )),
      full ? null : customAdder(),
    );
  };
  const customAdder = () => {
    const input = h('input', { type: 'text', placeholder: 'свой вариант, например «после прогулки с собакой»', maxlength: '60', 'aria-label': 'Свой момент' });
    const error = h('p', { class: 'small', style: { color: 'var(--raspberry)' }, role: 'alert' });
    const addCustom = () => {
      const label = input.value.trim();
      if (!label) { error.textContent = 'Напиши, после чего или перед чем будешь делать Глоток'; input.focus(); return; }
      if (list.some((a) => a.label.toLowerCase() === label.toLowerCase())) { error.textContent = 'Этот момент уже выбран'; return; }
      list = [...list, { label }];
      commit();
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addCustom(); });
    input.addEventListener('input', () => { error.textContent = ''; });
    return h('div', { class: 'stack', style: { gap: '4px' } },
      h('p', { class: 'small muted', style: { fontWeight: 600 } }, 'Свой момент'),
      h('div', { class: 'row' }, h('div', { class: 'grow' }, input), h('button', { class: 'btn btn-ghost', type: 'button', onclick: addCustom }, 'Добавить')),
      error);
  };
  draw();
  return wrap;
}

export const WEEKDAYS = [[1, 'Пн'], [2, 'Вт'], [3, 'Ср'], [4, 'Чт'], [5, 'Пт'], [6, 'Сб'], [0, 'Вс']];

export function bigDaysForm(days, onChange) {
  return choices(WEEKDAYS.map(([v, label]) => ({ value: v, label })), [...days], (list) => onChange(list), { multi: true });
}

export function bigDaysError(days) {
  if (days.length < 2) return 'Выбери хотя бы 2 дня';
  if (days.length > 3) return 'Хватит 3 дней: мышцам нужен отдых';
  return '';
}
