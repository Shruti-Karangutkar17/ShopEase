'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useStore } from '@/context/StoreContext';

export function ThemeSync() {
  const pathname = usePathname();
  const { preferences, staffTheme } = useStore();
  const isStaffRoute = pathname?.startsWith('/staff');

  useEffect(() => {
    const mode = isStaffRoute ? staffTheme : preferences.theme;
    const root = document.documentElement;

    const applyMode = (isDark: boolean) => {
      if (isDark) root.classList.add('dark');
      else root.classList.remove('dark');
    };

    if (mode === 'dark') {
      applyMode(true);
    } else if (mode === 'light') {
      applyMode(false);
    } else {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      applyMode(mql.matches);
      const handler = (e: MediaQueryListEvent) => applyMode(e.matches);
      mql.addEventListener('change', handler);
      return () => mql.removeEventListener('change', handler);
    }
  }, [isStaffRoute, staffTheme, preferences.theme]);

  useEffect(() => {
    if (isStaffRoute) return;
    const root = document.documentElement;
    root.style.fontSize =
      preferences.fontSize === 'sm' ? '14px' : preferences.fontSize === 'lg' ? '17px' : '16px';
    return () => {
      root.style.fontSize = '16px';
    };
  }, [isStaffRoute, preferences.fontSize]);

  return null;
}
