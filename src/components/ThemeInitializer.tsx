'use client';

import { useEffect } from 'react';
import { loadGlobalTheme } from '@/lib/globalTheme';

/**
 * Ensures the active global theme (and session-restart random theme rotation)
 * is applied on every route—even when entering directly via a deep link.
 */
export function ThemeInitializer() {
  useEffect(() => {
    loadGlobalTheme('clinical-sage');
  }, []);

  return null;
}
