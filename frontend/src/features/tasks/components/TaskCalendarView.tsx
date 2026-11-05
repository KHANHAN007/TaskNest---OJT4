import { useState, useMemo } from 'react';
import type { Task, TaskPriority, TaskStatus } from '../model/task.types';
import { Icon } from '../../../shared/ui/Icon';
import { businessToday } from '../../../shared/utils/business-date';

export interface TaskCalendarViewProps {
  tasks: Task[];
  onOpenCreateModal?: () => void;
  renderActions?: (task: Task) => React.ReactNode;
}

const WEEKDAYS = [
  { short: 'T2', full: 'Thứ Hai' },
  { short: 'T3', full: 'Thứ Ba' },
  { short: 'T4', full: 'Thứ Tư' },
  { short: 'T5', full: 'Thứ Năm' },
  { short: 'T6', full: 'Thứ Sáu' },
  { short: 'T7', full: 'Thứ Bảy' },
  { short: 'CN', full: 'Chủ Nhật' },
];

const priorityPillClasses: Record<TaskPriority, string> = {
  URGENT: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30 hover:bg-red-500/25',
  HIGH: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/25',
  MEDIUM: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30 hover:bg-indigo-500/25',
  LOW: 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/30 hover:bg-slate-500/25',
};

const statusDotColors: Record<TaskStatus, string> = {
  TODO: 'bg-slate-400',
  IN_PROGRESS: 'bg-blue-500',
  REVIEW: 'bg-purple-500',
  DONE: 'bg-emerald-500',
  BLOCKED: 'bg-red-500',
  CANCELLED: 'bg-slate-400 line-through',
};

