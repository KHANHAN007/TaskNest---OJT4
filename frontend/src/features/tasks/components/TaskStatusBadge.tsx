import type { TaskPriority, TaskStatus } from '../model/task.types';

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  switch (status) {
    case 'TODO':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-500/25 bg-slate-500/10 px-2.5 py-0.5 text-xs font-semibold text-slate-400">
          <span className="size-1.5 rounded-full bg-slate-400" />
          Chưa bắt đầu
        </span>
      );
    case 'IN_PROGRESS':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-500 dark:text-amber-400">
          <span className="size-1.5 rounded-full bg-amber-500" />
          Đang thực hiện
        </span>
      );
    case 'REVIEW':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/25 bg-purple-500/10 px-2.5 py-0.5 text-xs font-semibold text-purple-400">
          <span className="size-1.5 rounded-full bg-purple-400" />
          Chờ duyệt
        </span>
      );
    case 'DONE':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-500 dark:text-emerald-400">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          Hoàn thành
        </span>
      );
    case 'CANCELLED':
      return (
        <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">
          Đã hủy
        </span>
      );
    case 'BLOCKED':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-400">
          <span className="size-1.5 rounded-full bg-rose-500" />
          Bị chặn
        </span>
      );
  }
}

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  switch (priority) {
    case 'LOW':
      return <span className="text-xs text-muted">Thấp</span>;
    case 'MEDIUM':
      return <span className="text-xs text-ink/80">Trung bình</span>;
    case 'HIGH':
      return (
        <span className="text-xs font-medium text-amber-500 dark:text-amber-400">
          Cao
        </span>
      );
    case 'URGENT':
      return <span className="text-xs font-bold text-rose-500">Khẩn cấp</span>;
  }
}
