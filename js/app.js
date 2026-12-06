// App entry: load data, register screens, start the router.
import { route, go, start, setRenderHook, render as rerender, currentParams } from './router.js';
import { state, loadAll } from './state.js';
import { clear, h } from './ui/dom.js';
import { listenForInstall } from './ui/install.js';
import * as onboarding from './ui/onboarding.js';
import * as today from './ui/today.js';
import * as precheck from './ui/precheck.js';
import * as player from './ui/player.js';
import * as finish from './ui/finish.js';
import * as progress from './ui/progress.js';
import * as settings from './ui/settings.js';
import * as routineEditor from './ui/routine-editor.js';

const root = document.getElementById('app');
let cleanup = null;
let currentName = null;

route('onboarding', onboarding.render, { nav: false });
route('today', today.render);
route('progress', progress.render);
route('settings', settings.render);
route('routine', routineEditor.render, { nav: false });
route('precheck', precheck.render, { nav: false });
route('player', player.render, { nav: false });
route('finish', finish.render, { nav: false });

setRenderHook((name, entry, params) => {
  if (!state.profile.onboarded && name !== 'onboarding') { go('onboarding'); return; }
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;
  const entered = name !== currentName;
  if (entered) window.scrollTo(0, 0);
  currentName = name;
  document.body.classList.toggle('no-nav', !entry.nav);
  document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.route === name));
  clear(root);
  // entered: this render opened the screen (not a refresh of the same screen).
  const ctx = { state, go, params, refresh: rerender, entered };
  try {
    cleanup = entry.renderFn(root, ctx) || null;
  } catch (err) {
    console.error(err);
    clear(root);
    root.append(
      h('h2', {}, 'Что-то пошло не так'),
      h('p', { class: 'muted' }, 'Твои данные в сохранности. Попробуй вернуться на главный экран.'),
      h('button', { class: 'btn btn-primary btn-block', type: 'button', onclick: () => go('today') }, 'На главную'),
    );
  }
});

// A new day may start while the app stays open: refresh the Today screen when it comes back.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && currentName === 'today') rerender();
});

async function boot() {
  listenForInstall();
  try {
    await loadAll();
  } catch (err) {
    console.error(err);
    root.append(h('p', {}, 'Не получилось открыть сохранённые данные. Проверь, что браузер не в режиме инкогнито, и открой приложение снова.'));
    return;
  }
  if (location.hash === '#/player' || location.hash === '#/finish' || location.hash === '#/precheck') {
    if (!currentParams().session && !currentParams().type) location.hash = '#/today';
  }
  start();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch((err) => console.warn('Offline mode unavailable', err));
  }
}

boot();
