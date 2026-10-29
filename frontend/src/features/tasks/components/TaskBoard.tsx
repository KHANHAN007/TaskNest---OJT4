import { useState, type DragEvent } from 'react';
import type { Task, TaskPriority, TaskStatus } from '../model/task.types';
import { TaskTable } from './TaskTable';

export interface TaskBoardProps {
  tasks: Task[];
  initialStatus?: TaskStatus | 'ALL';
  onOpenCreateModal?: (status?: TaskStatus) => void;
  onUpdateTaskStatus?: (taskId: string, newStatus: TaskStatus) => void;
  onSelectTask?: (task: Task) => void;
}

const COLUMNS: {
  key: TaskStatus;
  label: string;
  dotColor: string;
  textColor: string;
}[] = [
  { key: 'TODO', label: 'Chưa bắt đầu', dotColor: 'bg-slate-400', textColor: 'text-slate-300' },
  { key: 'IN_PROGRESS', label: 'Đang thực hiện', dotColor: 'bg-sky-400', textColor: 'text-sky-300' },
  { key: 'REVIEW', label: 'Chờ duyệt', dotColor: 'bg-violet-400', textColor: 'text-violet-300' },
  { key: 'DONE', label: 'Hoàn thành', dotColor: 'bg-emerald-400', textColor: 'text-emerald-300' },
];

