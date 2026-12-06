// Settings (spec §4.8). Every change saves at once.
import { h, toast, withLoading, add } from './dom.js';
import { healthForm, equipmentForm, bigDaysForm, bigDaysError, SAFETY_TEXT } from './forms.js';
import { glassesWord } from '../logic/routine.js';
import { WATER_MIN_GOAL, WATER_MAX_GOAL } from '../data/routine.js';
import { litres } from './home/water.js';
import { saveProfile, saveMeta, replaceAll, resetAll, snapshot } from '../state.js';
import { serialize, parseBackup } from '../logic/backup.js';
import { todayStr } from '../logic/dates.js';
import { resetOnboarding } from './onboarding.js';
import { hasRussianVoice } from '../player/voice.js';

const APP_VERSION = '2.0';

/** Spec §11: tell her when the phone has no Russian voice (voices load a bit later). */
function voiceNote() {
  const note = h('p', { class: 'small muted', hidden: true },
    'В телефоне не нашёлся русский голос, поэтому вместо подсказок будут звуковые сигналы и вибрация. Русский голос можно добавить в настройках телефона, раздел «Синтез речи».');
  const update = () => { note.hidden = hasRussianVoice(); };
  update();
  try { window.speechSynthesis?.addEventListener('voiceschanged', update); } catch { /* not supported */ }
  return note;
}

export function render(root, ctx) {
  const profile = structuredClone(ctx.state.profile);
  let saveTimer = null;
  const save = (patch, quiet = false) => {
    Object.assign(profile, patch);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      await saveProfile(structuredClone(profile));
      if (!quiet) toast('Сохранено');
    }, 400);
  };

  const section = (title, ...body) => h('section', { class: 'card card-line stack' }, h('h3', {}, title), ...body);
  const daysError = h('p', { class: 'small', style: { color: 'var(--raspberry)' }, role: 'alert' });

  const toggle = (label, key) => h('label', { class: 'toggle-row' },
    h('span', {}, label),
    h('input', { type: 'checkbox', class: 'switch', checked: profile[key], onchange: (e) => save({ [key]: e.target.checked }) }));

  const goalText = h('p', { class: 'grow' });
  const minus = h('button', { class: 'btn btn-ghost btn-round', type: 'button', 'aria-label': 'Меньше стаканов', onclick: () => setGoal(-1) }, '−');
  const plus = h('button', { class: 'btn btn-ghost btn-round', type: 'button', 'aria-label': 'Больше стаканов', onclick: () => setGoal(1) }, '+');
  const drawGoal = () => {
    goalText.textContent = `Цель: ${profile.waterGoal} ${glassesWord(profile.waterGoal)} · ${litres(profile.waterGoal)} л`;
    minus.disabled = profile.waterGoal <= WATER_MIN_GOAL;
    plus.disabled = profile.waterGoal >= WATER_MAX_GOAL;
  };
  const setGoal = (delta) => {
    const next = Math.min(WATER_MAX_GOAL, Math.max(WATER_MIN_GOAL, profile.waterGoal + delta));
    save({ waterGoal: next });
    drawGoal();
  };
  drawGoal();

  const fileInput = h('input', { type: 'file', accept: 'application/json,.json', style: { display: 'none' }, onchange: (e) => restore(e, ctx) });

  add(root, 
    h('h1', {}, 'Настройки'),
    section('Режим дня',
      h('p', { class: 'small muted' }, 'Дела на утро, день и вечер меняются прямо на главном экране: кнопка «изменить» в каждом блоке.')),
    section('Вода',
      h('p', { class: 'small muted' }, 'Один стакан — 250 мл.'),
      h('div', { class: 'row' }, minus, goalText, plus)),
    section('Дни Большого шейка',
      bigDaysForm(profile.bigDays, (v) => {
        const err = bigDaysError(v);
        daysError.textContent = err;
        if (!err) save({ bigDays: v });
      }),
      daysError),
    section('Инвентарь', equipmentForm(profile.equipment, (v) => save({ equipment: v }))),
    section('Здоровье', healthForm(profile.health, (v) => save({ health: v }))),
    section('Во время тренировки', toggle('Голосовые подсказки', 'voice'), voiceNote(), toggle('Вибрация', 'vibration')),
    section('Напоминания', h('p', { class: 'small muted' }, 'Напоминания подключим на следующем этапе.')),
    section('Копия прогресса',
      h('p', { class: 'small muted' }, ctx.state.meta.lastBackupAt
        ? `Последняя копия: ${new Date(ctx.state.meta.lastBackupAt).toLocaleDateString('ru-RU')}`
        : 'Копию ещё не сохраняли. Она пригодится при смене телефона.'),
      h('button', { class: 'btn btn-yellow btn-block', type: 'button', onclick: (e) => withLoading(e.currentTarget, () => download(ctx)) }, 'Сохранить копию'),
      h('button', { class: 'btn btn-ghost btn-block', type: 'button', onclick: () => fileInput.click() }, 'Восстановить из копии'),
      fileInput),
    section('Безопасность', h('p', { class: 'small' }, SAFETY_TEXT)),
    h('button', {
      class: 'btn btn-ghost btn-block', type: 'button',
      onclick: async () => {
        if (!window.confirm('Начать заново? Все тренировки и настройки удалятся. Это нельзя отменить.')) return;
        await resetAll();
        resetOnboarding();
        ctx.go('onboarding');
      },
    }, 'Начать заново'),
    h('p', { class: 'small muted', style: { textAlign: 'center' } }, `Фитнес-шейк ${APP_VERSION}`),
  );
}

async function download(ctx) {
  const text = serialize(snapshot());
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fitness-shake-${todayStr()}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  await saveMeta({ ...ctx.state.meta, lastBackupAt: new Date().toISOString() });
  toast('Копия сохранена в «Загрузки»');
  ctx.refresh();
}

async function restore(e, ctx) {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  const result = parseBackup(await file.text());
  if (!result.ok) { toast(`${result.error}. Выбери другой файл.`, 4000); return; }
  if (!window.confirm('Заменить текущие данные данными из копии?')) return;
  await replaceAll(result.data);
  toast('Данные восстановлены');
  ctx.refresh();
}
