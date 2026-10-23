import { useEffect, useState } from 'react';
export type Theme = 'light' | 'dark' | 'system';
function initial(): Theme {
  try {
    const saved = localStorage.getItem('tasknest-theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  } catch { /* Storage can be blocked; theme still works for this session. */ }
  return 'system';
}
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initial);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'system' && media.matches));
    apply(); media.addEventListener('change', apply);
    try { localStorage.setItem('tasknest-theme', theme); } catch { /* Session-only fallback. */ }
    return () => media.removeEventListener('change', apply);
  }, [theme]);
  return { theme, setTheme };
}
