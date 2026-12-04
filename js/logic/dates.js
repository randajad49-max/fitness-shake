// Calendar dates as "YYYY-MM-DD" strings in the phone's local time.

const DAY_MS = 86400000;

const pad = (n) => String(n).padStart(2, '0');

export function todayStr(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function toUTC(str) {
  const [y, m, d] = str.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUTC(ms) {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function addDays(str, n) {
  return fromUTC(toUTC(str) + n * DAY_MS);
}

/** Whole days from a to b (b − a). */
export function diffDays(a, b) {
  return Math.round((toUTC(b) - toUTC(a)) / DAY_MS);
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(str) {
  return new Date(toUTC(str)).getUTCDay();
}
