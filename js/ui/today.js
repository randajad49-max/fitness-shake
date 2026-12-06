// Main screen «Сегодня»: one feed with trackers, workouts, routine and the week (v2 spec §1).
import { h, add } from './dom.js';
import { todayStr, weekday, diffDays } from '../logic/dates.js';
import { computeStreak, COUNT_RATIO } from '../logic/streak.js';
import { getDay, weekMarks, routineProgress, partOfDay } from '../logic/days.js';
import { FEEL_OPTIONS } from '../data/routine.js';
import { waterCard } from './home/water.js';
import { activitiesCard, resetActivities } from './home/activities.js';
import { weekCard, resetWeek } from './home/week.js';
import { routineBlocks, resetRoutine } from './home/routine.js';
import { phraseForDate } from '../logic/phrase.js';
import { restrictions } from '../logic/health.js';
import { PHRASES, KIND_LABEL } from '../data/phrases.js';

export const SESSION_INFO = {
  sip: { title: 'Глоток', min: '5 мин', desc: 'Короткий перекус для мышц' },
  glass: { title: 'Стакан', min: '15 мин', desc: 'Средняя тренировка' },
  big: { title: 'Большой шейк', min: '20–30 мин', desc: 'Полноценная силовая' },
};

/** Heading of the streak card (spec 6.1: after a streak ends, show the record warmly). */
export function streakTitle({ current, best }) {
  if (current) return `Серия: ${current} ${daysWord(current)}`;
  if (best) return `Твой рекорд — ${best} ${daysWord(best)}. Начнём новую серию с одного Глотка?`;
  return 'Серия начнётся сегодня';
}

export function daysWord(n) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'день';
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'дня';
  return 'дней';
}

const FACE = Object.fromEntries(FEEL_OPTIONS.map((o) => [o.value, o.face]));
const minutesOf = (s) => Math.max(1, Math.round((s.durationSec || 0) / 60));

/** Counted workouts of one date as rows for the trackers. */
function workoutsOn(sessions, date) {
  return sessions
    .filter((s) => s.date === date && s.completedRatio >= COUNT_RATIO)
    .map((s) => ({ title: SESSION_INFO[s.type]?.title || 'Тренировка', minutes: minutesOf(s) }));
}

/** Details of one day under the week strip. */
function dayDetails(state, date) {
  const day = getDay(state.days, date);
  const goal = state.profile.waterGoal;
  const moves = [...workoutsOn(state.sessions, date).map((x) => `${x.title} · ${x.minutes} мин`), ...day.activities.map((a) => `${a.kind} · ${a.minutes} мин`)];
  const rp = routineProgress(day, state.profile.routine);
  const label = new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  const feel = day.feel;
  return h('div', { class: 'card stack', style: { gap: '4px' } },
    h('p', { style: { fontWeight: 700 } }, label.charAt(0).toUpperCase() + label.slice(1)),
    h('p', {}, `💧 Вода: ${day.water} из ${goal}`),
    h('p', {}, `🏃 ${moves.length ? moves.join(', ') : 'Занятий не отмечено'}`),
    rp.total ? h('p', {}, `✅ Режим: ${rp.done} из ${rp.total}`) : null,
    feel && (feel.energy || feel.mood) ? h('p', {}, [
      feel.energy ? `Энергия ${FACE[feel.energy]}` : null,
      feel.mood ? `Настроение ${FACE[feel.mood]}` : null,
    ].filter(Boolean).join(' · ')) : null,
    feel?.note ? h('p', { class: 'small muted' }, `«${feel.note}»`) : null,
  );
}

