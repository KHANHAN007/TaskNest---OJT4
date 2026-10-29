import { useState, useRef, useEffect, type DragEvent } from 'react';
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

  // Active dropdown popover
  const [openDropdown, setOpenDropdown] = useState<'assignee' | 'status' | 'priority' | 'deadline' | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (toolbarRef.current && !toolbarRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
      const isToday =
        task.deadline?.includes('Hôm nay') ||
        task.deadlineStatus?.includes('Hôm nay');
      if (!isToday) return false;
    }
    if (deadlineFilter === 'OVERDUE') {
      const isOverdue =
        task.deadline?.toLowerCase().includes('quá hạn') ||
        task.deadlineStatus?.toLowerCase().includes('quá hạn') ||
        task.riskBadge?.toLowerCase().includes('quá hạn');
      if (!isOverdue) return false;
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

  // Helpers to format active filter labels
  const selectedAssignee = assignees.find((a) => a.id === assigneeFilter);
  const statusLabels: Record<string, string> = {
    TODO: 'Chưa bắt đầu',
    IN_PROGRESS: 'Đang thực hiện',
    REVIEW: 'Chờ duyệt',
    DONE: 'Hoàn thành',
    CANCELLED: 'Đã hủy',
  };
  const priorityLabels: Record<string, string> = {
    HIGH: 'Cao',
    MEDIUM: 'Trung bình',
    LOW: 'Thấp',
  };
  const deadlineLabels: Record<string, string> = {
    TODAY: 'Hôm nay',
    OVERDUE: 'Quá hạn',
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

      {/* 2. Filter & View Switcher Bar (Matching Figma) */}
      <div
        ref={toolbarRef}
        className="rounded-2xl border border-line/80 bg-surface/80 p-2 sm:p-2.5 shadow-xs backdrop-blur-xs flex flex-wrap md:flex-nowrap items-center justify-between gap-2.5 dark:border-[#22293d] dark:bg-[#0f1422]/90"
      >
        {/* Search Input on the Left */}
        <div className="relative flex-1 min-w-[220px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc mã..."
            aria-label="Tìm kiếm nhiệm vụ"
            className="w-full rounded-xl border border-line bg-canvas/80 py-2 pl-9 pr-3 text-xs text-ink placeholder:text-muted/60 transition focus:border-accent focus:outline-hidden dark:bg-[#141926] dark:border-[#22293d]"
          />
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
        </div>

        {/* Right side: Filters & View Switcher */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Filter 1: Người phụ trách */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'assignee' ? null : 'assignee')}
              aria-expanded={openDropdown === 'assignee'}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition select-none ${
                assigneeFilter !== 'ALL'
                  ? 'border-accent/40 bg-accent/10 text-accent font-semibold'
                  : 'border-line bg-canvas/80 text-muted hover:border-line-hover hover:text-ink dark:border-[#22293d] dark:bg-[#141926] dark:text-slate-300 dark:hover:border-[#323d57] dark:hover:text-white'
              }`}
            >
              {/* Funnel/Filter icon */}
              <svg
                className="size-3.5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z"
                />
              </svg>
              <span>{selectedAssignee ? selectedAssignee.name : 'Người phụ trách'}</span>
            </button>

            {openDropdown === 'assignee' && (
              <div className="absolute right-0 top-full mt-1.5 w-52 rounded-xl border border-line bg-surface p-1.5 shadow-xl z-30 animate-in fade-in zoom-in-95 duration-150 dark:border-[#22293d] dark:bg-[#151a27]">
                <div className="px-2 py-1 text-[11px] font-semibold text-muted">Lọc theo người phụ trách</div>
                <button
                  type="button"
                  onClick={() => {
                    setAssigneeFilter('ALL');
                    setOpenDropdown(null);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                    assigneeFilter === 'ALL'
                      ? 'bg-field text-ink font-semibold dark:bg-[#1f2638] dark:text-white'
                      : 'text-muted hover:bg-field hover:text-ink dark:text-slate-300 dark:hover:bg-[#1f2638] dark:hover:text-white'
                  }`}
                >
                  <span>Tất cả</span>
                  {assigneeFilter === 'ALL' && <span>✓</span>}
                </button>
                <div className="my-1 border-t border-line/50 dark:border-[#22293d]" />
                {assignees.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setAssigneeFilter(m.id);
                      setOpenDropdown(null);
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition ${
                      assigneeFilter === m.id
                        ? 'bg-field text-ink font-semibold dark:bg-[#1f2638] dark:text-white'
                        : 'text-muted hover:bg-field hover:text-ink dark:text-slate-300 dark:hover:bg-[#1f2638] dark:hover:text-white'
                    }`}
                  >
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-violet-600/30 text-[9px] font-bold text-violet-300">
                      {m.avatarText || m.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="flex-1 text-left truncate">{m.name}</span>
                    {assigneeFilter === m.id && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filter 2: Trạng thái */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'status' ? null : 'status')}
              aria-expanded={openDropdown === 'status'}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition select-none ${
                statusFilter !== 'ALL'
                  ? 'border-accent/40 bg-accent/10 text-accent font-semibold'
                  : 'border-line bg-canvas/80 text-muted hover:border-line-hover hover:text-ink dark:border-[#22293d] dark:bg-[#141926] dark:text-slate-300 dark:hover:border-[#323d57] dark:hover:text-white'
              }`}
            >
              <span>{statusFilter !== 'ALL' ? statusLabels[statusFilter] || statusFilter : 'Trạng thái'}</span>
            </button>

            {openDropdown === 'status' && (
              <div className="absolute right-0 top-full mt-1.5 w-44 rounded-xl border border-line bg-surface p-1.5 shadow-xl z-30 animate-in fade-in zoom-in-95 duration-150 dark:border-[#22293d] dark:bg-[#151a27]">
                <div className="px-2 py-1 text-[11px] font-semibold text-muted">Lọc theo trạng thái</div>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('ALL');
                    setOpenDropdown(null);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                    statusFilter === 'ALL'
                      ? 'bg-field text-ink font-semibold dark:bg-[#1f2638] dark:text-white'
                      : 'text-muted hover:bg-field hover:text-ink dark:text-slate-300 dark:hover:bg-[#1f2638] dark:hover:text-white'
                  }`}
                >
                  <span>Tất cả trạng thái</span>
                  {statusFilter === 'ALL' && <span>✓</span>}
                </button>
                <div className="my-1 border-t border-line/50 dark:border-[#22293d]" />
                {[
                  { key: 'TODO', label: 'Chưa bắt đầu', dot: 'bg-slate-400' },
                  { key: 'IN_PROGRESS', label: 'Đang thực hiện', dot: 'bg-sky-400' },
                  { key: 'REVIEW', label: 'Chờ duyệt', dot: 'bg-violet-400' },
                  { key: 'DONE', label: 'Hoàn thành', dot: 'bg-emerald-400' },
                  { key: 'CANCELLED', label: 'Đã hủy', dot: 'bg-rose-400' },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setStatusFilter(item.key);
                      setOpenDropdown(null);
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition ${
                      statusFilter === item.key
                        ? 'bg-field text-ink font-semibold dark:bg-[#1f2638] dark:text-white'
                        : 'text-muted hover:bg-field hover:text-ink dark:text-slate-300 dark:hover:bg-[#1f2638] dark:hover:text-white'
                    }`}
                  >
                    <span className={`size-2 rounded-full ${item.dot}`} />
                    <span className="flex-1 text-left">{item.label}</span>
                    {statusFilter === item.key && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filter 3: Ưu tiên */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'priority' ? null : 'priority')}
              aria-expanded={openDropdown === 'priority'}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition select-none ${
                priorityFilter !== 'ALL'
                  ? 'border-accent/40 bg-accent/10 text-accent font-semibold'
                  : 'border-line bg-canvas/80 text-muted hover:border-line-hover hover:text-ink dark:border-[#22293d] dark:bg-[#141926] dark:text-slate-300 dark:hover:border-[#323d57] dark:hover:text-white'
              }`}
            >
              <span>{priorityFilter !== 'ALL' ? priorityLabels[priorityFilter] || priorityFilter : 'Ưu tiên'}</span>
            </button>

            {openDropdown === 'priority' && (
              <div className="absolute right-0 top-full mt-1.5 w-40 rounded-xl border border-line bg-surface p-1.5 shadow-xl z-30 animate-in fade-in zoom-in-95 duration-150 dark:border-[#22293d] dark:bg-[#151a27]">
                <div className="px-2 py-1 text-[11px] font-semibold text-muted">Lọc theo độ ưu tiên</div>
                <button
                  type="button"
                  onClick={() => {
                    setPriorityFilter('ALL');
                    setOpenDropdown(null);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                    priorityFilter === 'ALL'
                      ? 'bg-field text-ink font-semibold dark:bg-[#1f2638] dark:text-white'
                      : 'text-muted hover:bg-field hover:text-ink dark:text-slate-300 dark:hover:bg-[#1f2638] dark:hover:text-white'
                  }`}
                >
                  <span>Tất cả</span>
                  {priorityFilter === 'ALL' && <span>✓</span>}
                </button>
                <div className="my-1 border-t border-line/50 dark:border-[#22293d]" />
                {[
                  { key: 'HIGH', label: 'Cao', color: 'text-rose-400' },
                  { key: 'MEDIUM', label: 'Trung bình', color: 'text-amber-400' },
                  { key: 'LOW', label: 'Thấp', color: 'text-slate-400' },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setPriorityFilter(item.key);
                      setOpenDropdown(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                      priorityFilter === item.key
                        ? 'bg-field text-ink font-semibold dark:bg-[#1f2638] dark:text-white'
                        : 'text-muted hover:bg-field hover:text-ink dark:text-slate-300 dark:hover:bg-[#1f2638] dark:hover:text-white'
                    }`}
                  >
                    <span className={item.color}>{item.label}</span>
                    {priorityFilter === item.key && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filter 4: Deadline */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'deadline' ? null : 'deadline')}
              aria-expanded={openDropdown === 'deadline'}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition select-none ${
                deadlineFilter !== 'ALL'
                  ? 'border-accent/40 bg-accent/10 text-accent font-semibold'
                  : 'border-line bg-canvas/80 text-muted hover:border-line-hover hover:text-ink dark:border-[#22293d] dark:bg-[#141926] dark:text-slate-300 dark:hover:border-[#323d57] dark:hover:text-white'
              }`}
            >
              <span>{deadlineFilter !== 'ALL' ? deadlineLabels[deadlineFilter] || deadlineFilter : 'Deadline'}</span>
            </button>

            {openDropdown === 'deadline' && (
              <div className="absolute right-0 top-full mt-1.5 w-40 rounded-xl border border-line bg-surface p-1.5 shadow-xl z-30 animate-in fade-in zoom-in-95 duration-150 dark:border-[#22293d] dark:bg-[#151a27]">
                <div className="px-2 py-1 text-[11px] font-semibold text-muted">Lọc theo hạn chót</div>
                <button
                  type="button"
                  onClick={() => {
                    setDeadlineFilter('ALL');
                    setOpenDropdown(null);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                    deadlineFilter === 'ALL'
                      ? 'bg-field text-ink font-semibold dark:bg-[#1f2638] dark:text-white'
                      : 'text-muted hover:bg-field hover:text-ink dark:text-slate-300 dark:hover:bg-[#1f2638] dark:hover:text-white'
                  }`}
                >
                  <span>Tất cả</span>
                  {deadlineFilter === 'ALL' && <span>✓</span>}
                </button>
                <div className="my-1 border-t border-line/50 dark:border-[#22293d]" />
                {[
                  { key: 'TODAY', label: 'Hôm nay' },
                  { key: 'OVERDUE', label: 'Quá hạn' },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setDeadlineFilter(item.key);
                      setOpenDropdown(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                      deadlineFilter === item.key
                        ? 'bg-field text-ink font-semibold dark:bg-[#1f2638] dark:text-white'
                        : 'text-muted hover:bg-field hover:text-ink dark:text-slate-300 dark:hover:bg-[#1f2638] dark:hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {deadlineFilter === item.key && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* View Mode Toggle: Danh sách / Kanban */}
          <div className="flex items-center rounded-xl border border-line bg-canvas/80 p-1 gap-1 dark:bg-[#141926] dark:border-[#22293d]">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'list'
                  ? 'border border-[#2e3a54] bg-[#1e2638] text-white shadow-xs'
                  : 'text-muted hover:text-ink dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <svg className="size-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM7.5 6.75h12.75M7.5 12h12.75M7.5 17.25h12.75" />
              </svg>
              <span>Danh sách</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              aria-pressed={viewMode === 'kanban'}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'kanban'
                  ? 'border border-[#2e3a54] bg-[#1e2638] text-white shadow-xs'
                  : 'text-muted hover:text-ink dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3.5" y="4.5" width="7" height="15" rx="1.5" />
                <rect x="13.5" y="4.5" width="7" height="10" rx="1.5" />
              </svg>
              <span>Kanban</span>
            </button>
          </div>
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
          hideToolbar={true}
          initialStatus={statusFilter}
          onOpenCreateModal={onOpenCreateModal}
        />
      )}
    </div>
  );
}
