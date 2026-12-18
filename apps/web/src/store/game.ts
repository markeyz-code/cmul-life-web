import { create } from 'zustand';
import type { MapData, PlayerProfile } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { useAuthStore } from './auth';

interface GameState {
  profile: PlayerProfile | null;
  map: MapData | null;
  loading: boolean;
  loaded: boolean;
  needsOnboarding: boolean;
  error: string | null;
  currentZoneId: string | null;
  targetZoneId: string | null;
  setProfile: (profile: PlayerProfile) => void;
  setCurrentZone: (zoneId: string | null) => void;
  setTargetZone: (zoneId: string | null) => void;
  loadAll: (force?: boolean) => Promise<void>;
  refreshProfile: () => Promise<PlayerProfile | null>;
  reset: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  profile: null,
  map: null,
  loading: false,
  loaded: false,
  needsOnboarding: false,
  error: null,
  currentZoneId: null,
  targetZoneId: null,
  setProfile: (profile) => {
    set({ profile });
    useAuthStore.getState().setProfile(profile);
    document.body.classList.toggle('low-bandwidth', profile.settings.lowBandwidth);
    document.body.classList.toggle('reduce-motion', profile.settings.reduceMotion);
  },
  setCurrentZone: (currentZoneId) => set({ currentZoneId }),
  setTargetZone: (targetZoneId) => set({ targetZoneId }),
  loadAll: async (force = false) => {
    if ((get().loaded || get().loading) && !force) return;
    set({ loading: true, error: null });
    try {
      const [profileResult, map] = await Promise.all([
        api.get<PlayerProfile>('/game/profile').catch((error) => {
          if (error?.status === 404) return null;
          throw error;
        }),
        api.get<MapData>('/content/map'),
      ]);
      if (!profileResult) {
        set({ profile: null, map, loaded: true, loading: false, needsOnboarding: true });
        return;
      }
      set({
        profile: profileResult,
        map,
        loaded: true,
        loading: false,
        needsOnboarding: false,
        currentZoneId: get().currentZoneId ?? nearestZone(map, profileResult),
      });
      useAuthStore.getState().setProfile(profileResult);
      document.body.classList.toggle('low-bandwidth', profileResult.settings.lowBandwidth);
      document.body.classList.toggle('reduce-motion', profileResult.settings.reduceMotion);
    } catch (error) {
      set({ loading: false, error: errorMessage(error) });
    }
  },
  refreshProfile: async () => {
    try {
      const profile = await api.get<PlayerProfile>('/game/profile');
      get().setProfile(profile);
      return profile;
    } catch {
      return null;
    }
  },
  reset: () =>
    set({
      profile: null,
      map: null,
      loaded: false,
      loading: false,
      needsOnboarding: false,
      currentZoneId: null,
      targetZoneId: null,
      error: null,
    }),
}));

function nearestZone(map: MapData, profile: PlayerProfile | null): string | null {
  void profile;
  return map.locations.find((zone) => zone.id === 'main-gate')?.id ?? map.locations[0]?.id ?? null;
}
