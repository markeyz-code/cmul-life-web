import { create } from 'zustand';
import type { AuthSession, PlayerProfile, PublicUser } from '@cmul/shared';
import { clearSession, readSession, writeSession } from '../lib/session';
import { API_BASE } from '../lib/api';

interface AuthState {
  user: PublicUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  setSession: (session: Pick<AuthSession, 'user' | 'accessToken' | 'refreshToken'>) => void;
  setUser: (user: PublicUser) => void;
  setProfile: (profile: PlayerProfile | null) => void;
  profile: PlayerProfile | null;
  logout: () => void;
  syncFromStorage: () => void;
}

const stored = readSession();

export const useAuthStore = create<AuthState>((set, get) => ({
  user: stored?.user ?? null,
  accessToken: stored?.accessToken ?? null,
  refreshToken: stored?.refreshToken ?? null,
  profile: null,
  setSession: (session) => {
    writeSession(session);
    set({ user: session.user, accessToken: session.accessToken, refreshToken: session.refreshToken });
  },
  setUser: (user) => {
    const current = readSession();
    if (current) writeSession({ ...current, user });
    set({ user });
  },
  setProfile: (profile) => set({ profile }),
  logout: () => {
    const state = get();
    if (!state.user && !state.accessToken) return;
    const current = readSession();
    if (current?.refreshToken) {
      void fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: current.refreshToken }),
        keepalive: true,
      }).catch(() => undefined);
    }
    set({ user: null, accessToken: null, refreshToken: null, profile: null });
    clearSession();
  },
  syncFromStorage: () => {
    const current = readSession();
    set({
      user: current?.user ?? null,
      accessToken: current?.accessToken ?? null,
      refreshToken: current?.refreshToken ?? null,
    });
  },
}));
