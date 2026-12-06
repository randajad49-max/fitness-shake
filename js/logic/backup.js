// Backup file: save all data to JSON and read it back safely.

const APP = 'fitness-shake';
const VERSION = 1;
const NOT_OURS = 'Файл не похож на копию Фитнес-шейка';
const INCOMPLETE = 'В копии не хватает данных';
const BROKEN = 'Копия повреждена: часть данных не читается';

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const okSession = (s) => isObj(s) && DATE.test(s.date) && typeof s.completedRatio === 'number';
const okDays = (d) => d === undefined || (isObj(d) && Object.values(d).every(isObj));
const okBody = (b) => b === undefined || (Array.isArray(b) && b.every((e) => isObj(e) && DATE.test(e.date)));

export function serialize(data, now = new Date()) {
  return JSON.stringify({ app: APP, version: VERSION, savedAt: now.toISOString(), data }, null, 2);
}

export function parseBackup(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: NOT_OURS };
  }
  if (!parsed || parsed.app !== APP || typeof parsed.data !== 'object' || parsed.data === null) {
    return { ok: false, error: NOT_OURS };
  }
  const { profile, progress, sessions, meta, days, body } = parsed.data;
  if (!profile || typeof profile !== 'object' || !Array.isArray(sessions)) {
    return { ok: false, error: INCOMPLETE };
  }
  if (!sessions.every(okSession)) return { ok: false, error: BROKEN };
  if (progress !== undefined && (!isObj(progress) || (progress.levels !== undefined && !isObj(progress.levels))
    || (progress.history !== undefined && !Array.isArray(progress.history)))) {
    return { ok: false, error: BROKEN };
  }
  if (meta !== undefined && !isObj(meta)) return { ok: false, error: BROKEN };
  if (!okDays(days) || !okBody(body)) return { ok: false, error: BROKEN };
  return {
    ok: true,
    data: { profile, progress: progress || { levels: {}, history: [] }, sessions, meta: meta || {}, days: days || {}, body: body || [] },
  };
}