export function TaskBoard({
  tasks,
  initialStatus = 'ALL',
  onOpenCreateModal,
  onUpdateTaskStatus,
  onSelectTask,
}: TaskBoardProps) {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [search, setSearch] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus);
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [deadlineFilter, setDeadlineFilter] = useState<string>('ALL');
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);

  // Extract unique assignees from tasks for the filter
  const assignees = [
    ...new Map(tasks.map((t) => [t.assignee.id, t.assignee])).values(),
  ];

  // Filter tasks based on search & filters
  const filteredTasks = tasks.filter((task) => {
    // 1. Search text
    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        task.title.toLowerCase().includes(q) ||
        task.code.toLowerCase().includes(q);
      if (!match) return false;
    }
    // 2. Assignee filter
    if (assigneeFilter !== 'ALL' && task.assignee.id !== assigneeFilter) {
      return false;
    }
    // 3. Status filter
    if (statusFilter !== 'ALL' && task.status !== statusFilter) {
      return false;
    }
    // 4. Priority filter
    if (priorityFilter !== 'ALL' && task.priority !== priorityFilter) {
      return false;
    }
    // 5. Deadline filter
    if (deadlineFilter === 'TODAY') {
      if (!task.deadline?.includes('Hôm nay')) return false;
    }
    return true;
  });

  // For Kanban columns, we do not show CANCELLED tasks unless statusFilter === 'CANCELLED'
  const kanbanFilteredTasks = filteredTasks.filter(
    (t) => t.status !== 'CANCELLED',
  );

  // Drag and drop handlers
  const handleDragStart = (e: DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    setDraggingTaskId(taskId);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: DragEvent, columnStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggingTaskId;
    if (taskId && onUpdateTaskStatus) {
      onUpdateTaskStatus(taskId, columnStatus);
    }
    setDraggingTaskId(null);
  };

  // Helper for Priority styling
  const renderPriorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case 'URGENT':
      case 'HIGH':
        return (
          <span className="inline-flex items-center rounded-md border border-rose-500/25 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-400">
            Cao
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="inline-flex items-center rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
            Trung bình
          </span>
        );
      case 'LOW':
      default:
        return (
          <span className="inline-flex items-center rounded-md border border-slate-500/25 bg-slate-500/10 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
            Thấp
          </span>
        );
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* 1. Header Row: Title & Create Task Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Nhiệm vụ
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            {tasks.length} nhiệm vụ trong dự án
          </p>
        </div>

        {onOpenCreateModal && (
          <button
            type="button"
            onClick={() => onOpenCreateModal()}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-on-accent shadow-xs transition hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-accent"
          >
            <svg
              className="size-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Tạo nhiệm vụ
          </button>
        )}
      </div>

      {/* 2. Filter & View Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 pb-3 dark:border-[#22293d]">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          {/* Search Input */}
          <div className="relative min-w-[220px] max-w-xs flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên hoặc mã..."
              aria-label="Tìm kiếm nhiệm vụ"
              className="w-full rounded-xl border border-line bg-surface/90 py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-muted/60 transition focus:border-accent focus:outline-hidden dark:bg-[#151a27] dark:border-[#22293d]"
            />
            <svg
              className="absolute left-2.5 top-2 size-3.5 text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Filter: Người phụ trách */}
          <div className="relative">
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              aria-label="Lọc người phụ trách"
              className="rounded-xl border border-line bg-surface/90 px-3 py-1.5 text-xs font-medium text-muted transition hover:border-accent/40 focus:border-accent focus:outline-hidden dark:bg-[#151a27] dark:border-[#22293d]"
            >
              <option value="ALL">👤 Người phụ trách</option>
              {assignees.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Filter: Trạng thái */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Lọc trạng thái"
              className="rounded-xl border border-line bg-surface/90 px-3 py-1.5 text-xs font-medium text-muted transition hover:border-accent/40 focus:border-accent focus:outline-hidden dark:bg-[#151a27] dark:border-[#22293d]"
            >
              <option value="ALL">Trạng thái</option>
              <option value="TODO">Chưa bắt đầu</option>
              <option value="IN_PROGRESS">Đang thực hiện</option>
              <option value="REVIEW">Chờ duyệt</option>
              <option value="DONE">Hoàn thành</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>
          </div>

          {/* Filter: Ưu tiên */}
          <div className="relative">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Lọc độ ưu tiên"
              className="rounded-xl border border-line bg-surface/90 px-3 py-1.5 text-xs font-medium text-muted transition hover:border-accent/40 focus:border-accent focus:outline-hidden dark:bg-[#151a27] dark:border-[#22293d]"
            >
              <option value="ALL">Ưu tiên</option>
              <option value="HIGH">Cao</option>
              <option value="MEDIUM">Trung bình</option>
              <option value="LOW">Thấp</option>
            </select>
          </div>

          {/* Filter: Deadline */}
          <div className="relative">
            <select
              value={deadlineFilter}
              onChange={(e) => setDeadlineFilter(e.target.value)}
              aria-label="Lọc hạn chót"
              className="rounded-xl border border-line bg-surface/90 px-3 py-1.5 text-xs font-medium text-muted transition hover:border-accent/40 focus:border-accent focus:outline-hidden dark:bg-[#151a27] dark:border-[#22293d]"
            >
              <option value="ALL">Deadline</option>
              <option value="TODAY">Hôm nay</option>
            </select>
          </div>
        </div>

        {/* View Mode Toggle: Danh sách / Kanban */}
        <div className="flex items-center rounded-xl border border-line bg-surface/90 p-0.5 shadow-xs dark:bg-[#151a27] dark:border-[#22293d]">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              viewMode === 'list'
                ? 'bg-field text-ink shadow-xs dark:bg-[#1f2638]'
                : 'text-muted hover:text-ink'
            }`}
          >
            <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
            Danh sách
          </button>
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            aria-pressed={viewMode === 'kanban'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              viewMode === 'kanban'
                ? 'bg-field text-ink shadow-xs dark:bg-[#1f2638]'
                : 'text-muted hover:text-ink'
            }`}
          >
            <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 4.5v15m6-15v15m-10.5-15h15a1.5 1.5 0 011.5 1.5v12a1.5 1.5 0 01-1.5 1.5h-15a1.5 1.5 0 01-1.5-1.5v-12a1.5 1.5 0 011.5-1.5z" />
            </svg>
            Kanban
          </button>
        </div>
      </div>

      {/* 3. Sub-info row: Displying count & notice */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-xs text-muted">
        <div>
          Đang hiển thị{' '}
          <span className="font-bold text-ink">
            {viewMode === 'kanban' ? kanbanFilteredTasks.length : filteredTasks.length}
          </span>{' '}
          / {tasks.length} nhiệm vụ
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-muted/80">
          <svg className="size-3.5 text-amber-400 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          </svg>
          <span>"Đã hủy" chỉ hiển thị trong Danh sách khi chọn bộ lọc trạng thái.</span>
        </div>
      </div>

      {/* 4. Main Body: Kanban Board OR Table View */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 items-start">
          {COLUMNS.map((col) => {
            const columnTasks = kanbanFilteredTasks.filter((t) => t.status === col.key);

            return (
              <div
                key={col.key}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col.key)}
                className="flex flex-col rounded-2xl border border-line/60 bg-surface/50 p-3 shadow-xs dark:bg-[#101522] dark:border-[#1e2538] min-h-[500px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className={`size-2 rounded-full ${col.dotColor}`} />
                    <span className="text-xs font-bold text-ink">{col.label}</span>
                    <span className="rounded-full bg-field/80 px-2 py-0.5 text-[10px] font-bold text-muted dark:bg-[#1a2133]">
                      {columnTasks.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Tùy chọn cột ${col.label}`}
                    className="flex size-6 items-center justify-center rounded-md text-muted transition hover:bg-field hover:text-ink"
                  >
                    <svg className="size-3.5" fill="currentColor" viewBox="0 0 24 24">
                      <circle cx="5" cy="12" r="1.5" />
                      <circle cx="12" cy="12" r="1.5" />
                      <circle cx="19" cy="12" r="1.5" />
                    </svg>
                  </button>
                </div>

                {/* Task Cards in Column */}
                <div className="space-y-3 flex-1">
                  {columnTasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      onClick={() => onSelectTask?.(task)}
                      className={`group relative rounded-xl border border-line bg-surface/90 p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-md dark:bg-[#151a27] dark:border-[#22293d] cursor-pointer ${
                        draggingTaskId === task.id ? 'opacity-40' : ''
                      }`}
                    >
                      {/* Top Row: Code & More Options */}
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-medium text-muted">
                          {task.code}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Tùy chọn ${task.code}`}
                          className="flex size-5 items-center justify-center rounded-md text-muted/60 opacity-0 transition group-hover:opacity-100 hover:text-ink"
                        >
                          <svg className="size-3.5" fill="currentColor" viewBox="0 0 24 24">
                            <circle cx="5" cy="12" r="1.5" />
                            <circle cx="12" cy="12" r="1.5" />
                            <circle cx="19" cy="12" r="1.5" />
                          </svg>
                        </button>
                      </div>

                      {/* Title */}
                      <h4 className="mt-1 text-xs font-semibold leading-snug text-ink line-clamp-2">
                        {task.title}
                      </h4>

                      {/* Risk Badge / Warning (if present) */}
                      {task.riskBadge && (
                        <div className="mt-2.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium border ${
                              task.riskType === 'danger'
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/25'
                                : 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                            }`}
                          >
                            <svg className="size-2.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path
                                fillRule="evenodd"
                                d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
                                clipRule="evenodd"
                              />
                            </svg>
                            {task.riskBadge}
                          </span>
                        </div>
                      )}

                      {/* Footer Row: Priority, Deadline, Assignee, Comments */}
                      <div className="mt-3.5 flex items-center justify-between pt-2 border-t border-line/40 dark:border-[#22293d]/80 text-xs">
                        <div className="flex items-center gap-2">
                          {renderPriorityBadge(task.priority)}

                          {/* Deadline */}
                          {task.deadline && (
                            <span className="flex items-center gap-1 text-[11px] text-muted">
                              <svg className="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 7.5h18M4.5 7.5v12a1.5 1.5 0 001.5 1.5h12a1.5 1.5 0 001.5-1.5v-12" />
                              </svg>
                              <span>{task.deadlineStatus || task.deadline}</span>
                            </span>
                          )}
                        </div>

                        {/* Right: Avatar & Comments */}
                        <div className="flex items-center gap-2">
                          {/* Assignee Avatar */}
                          <span
                            title={task.assignee.name}
                            className="flex size-5 shrink-0 items-center justify-center rounded-full bg-violet-600/30 text-[9px] font-bold text-violet-300 ring-1 ring-violet-500/30 select-none"
                          >
                            {task.assignee.avatarText || task.assignee.name.slice(0, 2).toUpperCase()}
                          </span>

                          {/* Comment count */}
                          <span className="flex items-center gap-0.5 text-[11px] text-muted">
                            <svg className="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                            </svg>
                            <span>{task.commentsCount ?? 2}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Empty column state */}
                  {columnTasks.length === 0 && (
                    <div className="rounded-xl border border-dashed border-line/60 p-6 text-center text-xs text-muted/60 dark:border-[#22293d]">
                      Không có nhiệm vụ
                    </div>
                  )}
                </div>

                {/* Bottom "+ Thêm nhiệm vụ" button */}
                {onOpenCreateModal && (
                  <button
                    type="button"
                    onClick={() => onOpenCreateModal(col.key)}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line/70 py-2 text-xs font-medium text-muted transition hover:border-accent hover:bg-field hover:text-ink dark:border-[#22293d] dark:hover:border-accent"
                  >
                    <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    <span>Thêm nhiệm vụ</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* List / Table Mode */
        <TaskTable
          tasks={filteredTasks}
          initialStatus={statusFilter}
          onOpenCreateModal={onOpenCreateModal}
        />
      )}
    </div>
  );
}
