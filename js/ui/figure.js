// Renders an exercise as an SVG stick figure with two alternating frames.
import { POSES, GROUND } from '../data/poses.js';

const INK = '#1a1a1a';
const FAR = '#A3A3A8';
const RASPBERRY = '#E0245E';
const MINT = '#3DDC97';
const YELLOW = '#FFD43B';
const PROP = '#C9C9CF';

const f = (n) => Math.round(n * 10) / 10;
const line = (a, b, color, w = 4.5) => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
const poly = (pts, color, w = 4.5) => `<polyline points="${pts.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

function foot(knee, ankle, pose, color) {
  if (pose.tiptoe) return line(ankle, [ankle[0] + 4, GROUND], color, 4);
  // short foot pointing forward, only when the foot is near the ground
  if (ankle[1] < GROUND - 3) return '';
  return line(ankle, [ankle[0] + 5, ankle[1]], color, 4);
}

function torso(p) {
  if (!p.curve) return line(p.hip, p.neck, INK, 5);
  const mx = (p.hip[0] + p.neck[0]) / 2;
  const my = (p.hip[1] + p.neck[1]) / 2;
  const dx = p.neck[0] - p.hip[0];
  const dy = p.neck[1] - p.hip[1];
  const len = Math.hypot(dx, dy) || 1;
  // perpendicular pointing "up" relative to the torso
  const nx = dy / len;
  const ny = -dx / len;
  const sign = ny < 0 ? 1 : -1;
  const cx = mx + nx * p.curve * 2 * sign;
  const cy = my + ny * p.curve * 2 * sign;
  return `<path d="M${f(p.hip[0])},${f(p.hip[1])} Q${f(cx)},${f(cy)} ${f(p.neck[0])},${f(p.neck[1])}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
}

function body(p) {
  return [
    poly([p.neck, p.lElbow, p.lHand], FAR),
    poly([p.hip, p.lKnee, p.lFoot], FAR),
    foot(p.lKnee, p.lFoot, p, FAR),
    torso(p),
    `<circle cx="${f(p.head[0])}" cy="${f(p.head[1])}" r="6.5" fill="#fff" stroke="${INK}" stroke-width="4"/>`,
    poly([p.hip, p.rKnee, p.rFoot], INK),
    foot(p.rKnee, p.rFoot, p, INK),
    poly([p.neck, p.rElbow, p.rHand], INK),
  ].join('');
}

function dumbbell(at, vertical = false) {
  const [x, y] = at;
  const w = vertical ? 4 : 9;
  const h = vertical ? 9 : 4;
  return `<rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${w}" height="${h}" rx="1.5" fill="${RASPBERRY}"/>`;
}

function movingProps(p, props) {
  const out = [];
  for (const prop of props) {
    if (prop === 'dumbbellHands') out.push(dumbbell(p.lHand), dumbbell(p.rHand));
    if (prop === 'dumbbellChest') out.push(dumbbell([(p.lHand[0] + p.rHand[0]) / 2 + 2, (p.lHand[1] + p.rHand[1]) / 2], true));
    if (prop === 'dumbbellHip') out.push(dumbbell([p.hip[0] + 3, p.hip[1] - 4]));
    if (prop === 'band') out.push(line(p.rHand, p.rFoot, MINT, 2.5));
    if (prop === 'bandHands') out.push(line([p.rHand[0], p.rHand[1] - 3], [p.rHand[0], p.rHand[1] + 3], MINT, 3), line(p.lHand, p.rHand, MINT, 2.5));
    if (prop === 'bandAnchor') out.push(line(p.rHand, [2, p.rHand[1]], MINT, 2.5));
    if (prop === 'miniBand') out.push(`<ellipse cx="${f((p.lKnee[0] + p.rKnee[0]) / 2)}" cy="${f((p.lKnee[1] + p.rKnee[1]) / 2)}" rx="4" ry="3" fill="none" stroke="${MINT}" stroke-width="2.5"/>`);
  }
  return out.join('');
}

function staticProps(a, b, props) {
  const out = [];
  const xs = [a, b].flatMap((p) => Object.values(p).filter(Array.isArray).map((pt) => pt[0]));
  for (const prop of props) {
    if (prop === 'mat') {
      const x1 = Math.max(0, Math.min(...xs) - 4);
      const x2 = Math.min(100, Math.max(...xs) + 4);
      out.push(`<rect x="${f(x1)}" y="${GROUND - 1}" width="${f(x2 - x1)}" height="4" rx="2" fill="${YELLOW}"/>`);
    }
    if (prop === 'wall') {
      const x = a.wallBack
        ? Math.min(a.neck[0] - 7, a.hip[0] - 7, a.lHand[0] - 1, a.rHand[0] - 1)
        : Math.min(97, Math.max(70, Math.max(a.lHand[0], a.rHand[0]) + 3));
      out.push(line([x, 4], [x, GROUND], PROP, 3));
    }
    if (prop === 'chair') {
      if (b.hip[1] > 70 && b.hip[1] > a.hip[1]) {
        const seatY = b.hip[1] + 4;
        const x1 = b.hip[0] - 14;
        out.push(poly([[x1, 50], [x1, seatY], [b.hip[0] + 6, seatY]], PROP, 3), line([x1, seatY], [x1, GROUND], PROP, 3), line([b.hip[0] + 6, seatY], [b.hip[0] + 6, GROUND], PROP, 3));
      } else {
        const seatY = a.lHand[1] + 2;
        out.push(line([a.lHand[0] - 8, seatY], [a.lHand[0] + 10, seatY], PROP, 3), line([a.lHand[0] - 8, seatY], [a.lHand[0] - 8, GROUND], PROP, 3), line([a.lHand[0] + 10, seatY], [a.lHand[0] + 10, GROUND], PROP, 3), line([a.lHand[0] + 10, seatY], [a.lHand[0] + 10, seatY - 22], PROP, 3));
      }
    }
    if (prop === 'table') {
      const y = a.rHand[1] + 2;
      out.push(line([a.rHand[0] - 6, y], [99, y], PROP, 3), line([a.rHand[0] - 2, y], [a.rHand[0] - 2, GROUND], PROP, 3), line([96, y], [96, GROUND], PROP, 3));
    }
    if (prop === 'step') {
      out.push(`<rect x="56" y="86" width="28" height="10" rx="2" fill="none" stroke="${PROP}" stroke-width="3"/>`);
    }
  }
  return out.join('');
}

export function figureSVG(exercise, { animate = true } = {}) {
  const a = POSES[exercise.pose[0]];
  const b = POSES[exercise.pose[1]];
  const props = exercise.props || [];
  return `<svg class="fig${animate ? ' anim' : ''}" viewBox="0 0 100 100" role="img" aria-label="${exercise.name}">`
    + `<line x1="0" y1="${GROUND + 1.5}" x2="100" y2="${GROUND + 1.5}" stroke="${PROP}" stroke-width="1"/>`
    + staticProps(a, b, props)
    + `<g class="f1">${body(a)}${movingProps(a, props)}</g>`
    + `<g class="f2">${body(b)}${movingProps(b, props)}</g>`
    + '</svg>';
}
