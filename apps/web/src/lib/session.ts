import type { PublicUser } from '@cmul/shared';

export interface StoredSession {
  user: PublicUser;
  accessToken: string;
  refreshToken: string;
}

const KEY = 'cmul-life.session.v1';

export function readSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (!parsed?.accessToken || !parsed?.refreshToken || !parsed?.user) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeSession(session: StoredSession): void {
  localStorage.setItem(KEY, JSON.stringify(session));
  window.dispatchEvent(new CustomEvent('cmul:session', { detail: session }));
}

export function updateTokens(accessToken: string, refreshToken: string): StoredSession | null {
  const current = readSession();
  if (!current) return null;
  const next = { ...current, accessToken, refreshToken };
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent('cmul:session', { detail: next }));
  return next;
}

export function clearSession(): void {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent('cmul:logout'));
}

export function updateStoredUser(user: PublicUser): void {
  const current = readSession();
  if (!current) return;
  localStorage.setItem(KEY, JSON.stringify({ ...current, user }));
}

export const AUTH_EVENT = 'cmul:session';
export const LOGOUT_EVENT = 'cmul:logout';
