// App data: profile, progress, sessions, meta. Kept in memory and saved to IndexedDB.
import * as db from './db.js';

export function defaultProfile() {
  return {
    onboarded: false,
    health: { joints: false, pressure: false, pelvic: false, osteo: false, heart: false },
    equipment: { mat: true, miniBand: false, longBand: false, dumbbells: [] },
    anchors: [],
    bigDays: [1, 4],
    voice: true,
    vibration: true,
    reminders: false,
  };
}

export const defaultProgress = () => ({ levels: {}, history: [] });
export const defaultMeta = () => ({ focusIdx: 0, recent: [], lastBackupAt: null });

export const state = { profile: defaultProfile(), progress: defaultProgress(), sessions: [], meta: defaultMeta() };

export async function loadAll() {
  const [profile, progress, sessions, meta] = await Promise.all(
    ['profile', 'progress', 'sessions', 'meta'].map((k) => db.get(k)),
  );
  state.profile = { ...defaultProfile(), ...(profile || {}) };
  state.progress = { ...defaultProgress(), ...(progress || {}) };
  state.sessions = sessions || [];
  state.meta = { ...defaultMeta(), ...(meta || {}) };
  return state;
}

// Memory changes only after the phone has stored the data, so a failed save never shows as saved.
export async function saveProfile(profile = state.profile) {
  await db.set('profile', profile);
  state.profile = profile;
}

export async function saveProgress(progress = state.progress) {
  await db.set('progress', progress);
  state.progress = progress;
}

export async function addSession(session) {
  const sessions = [...state.sessions, session];
  await db.set('sessions', sessions);
  state.sessions = sessions;
}

export async function saveMeta(meta = state.meta) {
  await db.set('meta', meta);
  state.meta = meta;
}

export async function replaceAll(data) {
  const next = {
    profile: { ...defaultProfile(), ...data.profile },
    progress: { ...defaultProgress(), ...data.progress },
    sessions: data.sessions,
    meta: { ...defaultMeta(), ...data.meta },
  };
  await db.setMany(next);
  Object.assign(state, next);
}

export async function resetAll() {
  await Promise.all(['profile', 'progress', 'sessions', 'meta'].map((k) => db.del(k)));
  state.profile = defaultProfile();
  state.progress = defaultProgress();
  state.sessions = [];
  state.meta = defaultMeta();
}

export function snapshot() {
  return { profile: state.profile, progress: state.progress, sessions: state.sessions, meta: state.meta };
}
