// Before the workout: home or travel, "how are you today", version (spec §4.3).
import { h, choices, fill, add } from './dom.js';
import { pickVersion } from '../logic/checkin.js';
import { restrictions } from '../logic/health.js';
import { buildSession } from '../logic/builder.js';
import { SESSION_INFO } from './today.js';

const ROWS = [
  ['energy', 'Энергия'],
  ['sleep', 'Сон'],
  ['joints', 'Суставы'],
  ['mood', 'Приливы и настроение'],
];
const ANSWERS = [
  { value: 'good', label: 'Хорошо' },
  { value: 'meh', label: 'Так себе' },
  { value: 'bad', label: 'Плохо' },
];
const VERSIONS = [
  { value: 'light', label: 'Лёгкая' },
  { value: 'normal', label: 'Обычная' },
  { value: 'full', label: 'Полная' },
];

export function render(root, ctx) {
  let type = ctx.params.type || ctx.params.session?.type || 'sip';
  const { profile } = ctx.state;
  const health = restrictions(profile.health);
  let mode = null;
  const check = { energy: 'good', sleep: 'good', joints: 'good', mood: 'good' };
  let manualVersion = null;

  const result = h('div', { class: 'card card-yellow stack' });
  const errorEl = h('p', { class: 'small', style: { color: 'var(--berry-text)' }, role: 'alert' });

  const current = () => {
    const pick = pickVersion(check);
    let version = manualVersion || pick.version;
    if (health.lightOnly) version = 'light';
    return { pick, version };
  };

  const drawResult = () => {
    const { pick, version } = current();
    const label = VERSIONS.find((v) => v.value === version).label.toLowerCase();
    fill(result, 
      h('p', { class: 'small', style: { fontWeight: 700 } }, `${SESSION_INFO[type].title} · ${SESSION_INFO[type].min}`),
      h('h3', {}, health.lightOnly ? 'Сегодня лёгкая версия: сначала стоит показаться врачу.' : manualVersion ? `Сегодня ${label} версия — твой выбор.` : pick.reason),
      check.energy === 'bad' && type !== 'sip'
        ? h('div', { class: 'stack', style: { gap: '8px' } },
          h('p', { class: 'small' }, 'Сегодня хватит и пяти минут. Глоток тоже засчитывает день.'),
          h('button', { class: 'btn btn-ghost', type: 'button', style: { background: '#fff' }, onclick: () => { type = 'sip'; drawResult(); } }, 'Сделать Глоток'))
        : null,
      health.lightOnly ? null : h('div', { class: 'stack', style: { gap: '8px' } },
        h('p', { class: 'small' }, 'Можно выбрать версию самой:'),
        choices(VERSIONS, version, (v) => { manualVersion = v; drawResult(); }, { equal: true })),
    );
  };

  add(root, 
    h('div', { class: 'row-between' },
      h('h1', {}, 'Перед стартом'),
      h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => ctx.go('today') }, 'Отмена'),
    ),
    h('div', { class: 'stack' },
      h('h3', {}, 'Где ты сегодня?'),
      choices([{ value: 'home', label: 'Дома' }, { value: 'travel', label: 'В дороге' }], mode, (v) => { mode = v; errorEl.textContent = ''; }, { equal: true }),
      h('p', { class: 'small muted' }, 'В дороге — только свой вес и резинки.'),
    ),
    h('div', { class: 'stack' },
      h('h3', {}, 'Как ты сегодня?'),
      h('p', { class: 'small muted' }, 'Можно не отвечать — тогда считаю, что всё хорошо.'),
      ...ROWS.map(([key, label]) => h('div', { class: 'stack', style: { gap: '8px' } },
        h('p', { style: { fontWeight: 600 } }, label),
        choices(ANSWERS, check[key], (v) => { check[key] = v; manualVersion = null; drawResult(); }, { equal: true }),
      )),
    ),
    result,
    errorEl,
    h('button', {
      class: 'btn btn-primary btn-block btn-lg', type: 'button',
      onclick: () => {
        if (!mode) { errorEl.textContent = 'Выбери, где ты сегодня: дома или в дороге'; return; }
        const { pick, version } = current();
        const restr = { ...health, noJumps: health.noJumps || pick.noJumps, noDeepLunges: health.noDeepLunges || pick.noDeepLunges };
        const session = buildSession({
          type, version, mode, profile, progress: ctx.state.progress, restr,
          focusIdx: ctx.state.meta.focusIdx, recent: ctx.state.meta.recent,
        });
        ctx.go('player', { session, restr, routineId: ctx.params.routineId });
      },
    }, 'Начать'),
  );
  drawResult();
}
