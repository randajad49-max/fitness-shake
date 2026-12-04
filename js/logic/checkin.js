// "How are you today?" → which version of the workout to offer.

export function pickVersion({ energy = 'good', sleep = 'good', joints = 'good', mood = 'good' } = {}) {
  const answers = [energy, sleep, joints, mood];
  const bad = answers.filter((a) => a === 'bad').length;
  const meh = answers.filter((a) => a === 'meh').length;
  const noJumps = joints === 'bad';

  let version = 'full';
  if (bad >= 2) version = 'light';
  else if (bad === 1 || meh >= 2) version = 'normal';

  let reason;
  if (version === 'light') reason = 'Сегодня лёгкая версия: бережём силы, главное — сделать.';
  else if (noJumps) reason = 'Сегодня обычная версия без прыжков и глубоких выпадов: побережём суставы.';
  else if (version === 'normal') reason = 'Сегодня обычная версия: чуть меньше подходов.';
  else reason = 'Ты в ресурсе! Сегодня полная версия.';

  return { version, noJumps, noDeepLunges: noJumps, reason };
}
