// Main screen «Сегодня» (spec §4.2).
import { h, add } from './dom.js';
import { todayStr, addDays, weekday, diffDays } from '../logic/dates.js';
import { computeStreak, countedDays } from '../logic/streak.js';
import { phraseForDate } from '../logic/phrase.js';
import { restrictions } from '../logic/health.js';
import { PHRASES, KIND_LABEL } from '../data/phrases.js';

export const SESSION_INFO = {
  sip: { title: 'Глоток', min: '5 мин', desc: 'Короткий перекус для мышц' },
  glass: { title: 'Стакан', min: '15 мин', desc: 'Средняя тренировка' },
  big: { title: 'Большой шейк', min: '20–30 мин', desc: 'Полноценная силовая' },
};

const WD = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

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

export function render(root, ctx) {
  const { profile, sessions, meta } = ctx.state;
  const today = todayStr();
  const streak = computeStreak(sessions, today);
  const counted = countedDays(sessions);
  const isBigDay = profile.bigDays.includes(weekday(today));
  const bigDoneToday = sessions.some((s) => s.date === today && s.type === 'big' && s.completedRatio >= 0.8);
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

  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const needBackup = sessions.length >= 5 && (!meta.lastBackupAt || diffDays(meta.lastBackupAt.slice(0, 10), today) >= 30);

  add(root, 
    h('div', { class: 'stack', style: { gap: '4px' } },
      h('p', { class: 'small muted' }, dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1)),
      h('h1', {}, streak.countedToday ? 'Ты сегодня молодец' : 'Привет!'),
    ),
    restr.doctorWarning ? h('div', { class: 'card card-pink small' },
      restr.lightOnly
        ? 'По твоим ответам сначала стоит показаться врачу. Пока я предлагаю только лёгкие версии тренировок.'
        : 'По твоим ответам стоит посоветоваться с врачом о нагрузке. Дыши ровно и делай выдох на усилии.') : null,
    ...restr.advice.map((text) => h('div', { class: 'card small' }, text)),
    h('div', { class: streak.countedToday ? 'card card-mint stack' : 'card card-yellow stack' },
      h('p', { class: 'small', style: { fontWeight: 700 } }, streak.countedToday ? 'День засчитан ✓' : 'Сегодня'),
      h('h2', {}, streak.countedToday ? 'Хочешь ещё — выбирай любую тренировку' : 'Один Глоток — и день засчитан'),
    ),
    h('div', { class: 'stack' }, order.map((t, i) => sessionBtn(t, i === 0))),
    bigDoneToday && isBigDay ? h('p', { class: 'small muted' }, 'Большой шейк сегодня уже сделан. Мышцам пора отдыхать и расти.') : null,
    h('div', { class: 'card card-line stack' },
      h('div', { class: 'row-between' },
        h('h3', {}, streakTitle(streak)),
        h('span', { class: 'chip' }, `${streak.last7} из 7`),
      ),
      h('div', { class: 'dots', 'aria-label': `Последние 7 дней: засчитано ${streak.last7}` }, week.map((d) => h('div', {
        class: `dot${counted.has(d) ? ' on' : ''}${d === today ? ' today' : ''}`,
      }, WD[weekday(d)]))),
      h('p', { class: 'small muted' }, streak.current < 66
        ? 'Один пропуск не прерывает серию. Привычка складывается в среднем за 66 дней.'
        : 'Больше 66 дней — привычка уже твоя. Так держать!'),
    ),
    h('div', { class: 'card stack' },
      h('p', { class: 'small muted', style: { fontWeight: 700 } }, KIND_LABEL[phrase.kind]),
      h('p', {}, phrase.text),
    ),
    needBackup ? h('button', { class: 'card card-line row-between', type: 'button', style: { border: '1px solid var(--line)', font: 'inherit', textAlign: 'left', cursor: 'pointer' }, onclick: () => ctx.go('settings') },
      h('span', {}, 'Сохрани копию прогресса на случай смены телефона'), h('span', { 'aria-hidden': 'true' }, '→')) : null,
  );
}
