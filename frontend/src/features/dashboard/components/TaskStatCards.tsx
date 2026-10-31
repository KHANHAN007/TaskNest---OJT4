import type { TaskStat, TaskStatKey } from '../model/dashboard.types';

// Full class names are listed so Tailwind can detect them at build time.
const statConfig: Record<TaskStatKey, { label: string; href: string; tone: string; arrowHover: string }> = {
  in_progress: { label: 'Đang thực hiện', href: '/my-tasks?status=in_progress', tone: 'text-accent', arrowHover: 'group-hover:text-accent' },
  due_soon: { label: 'Sắp đến hạn', href: '/my-tasks?filter=due_soon', tone: 'text-warning', arrowHover: 'group-hover:text-warning' },
  overdue: { label: 'Quá hạn thực hiện', href: '/my-tasks?filter=overdue', tone: 'text-danger', arrowHover: 'group-hover:text-danger' },
  needs_review: { label: 'Cần duyệt', href: '/tasks-needing-review', tone: 'text-warning', arrowHover: 'group-hover:text-warning' },
  awaiting_review: { label: 'Chờ duyệt', href: '/my-tasks?status=awaiting_review', tone: 'text-review', arrowHover: 'group-hover:text-review' },
};

export function TaskStatCards({ stats }: { stats: TaskStat[] }) {
  return (
    <ul className="stats-grid dashboard-stats !mt-0 !mb-0">
      {stats.map((stat) => {
        const config = statConfig[stat.key];
        return (
          <li key={stat.key}>
            <a
              href={config.href}
              className="stat-card group h-full"
            >
              <span className="stat-top">
                <span className={`text-3xl font-bold tabular-nums ${config.tone}`}>{stat.count}</span>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`mt-1 text-muted transition group-hover:translate-x-0.5 ${config.arrowHover}`}>
                  <path d="M5 12h14m-5-5 5 5-5 5" />
                </svg>
              </span>
              <span className="mt-4 text-sm text-muted">{config.label}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
