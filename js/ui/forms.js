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

export const ANCHOR_PRESETS = [
  ['после утреннего кофе', '08:30'],
  ['после завтрака', '09:00'],
  ['после обеда', '13:30'],
  ['после работы', '18:30'],
  ['перед душем', '21:00'],
];

export function anchorsForm(anchors, onChange) {
  let list = anchors.map((a) => ({ ...a }));
  const wrap = h('div', { class: 'stack' });
  const draw = () => {
    fill(wrap, 
      choices(ANCHOR_PRESETS.map(([label]) => ({ value: label, label })), list.map((a) => a.label), (labels) => {
        const custom = list.filter((a) => !ANCHOR_PRESETS.some(([p]) => p === a.label));
        const presets = labels.map((label) => list.find((a) => a.label === label) || { label, time: ANCHOR_PRESETS.find(([p]) => p === label)[1] });
        list = [...presets, ...custom].slice(0, 3);
        onChange(list);
        draw();
      }, { multi: true }),
      list.length >= 3 ? h('p', { class: 'small muted' }, 'Три якоря — максимум, этого хватит.') : null,
      ...list.map((a, i) => h('div', { class: 'row card card-line', style: { padding: '8px 12px' } },
        h('span', { class: 'grow' }, a.label),
        h('input', {
          type: 'time', value: a.time, 'aria-label': `Время: ${a.label}`,
          onchange: (e) => { list[i] = { ...a, time: e.target.value || a.time }; onChange(list); },
        }),
        h('button', { class: 'btn btn-ghost', type: 'button', 'aria-label': `Убрать «${a.label}»`, style: { padding: '8px 16px' }, onclick: () => { list.splice(i, 1); onChange(list); draw(); } }, '✕'),
      )),
      list.length < 3 ? customAdder() : null,
    );
  };
  const customAdder = () => {
    const input = h('input', { type: 'text', placeholder: 'свой вариант, например «после прогулки с собакой»', maxlength: '60' });
    return h('div', { class: 'row' },
      h('div', { class: 'grow' }, input),
      h('button', {
        class: 'btn btn-ghost', type: 'button',
        onclick: () => {
          const label = input.value.trim();
          if (!label) { input.focus(); return; }
          list = [...list, { label, time: '12:00' }].slice(0, 3);
          onChange(list);
          draw();
        },
      }, 'Добавить'),
    );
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
