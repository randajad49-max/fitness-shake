// App data: profile, progress, sessions, meta. Kept in memory and saved to IndexedDB.
import * as db from './db.js';
import { migrateProfile } from './logic/routine.js';
import { WATER_DEFAULT_GOAL } from './data/routine.js';

const KEYS = ['profile', 'progress', 'sessions', 'meta', 'days', 'body'];

export function defaultProfile() {
  return {
    onboarded: false,
    health: { joints: false, pressure: false, pelvic: false, osteo: false, heart: false },
    equipment: { mat: true, miniBand: false, longBand: false, dumbbells: [] },
    anchors: [],
    routine: [],
    waterGoal: WATER_DEFAULT_GOAL,
    bigDays: [1, 4],
    voice: true,
    vibration: true,
    reminders: false,
  };
}

export const defaultProgress = () => ({ levels: {}, history: [] });
export const defaultMeta = () => ({ focusIdx: 0, recent: [], lastBackupAt: null });

export const state = { profile: defaultProfile(), progress: defaultProgress(), sessions: [], meta: defaultMeta(), days: {}, body: [] };

export async function loadAll() {
  const [profile, progress, sessions, meta, days, body] = await Promise.all(KEYS.map((k) => db.get(k)));
  // Version 1 kept "anchors" only: they move into the routine once, and the result is stored.
  const migrated = profile ? migrateProfile(profile) : { profile: null, changed: false };
  if (migrated.changed) await db.set('profile', migrated.profile);
  state.profile = { ...defaultProfile(), ...(migrated.profile || {}) };
  state.progress = { ...defaultProgress(), ...(progress || {}) };
  state.sessions = sessions || [];
  state.meta = { ...defaultMeta(), ...(meta || {}) };
  state.days = days || {};
  state.body = body || [];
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

export async function saveDays(days) {
  await db.set('days', days);
  state.days = days;
}

export async function saveBody(body) {
  await db.set('body', body);
  state.body = body;
}

export async function replaceAll(data) {
  const next = {
    profile: { ...defaultProfile(), ...migrateProfile(data.profile).profile },
    progress: { ...defaultProgress(), ...data.progress },
    sessions: data.sessions,
    meta: { ...defaultMeta(), ...data.meta },
    days: data.days || {},
    body: data.body || [],
  };
  await db.setMany(next);
  Object.assign(state, next);
}

export async function resetAll() {
  await Promise.all(KEYS.map((k) => db.del(k)));
  state.profile = defaultProfile();
  state.progress = defaultProgress();
  state.sessions = [];
  state.meta = defaultMeta();
  state.days = {};
  state.body = [];
}

export function snapshot() {
  return { profile: state.profile, progress: state.progress, sessions: state.sessions, meta: state.meta, days: state.days, body: state.body };
}
