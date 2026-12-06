// One-series line chart for body measurements. Time on x, one value axis, tap or hover shows the point.
import { h } from './dom.js';
import { diffDays } from '../logic/dates.js';

const NS = 'http://www.w3.org/2000/svg';
const W = 320;
const H = 160;
const PAD = { top: 16, right: 16, bottom: 28, left: 48 };

function svg(tag, attrs = {}) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

const fmt = (n) => n.toLocaleString('ru-RU');
const shortDate = (d) => `${d.slice(8)}.${d.slice(5, 7)}`;

/** points = [{ date, value }] in date order. Returns a wrapper with the svg and a tooltip. */
export function lineChart(points, { unit, label }) {
  const first = points[0];
  const last = points[points.length - 1];
  const span = Math.max(1, diffDays(first.date, last.date));
  const values = points.map((p) => p.value);
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (hi - lo < 1) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.1;
  lo -= pad; hi += pad;

  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (p) => (points.length === 1 ? PAD.left + innerW / 2 : PAD.left + (diffDays(first.date, p.date) / span) * innerW);
  const y = (v) => PAD.top + (1 - (v - lo) / (hi - lo)) * innerH;

  const summary = points.length === 1
    ? `${label}: ${fmt(first.value)} ${unit} на ${shortDate(first.date)}`
    : `${label}: было ${fmt(first.value)} ${unit} ${shortDate(first.date)}, сейчас ${fmt(last.value)} ${unit} ${shortDate(last.date)}`;
  const root = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': summary, class: 'chart-svg' });

  // Recessive guides at the lowest and highest measured values.
  const vMin = Math.min(...values);
  const vMax = Math.max(...values);
  for (const v of vMin === vMax ? [vMin] : [vMin, vMax]) {
    root.append(svg('line', { x1: PAD.left, x2: W - PAD.right, y1: y(v), y2: y(v), class: 'chart-grid' }));
    const t = svg('text', { x: PAD.left - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'chart-label' });
    t.textContent = fmt(v);
    root.append(t);
  }
  const dateLabel = (p, anchor) => {
    const t = svg('text', { x: x(p), y: H - 8, 'text-anchor': anchor, class: 'chart-label' });
    t.textContent = shortDate(p.date);
    root.append(t);
  };
  if (points.length === 1) dateLabel(first, 'middle');
  else { dateLabel(first, 'start'); dateLabel(last, 'end'); }

  if (points.length > 1) {
    root.append(svg('polyline', { points: points.map((p) => `${x(p)},${y(p.value)}`).join(' '), class: 'chart-line' }));
  }
  const cross = svg('line', { y1: PAD.top, y2: H - PAD.bottom, class: 'chart-cross', visibility: 'hidden' });
  root.append(cross);
  const dots = points.map((p) => {
    const c = svg('circle', { cx: x(p), cy: y(p.value), r: 4, class: 'chart-dot' });
    root.append(c);
    return c;
  });

  const tip = h('div', { class: 'chart-tip', hidden: true, role: 'status' });
  const wrap = h('div', { class: 'chart' }, root, tip);

  const show = (i) => {
    const p = points[i];
    cross.setAttribute('x1', x(p));
    cross.setAttribute('x2', x(p));
    cross.setAttribute('visibility', 'visible');
    dots.forEach((d, j) => d.setAttribute('r', j === i ? 6 : 4));
    tip.textContent = `${shortDate(p.date)} · ${fmt(p.value)} ${unit}`;
    tip.hidden = false;
    tip.style.left = `${(x(p) / W) * 100}%`;
    tip.style.top = `${(y(p.value) / H) * 100}%`;
  };
  const hide = () => {
    cross.setAttribute('visibility', 'hidden');
    dots.forEach((d) => d.setAttribute('r', 4));
    tip.hidden = true;
  };
  root.addEventListener('pointermove', (e) => {
    const box = root.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    let best = 0;
    points.forEach((p, i) => { if (Math.abs(x(p) - px) < Math.abs(x(points[best]) - px)) best = i; });
    show(best);
  });
  root.addEventListener('pointerleave', hide);
  return wrap;
}
