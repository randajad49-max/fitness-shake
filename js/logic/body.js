// Weight and body measurements: read the form, keep one entry per day, build a series.

export const BODY_FIELDS = [
  { key: 'weight', label: 'Вес', unit: 'кг', min: 30, max: 250 },
  { key: 'waist', label: 'Талия', unit: 'см', min: 40, max: 200 },
  { key: 'hips', label: 'Бёдра', unit: 'см', min: 40, max: 200 },
  { key: 'chest', label: 'Грудь', unit: 'см', min: 40, max: 200 },
];

const round1 = (n) => Math.round(n * 10) / 10;

export function parseBodyForm(values) {
  const entry = {};
  for (const { key, label, unit, min, max } of BODY_FIELDS) {
    const text = String(values[key] ?? '').trim().replace(',', '.');
    if (!text) { entry[key] = null; continue; }
    const n = Number(text);
    if (!Number.isFinite(n) || n < min || n > max) {
      return { ok: false, error: `Проверь «${label}»: обычно это от ${min} до ${max} ${unit}` };
    }
    entry[key] = round1(n);
  }
  if (BODY_FIELDS.every(({ key }) => entry[key] === null)) return { ok: false, error: 'Заполни хотя бы одно поле' };
  return { ok: true, entry };
}

export function upsertBody(list, date, entry) {
  return [...list.filter((e) => e.date !== date), { date, ...entry }].sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function bodySeries(list, key) {
  return list
    .filter((e) => typeof e[key] === 'number')
    .map((e) => ({ date: e.date, value: e[key] }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function bodyChange(series) {
  if (series.length < 2) return null;
  return { delta: round1(series[series.length - 1].value - series[0].value), since: series[0].date };
}
