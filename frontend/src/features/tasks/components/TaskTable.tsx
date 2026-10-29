import { useState } from 'react';
import type { Task } from '../model/task.types';
import { TaskPriorityBadge, TaskStatusBadge } from './TaskStatusBadge';

export interface TaskTableProps {
  tasks: Task[];
  onOpenCreateModal?: () => void;
  initialStatus?: string;
  hideToolbar?: boolean;
}

export function TaskTable({
  tasks,
  onOpenCreateModal,
  initialStatus = 'ALL',
  hideToolbar = false,
}: TaskTableProps) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>(initialStatus);

  const filteredTasks = hideToolbar
    ? tasks
    : tasks.filter((task) => {
        const matchesSearch =
          task.title.toLowerCase().includes(search.toLowerCase()) ||
          task.code.toLowerCase().includes(search.toLowerCase());
        const matchesStatus =
          filterStatus === 'ALL' || task.status === filterStatus;
        return matchesSearch && matchesStatus;
      });

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar (only shown if not embedded with external toolbar) */}
      {!hideToolbar && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Left search */}
          <div className="relative flex-1 sm:max-w-xs">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Tìm nhiệm vụ"
              placeholder="Tìm theo tên hoặc mã..."
              className="w-full rounded-xl border border-line bg-surface py-2 pr-4 pl-9 text-xs text-ink placeholder:text-muted/60 focus:border-accent focus:outline-hidden"
            />
            <svg
              className="absolute left-3 top-2.5 size-4 text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          {/* Right filter controls and create button */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Lọc trạng thái nhiệm vụ"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium text-muted focus:border-accent focus:outline-hidden"
            >
              <option value="ALL">Trạng thái: Tất cả</option>
              <option value="TODO">Chưa bắt đầu</option>
              <option value="IN_PROGRESS">Đang thực hiện</option>
              <option value="REVIEW">Chờ duyệt</option>
              <option value="DONE">Hoàn thành</option>
              <option value="BLOCKED">Bị chặn</option>
            </select>

            {onOpenCreateModal && (
              <button
                type="button"
                onClick={onOpenCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-on-accent shadow-xs transition hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-accent"
              >
                <svg
                  className="size-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2.5"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4.5v15m7.5-7.5h-15"
                  />
                </svg>
                Tạo nhiệm vụ
              </button>
            )}
          </div>
        </div>
      )}

      {/* Task List Table */}
      <div className="overflow-hidden rounded-2xl border border-line bg-surface/70 shadow-xs backdrop-blur-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-line bg-panel/50 text-muted">
                <th className="py-3 px-4 font-semibold">Nhiệm vụ</th>
                <th className="py-3 px-4 font-semibold">Người phụ trách</th>
                <th className="py-3 px-4 font-semibold">Trạng thái</th>
                <th className="py-3 px-4 font-semibold">Ưu tiên</th>
                <th className="py-3 px-4 font-semibold">Deadline</th>
                <th className="py-3 px-4 font-semibold">Ước tính</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {filteredTasks.length > 0 ? (
                filteredTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="group transition-colors hover:bg-surface/50"
                  >
                    {/* Task Title & Code */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[11px] font-semibold text-muted">
                          {task.code}
                        </span>
                        <span className="font-medium text-ink group-hover:text-accent">
                          {task.title}
                        </span>
                      </div>
                    </td>

                    {/* Assignee */}
                    <td className="py-3 px-4 text-ink/90">
                      <div className="flex items-center gap-2">
                        <span className="flex size-6 items-center justify-center rounded-full bg-tint text-[10px] font-bold text-accent">
                          {task.assignee.avatarText || 'U'}
                        </span>
                        <span>{task.assignee.name}</span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <TaskStatusBadge status={task.status} />
                    </td>

                    {/* Priority */}
                    <td className="py-3 px-4">
                      <TaskPriorityBadge priority={task.priority} />
                    </td>

                    {/* Deadline */}
                    <td className="py-3 px-4 text-muted">
                      {task.deadline || '—'}
                    </td>

                    {/* Estimated Hours */}
                    <td className="py-3 px-4 text-muted">
                      <span className="font-medium text-ink">
                        {task.estimatedHours}h
                      </span>
                      {task.spentHours !== undefined && (
                        <span className="text-[11px] text-muted">
                          {' '}
                          / {task.spentHours}h
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted">
                    Không tìm thấy nhiệm vụ nào phù hợp với bộ lọc.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
