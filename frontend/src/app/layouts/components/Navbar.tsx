import { useEffect, useState } from 'react';
import { ThemeSwitcher } from '../../../shared/theme/ThemeSwitcher';
import { useTheme } from '../../../shared/theme/useTheme';

function formatDuration(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

// Mock running timer until the time-tracking feature is wired to the API.
function TimerPill() {
  const [seconds, setSeconds] = useState(1 * 3600 + 42 * 60 + 18);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface py-1 pr-1 pl-3">
      <span aria-hidden="true" className={`size-1.5 rounded-full ${running ? 'animate-pulse bg-danger motion-reduce:animate-none' : 'bg-muted'}`} />
      <span className="font-mono text-xs font-semibold tabular-nums" aria-live="off">{formatDuration(seconds)}</span>
      <button
        type="button"
        onClick={() => setRunning((r) => !r)}
        aria-label={running ? 'Tạm dừng ghi giờ' : 'Tiếp tục ghi giờ'}
        className="inline-flex size-6 items-center justify-center rounded-lg bg-tint text-accent transition-colors hover:bg-accent hover:text-on-accent focus-visible:outline-2 focus-visible:outline-accent"
      >
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
          {running ? <><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></> : <path d="M7 5v14l12-7L7 5Z" />}
        </svg>
      </button>
    </div>
  );
}

type NavbarProps = {
  title?: string;
  onMenuClick?: () => void;
};

export function Navbar({ title = 'Không gian cá nhân', onMenuClick }: NavbarProps) {
  const { theme, setTheme } = useTheme();
  const unread = 3;

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-canvas/85 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Mở menu"
        aria-controls="app-sidebar"
        className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-ink lg:hidden"
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>

      <p className="truncate text-sm text-muted">{title}</p>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <div className="hidden sm:block"><TimerPill /></div>
        <div className="hidden md:block"><ThemeSwitcher value={theme} onChange={setTheme} /></div>

        <a
          href="/notifications"
          aria-label={`Thông báo (${unread} chưa đọc)`}
          className="relative inline-flex size-9 items-center justify-center rounded-xl border border-line bg-surface text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z" /><path d="M10 20a2 2 0 0 0 4 0" />
          </svg>
          {unread > 0 && (
            <span className="absolute -top-1.5 -right-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold leading-4 text-canvas">{unread}</span>
          )}
        </a>

        <button
          type="button"
          aria-haspopup="menu"
          className="flex items-center gap-2.5 rounded-xl py-1 pr-1 pl-1 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="inline-flex size-8 items-center justify-center rounded-full bg-tint text-[11px] font-bold text-accent">AL</span>
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-sm font-semibold">An Linh</span>
            <span className="block text-[11px] text-muted">Product Designer</span>
          </span>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted"><path d="m9 6 6 6-6 6" /></svg>
        </button>
      </div>
    </header>
  );
}
