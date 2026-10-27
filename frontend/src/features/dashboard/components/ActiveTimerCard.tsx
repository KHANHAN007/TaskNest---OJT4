import type { ActiveTimer } from '../model/dashboard.types';

function formatDuration(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

type ActiveTimerCardProps = {
  timer: ActiveTimer;
  onStop?: () => void;
};

export function ActiveTimerCard({ timer, onStop }: ActiveTimerCardProps) {
  const ratio = timer.estimateSeconds > 0 ? Math.min(timer.elapsedSeconds / timer.estimateSeconds, 1) : 0;
  const estimateHours = Math.round(timer.estimateSeconds / 3600);

  return (
    <section
      aria-label="Đang ghi giờ"
      className="relative overflow-hidden rounded-2xl bg-accent px-5 py-4 text-on-accent sm:px-6"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-white/15 blur-2xl" />
      <div className="relative flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
            <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
          </svg>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] opacity-75">Đang ghi giờ · {timer.taskCode}</p>
            <p className="mt-1 truncate text-sm font-bold sm:text-base">{timer.taskTitle}</p>
            <p className="mt-0.5 text-xs opacity-75">{timer.projectName}</p>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <div className="text-right">
            <p className="font-mono text-xl font-bold tabular-nums">{formatDuration(timer.elapsedSeconds)}</p>
            <p className="text-[11px] opacity-75">đã dùng / {estimateHours} giờ ước tính</p>
          </div>
          <div
            role="progressbar"
            aria-label="Thời gian đã dùng so với ước tính"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(ratio * 100)}
            className="hidden h-1.5 w-28 overflow-hidden rounded-full bg-on-accent/20 sm:block lg:w-36"
          >
            <div className="h-full rounded-full bg-on-accent" style={{ width: `${ratio * 100}%` }} />
          </div>
        </div>

        <button
          type="button"
          onClick={onStop}
          className="ml-auto inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors hover:bg-on-accent/10 focus-visible:outline-2 focus-visible:outline-on-accent"
        >
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
          Dừng
        </button>
      </div>
    </section>
  );
}
