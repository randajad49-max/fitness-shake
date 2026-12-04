// Keeps the screen on during a workout (Screen Wake Lock API), when the phone supports it.
let lock = null;
let wanted = false;

async function acquire() {
  try {
    if ('wakeLock' in navigator && document.visibilityState === 'visible') {
      lock = await navigator.wakeLock.request('screen');
    }
  } catch {
    lock = null; // battery saver or unsupported: the workout still works
  }
}

function onVisible() {
  if (wanted && document.visibilityState === 'visible') acquire();
}

export async function keepAwake() {
  wanted = true;
  document.addEventListener('visibilitychange', onVisible);
  await acquire();
}

export async function release() {
  wanted = false;
  document.removeEventListener('visibilitychange', onVisible);
  try { await lock?.release(); } catch { /* already released */ }
  lock = null;
}
