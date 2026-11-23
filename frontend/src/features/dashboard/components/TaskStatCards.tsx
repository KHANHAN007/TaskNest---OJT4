import { Icon, type IconName } from '../../../shared/ui/Icon';
import type { TaskStat, TaskStatKey } from '../model/dashboard.types';

// Full class names are listed so Tailwind can detect them at build time.
const statConfig: Record<TaskStatKey, { label: string; href: string; tone: string; icon: IconName }> = {
  in_progress: { label: 'Đang thực hiện', href: '/my-tasks?scope=active&status=in_progress', tone: 'text-accent', icon: 'play' },
  due_soon: { label: 'Sắp đến hạn', href: '/my-tasks?scope=active&filter=due_soon', tone: 'text-warning', icon: 'calendar' },
  overdue: { label: 'Quá hạn thực hiện', href: '/my-tasks?scope=active&filter=overdue', tone: 'text-danger', icon: 'alert' },
  needs_review: { label: 'Cần duyệt', href: '/tasks-needing-review', tone: 'text-warning', icon: 'inbox' },
  awaiting_review: { label: 'Chờ duyệt', href: '/my-tasks?scope=active&status=awaiting_review', tone: 'text-review', icon: 'clock' },
};

export function TaskStatCards({ stats }: { stats: TaskStat[] }) {
  return (
    <ul aria-label="Chỉ số công việc" className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      {stats.map(({ key, count }) => {
        const { label, href, tone, icon } = statConfig[key];
        return (
          <li key={key} className={key === 'needs_review' ? 'col-span-2 lg:col-span-1' : ''}>
            <a href={href} className="group block h-full rounded-2xl border border-line bg-surface p-4 shadow-panel hover:border-accent/60 focus-visible:outline-2 focus-visible:outline-accent">
              <span className={`inline-grid size-9 place-items-center rounded-xl bg-panel ${tone}`}><Icon name={icon} /></span>
              <span className="mt-3 flex items-center justify-between gap-2">
                <strong className="text-3xl font-bold leading-none tabular-nums">{count}</strong>
                <span className="text-muted group-hover:text-accent" aria-hidden="true">→</span>
              </span>
              <span className="mt-2 block text-xs font-semibold text-muted sm:text-sm">{label}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
