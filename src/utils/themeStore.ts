import { useEffect, useState } from 'react';

export type ThemeMode = 'Light' | 'Dark';

const THEME_STORAGE_KEY = 'tl_theme_mode_v1';
const THEME_EVENT_NAME = 'tl-theme-change';

export function getStoredThemeMode(): ThemeMode {
  if (typeof window === 'undefined') return 'Light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'Dark') return 'Dark';
  } catch {
    // ignore storage restrictions
  }
  return 'Light';
}

export function applyThemeMode(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  // Suppress transitions for 1 paint frame to prevent Chromium stale/mid-transition
  // custom-property colors on <button> elements when toggling Light <-> Dark.
  root.classList.add('theme-switching');
  root.setAttribute('data-theme', mode);

  // Force synchronous style recalculation & repaint before restoring transitions
  void root.offsetHeight;
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      root.classList.remove('theme-switching');
    });
  });

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent<ThemeMode>(THEME_EVENT_NAME, { detail: mode }));
}

export function useThemeMode() {
  const [mode, setMode] = useState<ThemeMode>(() => getStoredThemeMode());

  useEffect(() => {
    // Ensure html[data-theme] is always explicitly populated ("Light" or "Dark")
    const current = getStoredThemeMode();
    if (document.documentElement.getAttribute('data-theme') !== current) {
      document.documentElement.setAttribute('data-theme', current);
    }

    const sync = () => setMode(getStoredThemeMode());
    const onCustom = (e: Event) => {
      const custom = e as CustomEvent<ThemeMode>;
      if (custom.detail === 'Dark' || custom.detail === 'Light') {
        setMode(custom.detail);
      } else {
        sync();
      }
    };
    window.addEventListener(THEME_EVENT_NAME, onCustom);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(THEME_EVENT_NAME, onCustom);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggle = () => {
    const next: ThemeMode = mode === 'Dark' ? 'Light' : 'Dark';
    applyThemeMode(next);
    setMode(next);
  };

  const set = (next: ThemeMode) => {
    applyThemeMode(next);
    setMode(next);
  };

  return { mode, isDark: mode === 'Dark', toggle, set };
}
