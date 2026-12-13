// First launch: 7 short steps (spec §4.1).
import { h, add } from './dom.js';
import { healthForm, equipmentForm, anchorsForm, bigDaysForm, bigDaysError, SAFETY_TEXT } from './forms.js';
import { saveProfile } from '../state.js';
import { anchorsToRoutine } from '../logic/routine.js';
import { canInstall, promptInstall, isStandalone } from './install.js';
import { shakeArt } from './art.js';

const TOTAL = 7;
let step = 0;
let draft = null;

export function render(root, ctx) {
  if (!draft) draft = structuredClone(ctx.state.profile);
  const rerender = () => ctx.refresh();
  const next = () => { step = Math.min(step + 1, TOTAL - 1); rerender(); };
  const back = () => { step = Math.max(step - 1, 0); rerender(); };
  const errorEl = h('p', { class: 'small', style: { color: 'var(--berry-text)' }, role: 'alert' });

  const nav = (label = 'Дальше', validate = () => '') => h('div', { class: 'stack' },
    errorEl,
    h('button', {
      class: 'btn btn-primary btn-block btn-lg', type: 'button',
      onclick: () => {
        const err = validate();
        errorEl.textContent = err;
        if (!err) next();
      },
    }, label),
    step > 0 ? h('button', { class: 'btn btn-ghost btn-block', type: 'button', onclick: back }, 'Назад') : null,
  );

  const header = h('div', { class: 'stack', style: { gap: '8px' } },
    h('p', { class: 'small muted' }, `Шаг ${step + 1} из ${TOTAL}`),
    h('div', { class: 'progress-bar', role: 'progressbar', 'aria-valuemin': '1', 'aria-valuemax': String(TOTAL), 'aria-valuenow': String(step + 1) },
      h('span', { style: { width: `${((step + 1) / TOTAL) * 100}%` } })),
  );

  const screens = [
    () => [
      h('div', { class: 'card card-yellow stack', style: { padding: '24px' } },
        h('h1', {}, 'Шейк'),
        h('p', {}, 'Силовые для крепких мышц и костей — маленькими порциями, каждый день.'),
      ),
      h('div', { class: 'stack' },
        h('h2', {}, 'Главное правило'),
        h('p', {}, 'Один Глоток в день — 5 минут — и день засчитан. Хочется больше — есть Стакан на 15 минут и Большой шейк на 20–30.'),
        h('p', { class: 'muted' }, 'Настроим всё за пару минут. Любой ответ потом можно поменять.'),
      ),
      nav('Начнём'),
    ],
    () => [
      h('h2', {}, 'Немного о здоровье'),
      h('p', { class: 'muted' }, 'Ответы помогут убрать упражнения, которые сейчас не подходят.'),
      healthForm(draft.health, (v) => { draft.health = v; }),
      h('div', { class: 'card card-pink small' }, SAFETY_TEXT),
      nav(),
    ],
    () => [
      h('h2', {}, 'Что есть под рукой?'),
      h('p', { class: 'muted' }, 'В поездках я соберу тренировку без гантелей.'),
      equipmentForm(draft.equipment, (v) => { draft.equipment = v; }),
      nav('Дальше', () => (draft.equipment.dumbbells.length === 0 && root.querySelector('#weights')?.offsetParent ? 'Напиши вес гантелей или сними отметку «Гантели»' : '')),
    ],
    () => [
      h('h2', {}, 'Когда удобно делать Глоток?'),
      h('p', { class: 'muted' }, 'Выбери от 1 до 3 моментов. Они станут частью твоего режима дня, а остальные дела ты добавишь на главном экране.'),
      anchorsForm(draft.anchors, (v) => { draft.anchors = v; if (v.length) errorEl.textContent = ''; }),
      nav('Дальше', () => (draft.anchors.length ? '' : 'Выбери хотя бы один момент дня')),
    ],
    () => [
      h('h2', {}, 'Дни Большого шейка'),
      h('p', { class: 'muted' }, 'Выбери 2–3 дня. Лучше через день, чтобы мышцы успевали восстановиться.'),
      bigDaysForm(draft.bigDays, (v) => { draft.bigDays = v; errorEl.textContent = ''; }),
      nav('Дальше', () => bigDaysError(draft.bigDays)),
    ],
    () => [
      h('h2', {}, 'Поставь на главный экран'),
      isStandalone()
        ? h('div', { class: 'card card-mint' }, 'Готово: приложение уже на главном экране.')
        : h('div', { class: 'stack' },
          h('p', {}, 'Так приложение откроется одним касанием и будет работать без интернета.'),
          canInstall()
            ? h('button', { class: 'btn btn-primary btn-block', type: 'button', onclick: async (e) => { e.target.disabled = true; await promptInstall(); rerender(); } }, 'Добавить на главный экран')
            : h('p', { class: 'muted small' }, 'Открой меню браузера (три точки справа вверху) и выбери «Добавить на главный экран» или «Установить приложение».'),
        ),
      h('div', { class: 'card stack' },
        h('h3', {}, 'Напоминания'),
        h('p', { class: 'small' }, 'Напоминания подключим на следующем этапе. Твой режим уже сохранён.'),
      ),
      nav(),
    ],
    () => [
      h('div', { class: 'celebrate' },
        h('span', { html: shakeArt('art small'), style: { display: 'contents' } }),
        h('h1', { class: 'mid' }, 'Всё готово!'),
        h('p', { class: 'muted strong' }, 'Самое время сделать первый Глоток — всего 5 минут.'),
      ),
      h('button', {
        class: 'btn btn-primary btn-block btn-lg', type: 'button',
        onclick: async (e) => { e.target.classList.add('is-loading'); await finish(ctx); ctx.go('precheck', { type: 'sip' }); },
      }, 'Сделать первый Глоток'),
      h('button', {
        class: 'btn btn-ghost btn-block', type: 'button',
        onclick: async () => { await finish(ctx); ctx.go('today'); },
      }, 'Позже'),
    ],
  ];

  add(root, header, ...screens[step]());
}

async function finish() {
  await saveProfile({ ...draft, routine: anchorsToRoutine(draft.anchors), onboarded: true });
  step = 0;
  draft = null;
}

export function resetOnboarding() {
  step = 0;
  draft = null;
}
