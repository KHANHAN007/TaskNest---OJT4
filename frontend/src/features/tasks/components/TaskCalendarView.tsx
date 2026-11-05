import { useState, useMemo } from 'react';
import type { Task } from '../model/task.types';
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
      });
    }

    return cells;
  }, [currentYear, currentMonth, today]);

  return (
    <div className="space-y-4">
      {/* 1. Header điều hướng tháng */}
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

        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 rounded-lg bg-panel px-3 py-1.5 font-medium text-ink">
            <span className="text-muted">Tổng nhiệm vụ:</span>
            <strong className="text-ink">{tasks.length}</strong>
          </div>
        </div>
      </div>

      {/* 2. Lưới lịch 7 cột */}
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
            {calendarDays.map((cell) => (
              <div
                key={cell.key}
                className={`relative flex min-h-[110px] flex-col p-2 transition md:min-h-[125px] ${
                  cell.isCurrentMonth ? 'bg-surface' : 'bg-canvas/50 text-muted/60'
                } ${cell.isToday ? 'bg-accent/5 ring-1 ring-accent/30' : ''}`}
              >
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
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
