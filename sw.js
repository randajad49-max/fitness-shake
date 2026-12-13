// Service worker: offline app shell + font caching.
// Bump VERSION when the list of files changes.
const VERSION = 'shake-v9';
const NETWORK_WAIT_MS = 3000;
const FONT_CACHE = 'shake-fonts-2'; // renamed with the font switch, so the old fonts get removed
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800;900&display=swap';

const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
  'js/app.js',
  'js/router.js',
  'js/db.js',
  'js/state.js',
  'js/ui/dom.js',
  'js/ui/figure.js',
  'js/ui/art.js',
  'js/ui/forms.js',
  'js/ui/install.js',
  'js/ui/onboarding.js',
  'js/ui/today.js',
  'js/ui/precheck.js',
  'js/ui/player.js',
  'js/ui/finish.js',
  'js/ui/progress.js',
  'js/ui/settings.js',
  'js/ui/routine-editor.js',
  'js/ui/chart.js',
  'js/ui/home/save.js',
  'js/ui/home/water.js',
  'js/ui/home/activities.js',
  'js/ui/home/week.js',
  'js/ui/home/routine.js',
  'js/ui/home/feel.js',
  'js/logic/dates.js',
  'js/logic/streak.js',
  'js/logic/checkin.js',
  'js/logic/health.js',
  'js/logic/backup.js',
  'js/logic/phrase.js',
  'js/logic/progression.js',
  'js/logic/builder.js',
  'js/logic/routine.js',
  'js/logic/guard.js',
  'js/logic/days.js',
  'js/logic/body.js',
  'js/data/routine.js',
  'js/data/exercises.js',
  'js/data/poses.js',
  'js/data/phrases.js',
  'js/player/engine.js',
  'js/player/voice.js',
  'js/player/wake.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => saveFonts())
      .then(() => self.skipWaiting()),
  );
});

// Save the fonts on the first launch, so the app looks right offline from day one.
// A failure here (no internet) is fine: fonts are then saved on first use.
async function saveFonts() {
  try {
    const cache = await caches.open(FONT_CACHE);
    if (await cache.match(FONT_CSS)) return;
    const css = await fetch(FONT_CSS);
    if (!css.ok) return;
    const text = await css.clone().text();
    const files = [...text.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map((m) => m[1]);
    await cache.addAll(files);
    await cache.put(FONT_CSS, css);
  } catch {
    // offline during install — runtime caching still covers fonts
  }
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== FONT_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(cacheFirst(req, FONT_CACHE));
    return;
  }
  if (url.origin === self.location.origin) {
    event.respondWith(networkFirst(req));
  }
});

// Fresh files when online (updates arrive at once), saved copy when offline.
// Saved copies are keyed by the address without "?…", so an old copy
// saved under some query can never stand in for the current file.
async function networkFirst(req) {
  const cache = await caches.open(VERSION);
  const url = new URL(req.url);
  url.search = '';
  const key = req.mode === 'navigate' ? 'index.html' : url.href;
  const network = fetch(req).then((res) => {
    if (res.ok) cache.put(key, res.clone());
    return res;
  });
  network.catch(() => {}); // handled below; avoids an "unhandled rejection" warning
  // Weak signal: after a short wait use the saved copy instead of a blank screen.
  const slow = new Promise((resolve) => setTimeout(resolve, NETWORK_WAIT_MS, 'slow'));
  try {
    const first = await Promise.race([network, slow]);
    if (first !== 'slow') return first;
    const hit = await cache.match(key);
    return hit || await network;
  } catch {
    const hit = await cache.match(key);
    if (hit) return hit;
    if (req.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
    return Response.error();
  }
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
    return res;
  } catch {
    return new Response('', { status: 504 });
  }
}
