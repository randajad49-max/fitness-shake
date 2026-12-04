// Stick-figure poses (side view, facing right) in a 100×100 box, ground at y = 96.
// P(hip, torso, farArm, nearArm, farLeg, nearLeg, opts) — angles in degrees.
// Torso angle: 0 = upright, +90 = leaning forward to horizontal, −90 = lying back.
// Limb angles are absolute: 0 = straight down, +90 = forward, 180 = up, −90 = backward.
// opts: arm (arm length multiplier), lift (raise whole body), tiptoe, curve (torso bend), wallBack.

export const JOINTS = ['head', 'neck', 'hip', 'lElbow', 'lHand', 'rElbow', 'rHand', 'lKnee', 'lFoot', 'rKnee', 'rFoot'];
export const GROUND = 96;

const TORSO = 28;
const HEAD = 8;
const UPPER_ARM = 14;
const FOREARM = 13;
const THIGH = 20;
const SHIN = 20;
const DY = 6;

const rad = (d) => (d * Math.PI) / 180;
const limb = (from, len, deg) => [from[0] + len * Math.sin(rad(deg)), from[1] + len * Math.cos(rad(deg))];
const r1 = (p) => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];

function P(hipIn, t, la, ra, ll, rl, o = {}) {
  const dy = DY - (o.lift || 0) - (o.tiptoe ? 4 : 0);
  const hip = [hipIn[0], hipIn[1] + dy];
  const up = [Math.sin(rad(t)), -Math.cos(rad(t))];
  const neck = [hip[0] + TORSO * up[0], hip[1] + TORSO * up[1]];
  const head = [neck[0] + HEAD * up[0], neck[1] + HEAD * up[1]];
  const k = o.arm || 1;
  const lElbow = limb(neck, UPPER_ARM * k, la[0]);
  const rElbow = limb(neck, UPPER_ARM * k, ra[0]);
  const lKnee = limb(hip, THIGH, ll[0]);
  const rKnee = limb(hip, THIGH, rl[0]);
  const pts = {
    head, neck, hip,
    lElbow, lHand: limb(lElbow, FOREARM * k, la[1]),
    rElbow, rHand: limb(rElbow, FOREARM * k, ra[1]),
    lKnee, lFoot: limb(lKnee, SHIN, ll[1]),
    rKnee, rFoot: limb(rKnee, SHIN, rl[1]),
  };
  const pose = Object.fromEntries(Object.entries(pts).map(([j, p]) => [j, r1(p)]));
  if (o.tiptoe) pose.tiptoe = true;
  if (o.curve) pose.curve = o.curve;
  if (o.wallBack) pose.wallBack = true;
  return pose;
}

// Shared limb sets
const ARMS_DOWN = [[4, 2], [-4, -2]];
const LEGS_STAND = [[3, 0], [-3, 0]];
const GOBLET = [20, 135];
const BACK = [56, 84]; // hip position when lying on the back (head on the left)
const KNEES_UP = [140, 15];

