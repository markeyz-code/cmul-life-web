const PREFIX = 'cmul.portrait.v1';
const EVENT = 'cmul:portrait';

function key(userId: string): string {
  return `${PREFIX}.${userId}`;
}

export function readPortrait(userId?: string | null): string | null {
  if (!userId) return null;
  try {
    const value = window.localStorage.getItem(key(userId));
    if (!value) return null;
    if (!value.startsWith('data:image/jpeg') && !value.startsWith('data:image/webp')) return null;
    if (value.length > 420_000) return null;
    return value;
  } catch {
    return null;
  }
}

export function savePortrait(userId: string, dataUrl: string): void {
  window.localStorage.setItem(key(userId), dataUrl);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { userId } }));
}

export function removePortrait(userId: string): void {
  try {
    window.localStorage.removeItem(key(userId));
  } catch {
    /* storage may be unavailable; never block logout/deletion */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { userId } }));
}

export function onPortraitChange(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

export const PORTRAIT_NOTICE =
  'Optional and local-only. Your photo is cropped in this browser and saved in this device’s local storage. It is never uploaded to the CMUL Life API, included in multiplayer presence, or added to account exports. Use your own photo only; never upload a patient, staff member or anyone else’s face.';
