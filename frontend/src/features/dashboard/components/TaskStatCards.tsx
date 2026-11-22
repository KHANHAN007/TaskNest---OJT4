import type { TaskStat, TaskStatKey } from '../model/dashboard.types';

// Full class names are listed so Tailwind can detect them at build time.
const statConfig: Record<TaskStatKey, { label: string; href: string; tone: string }> = {
  in_progress: { label: 'Đang thực hiện', href: '/my-tasks?scope=active&status=in_progress', tone: 'text-accent' },
  due_soon: { label: 'Sắp đến hạn', href: '/my-tasks?scope=active&filter=due_soon', tone: 'text-warning' },
  overdue: { label: 'Quá hạn thực hiện', href: '/my-tasks?scope=active&filter=overdue', tone: 'text-danger' },
  needs_review: { label: 'Cần duyệt', href: '/tasks-needing-review', tone: 'text-warning' },
  awaiting_review: { label: 'Chờ duyệt', href: '/my-tasks?scope=active&status=awaiting_review', tone: 'text-review' },
};

export function TaskStatCards({ stats }: { stats: TaskStat[] }) {
  const max = Math.max(1, ...stats.map(stat => stat.count));
  return (
    <figure className="mt-1 rounded-xl border border-line bg-panel/40 px-4 py-4">
      <figcaption className="mb-3">
        <h2 className="text-sm font-semibold">Khối lượng công việc</h2>
        <p className="mt-1 text-xs text-muted">Một nhiệm vụ có thể thuộc nhiều nhóm.</p>
      </figcaption>
      <ul className="grid gap-1">
        {stats.map((stat) => {
          const config = statConfig[stat.key];
          return (
            <li key={stat.key}>
              <a
                href={config.href}
                className="grid grid-cols-[minmax(6.25rem,1fr)_minmax(2rem,2fr)_1.5rem] items-center gap-3 rounded-lg px-2 py-2 hover:bg-field focus-visible:outline-2 focus-visible:outline-accent sm:grid-cols-[11rem_minmax(2rem,1fr)_2rem]"
              >
                <span className="text-sm font-medium text-ink">{config.label}</span>
                <span aria-hidden="true" className={`h-2.5 overflow-hidden rounded-full bg-field ${config.tone}`}>
                  <span className="block h-full rounded-full bg-current" style={{ width: `${(stat.count / max) * 100}%` }} />
                </span>
                <span className={`text-right text-sm font-bold tabular-nums ${config.tone}`}>{stat.count}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