export const POSES = {
  stand: P([50, 50], 0, ...ARMS_DOWN, ...LEGS_STAND),
  chairSit: P([40, 68], 25, [80, 85], [80, 85], [85, 0], [85, 0]),
  squat: P([42, 66], 30, [85, 85], [85, 85], [75, -15], [75, -15]),
  standGoblet: P([50, 50], 0, GOBLET, GOBLET, ...LEGS_STAND),
  squatGoblet: P([42, 66], 30, [45, 150], [45, 150], [75, -15], [75, -15]),

  bridgeDown: P(BACK, -90, [90, 90], [90, 90], KNEES_UP, KNEES_UP),
  bridgeUp: P([55, 72], -115, [90, 90], [90, 90], [105, 5], [105, 5]),
  bridgeSingleDown: P(BACK, -90, [90, 90], [90, 90], KNEES_UP, [140, 140]),
  bridgeSingleUp: P([55, 72], -115, [90, 90], [90, 90], [105, 5], [105, 105]),
  standDb: P([50, 50], 0, [2, 0], [-2, 0], ...LEGS_STAND),
  hingeDb: P([44, 52], 60, [0, 0], [0, 0], [10, -5], [10, -5]),

  splitUp: P([48, 52], 0, [10, 10], [60, 70], [-20, -30], [20, -5]),
  splitHalf: P([48, 60], 0, [10, 10], [60, 70], [-15, -60], [50, -10]),
  splitDown: P([46, 66], 0, [0, 0], [0, 0], [-10, -80], [80, 0]),
  splitDownDb: P([46, 66], 0, [0, 0], [0, 0], [-10, -80], [80, 0]),
  stepDown: P([46, 50], 0, [5, 5], [-5, -5], [0, 0], [60, 0]),
  stepUp: P([64, 40], 5, [5, 5], [-10, -5], [-10, -40], [0, 0]),

  wallPushOut: P([53, 54], 25, [90, 90], [90, 90], [-25, -25], [-25, -25]),
  wallPushIn: P([59, 57], 35, [60, 157], [60, 157], [-35, -35], [-35, -35]),
  tablePushUp: P([55, 67], 55, [10, 10], [10, 10], [-55, -55], [-55, -55]),
  tablePushDown: P([58, 73], 65, [-45, 53], [-45, 53], [-65, -65], [-65, -65]),
  kneePushUp: P([53, 78], 58, [0, 0], [0, 0], [-60, -90], [-60, -90]),
  kneePushDown: P([53, 78], 75, [-41, 36], [-41, 36], [-60, -90], [-60, -90]),
  floorPressDown: P(BACK, -90, [90, 180], [90, 180], KNEES_UP, KNEES_UP),
  floorPressUp: P(BACK, -90, [180, 180], [180, 180], KNEES_UP, KNEES_UP),

  proneRest: P([40, 84], 90, [100, 80], [100, 80], [-90, -90], [-90, -90]),
  proneW: P([40, 84], 85, [115, 100], [115, 100], [-90, -90], [-90, -90]),
  bandApartIn: P([50, 50], 0, [90, 90], [90, 90], ...LEGS_STAND),
  bandApartOut: P([50, 50], 0, [90, 90], [90, 90], ...LEGS_STAND, { arm: 0.3 }),
  rowReach: P([30, 86], 10, [80, 80], [80, 80], [90, 90], [90, 90]),
  rowPull: P([30, 86], -5, [-30, 80], [-30, 80], [90, 90], [90, 90]),
  dbRowDown: P([40, 52], 75, [10, 10], [-5, -5], [-10, 0], [10, 0]),
  dbRowUp: P([40, 52], 75, [10, 10], [-60, 0], [-10, 0], [10, 0]),

  wallSlideDown: P([50, 50], 0, [-150, 180], [-150, 180], ...LEGS_STAND, { wallBack: true }),
  wallSlideUp: P([50, 50], 0, [-170, -175], [-170, -175], ...LEGS_STAND, { wallBack: true }),
  pressDown: P([50, 50], 0, [15, 170], [15, 170], ...LEGS_STAND),
  pressUp: P([50, 50], 0, [176, 180], [176, 180], ...LEGS_STAND),

  deadbugA: P(BACK, -90, [180, 180], [180, 180], [180, 90], [180, 90]),
  deadbugB: P(BACK, -90, [180, 180], [-100, -100], [100, 100], [180, 90]),
  birddogA: P([40, 70], 75, [0, 0], [0, 0], [0, -90], [0, -90]),
  birddogB: P([40, 70], 75, [0, 0], [90, 90], [-90, -90], [0, -90]),
  kneePlank: P([44, 76], 90, [0, 90], [0, 90], [-46, -90], [-46, -90]),
  plank: P([44.6, 81.6], 78.5, [0, 90], [0, 90], [-78.5, -78.5], [-78.5, -78.5]),
  sidePlankDown: P([44, 86], 70, [0, 90], [0, 90], [-80, -90], [-80, -90]),
  sidePlankUp: P([44, 78], 85, [0, 90], [0, 90], [-50, -90], [-50, -90]),
  pallofIn: P([50, 50], 0, GOBLET, GOBLET, [8, 0], [-8, 0]),
  pallofOut: P([50, 50], 0, [90, 90], [90, 90], [8, 0], [-8, 0]),

  oneLeg: P([50, 50], 0, [5, 0], [-5, 0], [0, 0], [80, 0]),
  oneLegArms: P([50, 50], 0, [45, 60], [45, 60], [0, 0], [80, 0]),
  calfDown: P([50, 50], 0, [80, 85], [80, 85], [0, 0], [0, 0]),
  calfUp: P([50, 50], 0, [80, 85], [80, 85], [0, 0], [0, 0], { tiptoe: true }),
  supermanDown: P([40, 84], 90, [90, 90], [90, 90], [-90, -90], [-90, -90]),
  supermanUp: P([40, 84], 80, [100, 100], [100, 100], [-100, -100], [-100, -100]),
  lateralA: P([46, 54], 15, [70, 80], [70, 80], [35, -10], [35, -10]),
  lateralB: P([46, 54], 15, [70, 80], [70, 80], [20, -15], [55, 0]),
  farmerA: P([50, 50], 0, [0, 0], [0, 0], [-15, -20], [15, 0]),
  farmerB: P([50, 50], 0, [0, 0], [0, 0], [15, 0], [-15, -20]),

  hopA: P([50, 50], 0, [20, 60], [-20, 40], [5, -5], [-5, 5]),
  hopB: P([50, 50], 0, [20, 60], [-20, 40], [3, 0], [-3, 0], { lift: 6 }),
  jumpUp: P([50, 46], 0, [130, 140], [130, 140], [5, 0], [-5, 0]),

  marchA: P([50, 50], 0, [30, 60], [-30, -10], [0, 0], [80, 0]),
  marchB: P([50, 50], 0, [-30, -10], [30, 60], [80, 0], [0, 0]),
  armsCircleA: P([50, 50], 0, [120, 130], [120, 130], ...LEGS_STAND),
  armsCircleB: P([50, 50], 0, [-60, -60], [-60, -60], ...LEGS_STAND),
  catA: P([40, 70], 75, [0, 0], [0, 0], [0, -90], [0, -90], { curve: 7 }),
  catB: P([40, 70], 75, [0, 0], [0, 0], [0, -90], [0, -90], { curve: -6 }),
  sideBendA: P([50, 50], 0, ...ARMS_DOWN, ...LEGS_STAND),
  sideBendB: P([50, 50], -10, [4, 2], [160, 150], ...LEGS_STAND),
  hipCircleA: P([54, 50], -8, [-25, 30], [-25, 30], [-5, -3], [-8, -3]),
  hipCircleB: P([46, 50], 8, [-25, 30], [-25, 30], [8, 3], [5, 3]),

  quadStretch: P([50, 50], 0, [80, 85], [-40, -10], [0, 0], [-10, -170]),
  chestStretch: P([50, 50], 0, [4, 2], [-90, -90], ...LEGS_STAND, { wallBack: true }),
  hamstringA: P([44, 52], 0, [5, 5], [5, 5], [-5, -5], [25, 25]),
  hamstringB: P([44, 52], 40, [30, 30], [30, 30], [-5, -5], [25, 25]),
  childA: P([36, 82], 75, [70, 90], [70, 90], [72, -90], [72, -90]),
  childB: P([36, 82], 85, [80, 90], [80, 90], [72, -90], [72, -90]),
  breathA: P(BACK, -90, [90, 90], [120, 100], KNEES_UP, KNEES_UP),
  breathB: P(BACK, -90, [90, 90], [124, 98], KNEES_UP, KNEES_UP, { curve: 3 }),
};
