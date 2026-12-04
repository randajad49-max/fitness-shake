// Voice, beep and vibration. Every call is safe on phones without these features.
let voiceOn = true;
let vibrationOn = true;
let ruVoice = null;
let audioCtx = null;

function findVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  ruVoice = voices.find((v) => v.lang?.toLowerCase().startsWith('ru')) || null;
  return ruVoice;
}

export function configure({ voice = true, vibration = true } = {}) {
  voiceOn = voice;
  vibrationOn = vibration;
  if ('speechSynthesis' in window) {
    findVoice();
    window.speechSynthesis.addEventListener?.('voiceschanged', findVoice);
  }
}

export const hasRussianVoice = () => !!(ruVoice || findVoice());

export function say(text) {
  if (!voiceOn || !text) return;
  try {
    if (!hasRussianVoice()) { beep(); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ru-RU';
    u.voice = ruVoice;
    u.rate = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch {
    beep();
  }
}

export function beep(freq = 880, ms = 150) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.08;
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + ms / 1000);
  } catch {
    // no audio on this device — vibration and screen still work
  }
}

export function buzz(pattern = 200) {
  if (!vibrationOn) return;
  try { navigator.vibrate?.(pattern); } catch { /* not supported */ }
}

export function stopVoice() {
  try { window.speechSynthesis?.cancel(); } catch { /* not supported */ }
}