function formatIsoDate(year: number, month: number, day: number): string {
  const y = String(year);
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function TaskCalendarView({ tasks }: TaskCalendarViewProps) {
  const [today] = useState(() => businessToday(Date.now()));
  const [currentYear, setCurrentYear] = useState(() => new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(() => new Date().getMonth());

  // Group tasks by deadline (YYYY-MM-DD)
  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      if (task.status === 'CANCELLED') continue;
      if (task.deadline && /^\d{4}-\d{2}-\d{2}$/.test(task.deadline)) {
        const list = map.get(task.deadline) ?? [];
        list.push(task);
        map.set(task.deadline, list);
      }
    }
    return map;
  }, [tasks]);

  const goToPreviousMonth = () => {
    if (currentMonth === 0) {
      setCurrentYear((y) => y - 1);
      setCurrentMonth(11);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentYear((y) => y + 1);
      setCurrentMonth(0);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const goToToday = () => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
  };

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const rawDayOfWeek = firstDayOfMonth.getDay();
    const mondayFirstCol = rawDayOfWeek === 0 ? 6 : rawDayOfWeek - 1;

    const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    interface CalendarCell {
      key: string;
      dateString: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      tasks: Task[];
    }

    const cells: CalendarCell[] = [];

    for (let i = mondayFirstCol - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const prevMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      const prevMonthIdx = currentMonth === 0 ? 11 : currentMonth - 1;
      const dateStr = formatIsoDate(prevMonthYear, prevMonthIdx, dayNum);
      cells.push({
        key: `prev-${dateStr}`,
        dateString: dateStr,
        dayNumber: dayNum,
        isCurrentMonth: false,
        isToday: dateStr === today,
        tasks: tasksByDate.get(dateStr) ?? [],
      });
    }

    for (let dayNum = 1; dayNum <= daysInCurrentMonth; dayNum++) {
      const dateStr = formatIsoDate(currentYear, currentMonth, dayNum);
      cells.push({
        key: `curr-${dateStr}`,
        dateString: dateStr,
        dayNumber: dayNum,
        isCurrentMonth: true,
        isToday: dateStr === today,
        tasks: tasksByDate.get(dateStr) ?? [],
      });
    }

    const totalFilled = cells.length;
    const remaining = (7 - (totalFilled % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const nextMonthYear = currentMonth === 11 ? currentYear + 1 : currentYear;
      const nextMonthIdx = currentMonth === 11 ? 0 : currentMonth + 1;
      const dateStr = formatIsoDate(nextMonthYear, nextMonthIdx, i);
      cells.push({
        key: `next-${dateStr}`,
        dateString: dateStr,
        dayNumber: i,
        isCurrentMonth: false,
        isToday: dateStr === today,
        tasks: tasksByDate.get(dateStr) ?? [],
      });
    }

    return cells;
  }, [currentYear, currentMonth, tasksByDate, today]);

  const monthStats = useMemo(() => {
    let totalInMonth = 0;
    let completedInMonth = 0;
    let overdueInMonth = 0;

    for (const cell of calendarDays) {
      if (!cell.isCurrentMonth) continue;
      for (const t of cell.tasks) {
        totalInMonth++;
        if (t.status === 'DONE') {
          completedInMonth++;
        } else if (cell.dateString < today) {
          overdueInMonth++;
        }
      }
    }

    return { totalInMonth, completedInMonth, overdueInMonth };
  }, [calendarDays, today]);

  return (
    <div className="space-y-4">
      {/* 1. Header điều hướng tháng & thống kê */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToPreviousMonth}
            className="flex size-9 items-center justify-center rounded-lg border border-line bg-field text-ink transition hover:border-accent hover:text-accent"
            title="Tháng trước"
            aria-label="Tháng trước"
          >
            <span className="text-base font-bold leading-none">‹</span>
          </button>

          <h3 className="min-w-40 text-center text-base font-bold text-ink">
            Tháng {currentMonth + 1}, {currentYear}
          </h3>

          <button
            type="button"
            onClick={goToNextMonth}
            className="flex size-9 items-center justify-center rounded-lg border border-line bg-field text-ink transition hover:border-accent hover:text-accent"
            title="Tháng sau"
            aria-label="Tháng sau"
          >
            <span className="text-base font-bold leading-none">›</span>
          </button>

          <button
            type="button"
            onClick={goToToday}
            className="ml-2 rounded-lg border border-line bg-field px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-accent hover:text-accent"
          >
            Hôm nay
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 rounded-lg bg-panel px-3 py-1.5 font-medium text-ink">
            <span className="text-muted">Tổng hạn trong tháng:</span>
            <strong className="text-ink">{monthStats.totalInMonth}</strong>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1.5 font-medium text-emerald-600 dark:text-emerald-400">
            <span>Đã hoàn thành:</span>
            <strong>{monthStats.completedInMonth}</strong>
          </div>
          {monthStats.overdueInMonth > 0 && (
            <div className="flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-1.5 font-medium text-red-600 dark:text-red-400">
              <Icon name="alert" size={13} />
              <span>Quá hạn:</span>
              <strong>{monthStats.overdueInMonth}</strong>
            </div>
          )}
        </div>
      </div>

      {/* 2. Lưới lịch 7 cột với Task Pills */}
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-sm">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-7 border-b border-line bg-panel text-center text-xs font-semibold text-muted">
            {WEEKDAYS.map((day) => (
              <div key={day.short} className="py-2.5">
                <span className="hidden sm:inline">{day.full}</span>
                <span className="sm:hidden">{day.short}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-line">
            {calendarDays.map((cell) => {
              const isOverdueDay = cell.dateString < today;

              return (
                <div
                  key={cell.key}
                  className={`relative flex min-h-[110px] flex-col p-2 transition md:min-h-[125px] ${
                    cell.isCurrentMonth ? 'bg-surface' : 'bg-canvas/50 text-muted/60'
                  } ${cell.isToday ? 'bg-accent/5 ring-1 ring-accent/30' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-bold ${
                        cell.isToday
                          ? 'bg-accent text-white shadow-xs'
                          : cell.isCurrentMonth
                            ? 'text-ink'
                            : 'text-muted/50'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-1 flex-col gap-1 overflow-hidden">
                    {cell.tasks.slice(0, 3).map((task) => {
                      const isTaskDone = task.status === 'DONE';
                      const isTaskOverdue = !isTaskDone && isOverdueDay;

                      return (
                        <a
                          key={task.id}
                          href={`/tasks/${task.id}`}
                          title={`${task.code}: ${task.title} (${task.assignee.name})`}
                          className={`flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-tight transition ${
                            priorityPillClasses[task.priority]
                          } ${isTaskDone ? 'opacity-60 line-through' : ''}`}
                        >
                          <span
                            className={`size-1.5 shrink-0 rounded-full ${
                              isTaskOverdue ? 'bg-red-500' : statusDotColors[task.status]
                            }`}
                          />
                          <span className="font-semibold shrink-0">{task.code}</span>
                          <span className="truncate">{task.title}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