export function render(root, ctx) {
  if (ctx.entered) { resetActivities(); resetWeek(); resetRoutine(); }
  const { profile, sessions, meta, days } = ctx.state;
  const today = todayStr();
  const day = getDay(days, today);
  const streak = computeStreak(sessions, today, days);
  const isBigDay = profile.bigDays.includes(weekday(today));
  const bigDoneToday = sessions.some((s) => s.date === today && s.type === 'big' && s.completedRatio >= COUNT_RATIO);
  const restr = restrictions(profile.health);
  const phrase = phraseForDate(today, PHRASES);
  const dateLabel = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });

  const order = isBigDay && !bigDoneToday ? ['big', 'sip', 'glass'] : ['sip', 'glass', 'big'];
  const sessionBtn = (type, featured) => h('button', {
    class: `session-btn${featured ? ' featured' : ''}`, type: 'button',
    onclick: () => ctx.go('precheck', { type }),
  },
  h('span', { class: 'stack', style: { gap: '2px' } },
    h('span', { class: 'title' }, SESSION_INFO[type].title),
    h('span', { class: 'small', style: { opacity: 0.8 } }, SESSION_INFO[type].desc)),
  h('span', { class: 'chip', style: { background: featured ? '#fff' : 'var(--bg)' } }, SESSION_INFO[type].min));

  const needBackup = sessions.length >= 5 && (!meta.lastBackupAt || diffDays(meta.lastBackupAt.slice(0, 10), today) >= 30);
  const marks = weekMarks(today, { sessions, days, routine: profile.routine, waterGoal: profile.waterGoal });

  add(root,
    h('div', { class: 'stack', style: { gap: '4px' } },
      h('p', { class: 'small muted' }, dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1)),
      h('div', { class: 'row-between' },
        h('h1', {}, streak.countedToday ? 'Ты сегодня молодец' : 'Привет!'),
        streak.current ? h('span', { class: 'chip chip-yellow' }, `🔥 ${streak.current} ${daysWord(streak.current)}`) : null),
      h('p', { class: 'muted' }, streak.countedToday ? 'День засчитан ✓' : 'Один Глоток или любое занятие — и день засчитан'),
    ),
    restr.doctorWarning ? h('div', { class: 'card card-pink small' },
      restr.lightOnly
        ? 'По твоим ответам сначала стоит показаться врачу. Пока я предлагаю только лёгкие версии тренировок.'
        : 'По твоим ответам стоит посоветоваться с врачом о нагрузке. Дыши ровно и делай выдох на усилии.') : null,
    ...restr.advice.map((text) => h('div', { class: 'card small' }, text)),
    h('section', { class: 'stack' },
      h('h2', {}, 'Сегодня'),
      waterCard(ctx, day, profile.waterGoal),
      activitiesCard(ctx, day, workoutsOn(sessions, today)),
    ),
    h('section', { class: 'stack' },
      h('h2', {}, 'Тренировки'),
      order.map((t, i) => sessionBtn(t, i === 0)),
      bigDoneToday && isBigDay ? h('p', { class: 'small muted' }, 'Большой шейк сегодня уже сделан. Мышцам пора отдыхать и расти.') : null,
    ),
    routineBlocks(ctx, day),
    weekCard(ctx, marks, streak.last7, {
      title: streakTitle(streak),
      note: streak.current < 66
        ? 'Один пропуск не прерывает серию. Привычка складывается в среднем за 66 дней.'
        : 'Больше 66 дней — привычка уже твоя. Так держать!',
    }, (date) => dayDetails(ctx.state, date)),
    h('div', { class: 'card stack' },
      h('p', { class: 'small muted', style: { fontWeight: 700 } }, KIND_LABEL[phrase.kind]),
      h('p', {}, phrase.text),
    ),
    needBackup ? h('button', { class: 'card card-line row-between', type: 'button', style: { border: '1px solid var(--line)', font: 'inherit', textAlign: 'left', cursor: 'pointer' }, onclick: () => ctx.go('settings') },
      h('span', {}, 'Сохрани копию прогресса на случай смены телефона'), h('span', { 'aria-hidden': 'true' }, '→')) : null,
  );

  // On opening the screen later in the day, bring the current block into view.
  if (ctx.entered && partOfDay() !== 'morning') {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => root.querySelector('.part.current')?.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' }));
  }
}
