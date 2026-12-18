import { useEffect, useState } from 'react';
import { onPortraitChange, readPortrait } from '../lib/portrait';

export function useLocalPortrait(userId?: string | null): string | null {
  const [portrait, setPortrait] = useState<string | null>(() => readPortrait(userId));

  useEffect(() => {
    const refresh = () => setPortrait(readPortrait(userId));
    refresh();
    return onPortraitChange(refresh);
  }, [userId]);

  return portrait;
}
