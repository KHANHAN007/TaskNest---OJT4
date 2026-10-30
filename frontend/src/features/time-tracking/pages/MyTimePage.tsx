import { useState, useMemo, useRef, useEffect } from 'react';
import type { TimeEntry, ManualTimeInput } from '../model/timesheet.types';
import {
  MOCK_SUMMARY_STATS,
  INITIAL_TIME_ENTRIES,
  INITIAL_TIME_AUDIT_LOGS,
} from '../mocks/timesheet.mock';
import { AddManualTimeModal } from '../components/modals/AddManualTimeModal';
import { EditTimeModal } from '../components/modals/EditTimeModal';

export interface MyTimePageProps {
  activeTimerDuration?: string;
  onStopActiveTimer?: () => void;
}

export function MyTimePage({
  activeTimerDuration = '01:42:18',
  onStopActiveTimer,
}: MyTimePageProps) {
  const [entries, setEntries] = useState<TimeEntry[]>(INITIAL_TIME_ENTRIES);
  const [auditLogs, setAuditLogs] = useState(INITIAL_TIME_AUDIT_LOGS);
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState<string>('ALL');
  const [taskFilter, setTaskFilter] = useState<string>('ALL');
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  const [openDropdown, setOpenDropdown] = useState<'project' | 'task' | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (toolbarRef.current && !toolbarRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null);

  // Toggle active timer
  const handleToggleTimer = () => {
    setIsTimerRunning((prev) => !prev);
    if (onStopActiveTimer && isTimerRunning) {
      onStopActiveTimer();
    }
  };

  // Add manual time
  const handleAddManualTime = (input: ManualTimeInput) => {
    const [startH, startM] = input.startTime.split(':').map(Number);
    const [endH, endM] = input.endTime.split(':').map(Number);
    const totalMinutes = endH * 60 + endM - (startH * 60 + startM);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    const durationFormatted = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;

    const newEntry: TimeEntry = {
      id: `entry-${Date.now()}`,
      dateLabel: 'Hôm nay',
      taskCode: input.taskId.split(':')[0] || 'TASK',
      taskTitle: input.taskId.split(':')[1]?.trim() || input.taskId,
      projectName: input.projectId,
      startTime: input.startTime,
      endTime: input.endTime,
      durationFormatted,
      durationSeconds: totalMinutes * 60,
      status: 'SAVED',
      statusLabel: 'Đã lưu',
      canEdit: true,
    };
    setEntries((prev) => [newEntry, ...prev]);
  };

  // Save edited time
  const handleSaveEdit = (
    entryId: string,
    startTime: string,
    endTime: string,
    reason: string,
  ) => {
    const target = entries.find((e) => e.id === entryId);
    if (!target) return;

    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    const totalMinutes = endH * 60 + endM - (startH * 60 + startM);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    const newDurationFormatted = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;

    // Add audit log
    const newAuditLog = {
      id: `audit-${Date.now()}`,
      actorName: 'An Linh',
      actorInitials: 'AL',
      actionTitle: 'An Linh sửa phiên của chính mình',
      reason,
      oldValue: `${target.startTime} – ${target.endTime} · ${target.durationFormatted.slice(0, 5)}`,
      newValue: `${startTime} – ${endTime} · ${newDurationFormatted.slice(0, 5)}`,
      timestamp: 'Vừa xong',
    };
    setAuditLogs((prev) => [newAuditLog, ...prev]);

    // Update entries
    setEntries((prev) =>
      prev.map((e) =>
        e.id === entryId
          ? {
              ...e,
              startTime,
              endTime,
              durationFormatted: newDurationFormatted,
              durationSeconds: totalMinutes * 60,
            }
          : e,
      ),
    );
  };

  // Filtered entries
  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const matchSearch =
        !search.trim() ||
        entry.taskTitle.toLowerCase().includes(search.toLowerCase()) ||
        entry.taskCode.toLowerCase().includes(search.toLowerCase()) ||
        entry.projectName.toLowerCase().includes(search.toLowerCase());
      const matchProject =
        projectFilter === 'ALL' || entry.projectName === projectFilter;
      const matchTask =
        taskFilter === 'ALL' || entry.taskTitle === taskFilter;
      return matchSearch && matchProject && matchTask;
    });
  }, [entries, search, projectFilter, taskFilter]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
            KHÔNG GIAN CÁ NHÂN
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Giờ làm của tôi
          </h1>
          <p className="mt-1 text-xs text-muted">
            Lịch sử thời gian bạn đã ghi trên các nhiệm vụ được giao.
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-on-accent shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            <svg
              className="size-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            <span>Bổ sung giờ</span>
          </button>
        </div>
      </div>

      {/* Active Running Timer Banner (Matching Figma Screenshot) */}
      <div className="flex flex-col gap-4 rounded-2xl border border-indigo-500/30 bg-[#141b33] p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-[#2c375c] dark:bg-[#151c35]">
        <div className="flex items-center gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#1e2746] text-[#818cf8] border border-[#313e6d]">
            <svg
              className="size-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <circle cx="12" cy="12" r="9" strokeWidth={1.8} />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M12 7v5l3 2"
              />
            </svg>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#818cf8]">
              ĐÃ PHỤC HỒI PHIÊN ĐANG CHẠY · MAC-128
            </span>
            <h2 className="mt-0.5 text-base font-bold text-ink">
              Hoàn thiện luồng đăng ký tài khoản
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Website TaskNest · Bắt đầu lúc 13:58
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5 self-end sm:self-auto">
          <div className="text-right">
            <span className="block font-mono text-2xl font-bold tracking-tight text-ink">
              {activeTimerDuration}
            </span>
            <span className="text-[11px] text-muted">
              tiếp tục chạy khi đóng ứng dụng
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleTimer}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#313f68] bg-[#1d274c] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#253261] transition"
          >
            <span className="font-mono font-bold text-xs select-none tracking-tight">||</span>
            <span>{isTimerRunning ? 'Dừng' : 'Tiếp tục'}</span>
          </button>
        </div>
      </div>

      {/* Summary 3 Cards */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-3 gap-3 sm:w-auto">
          <div className="rounded-2xl border border-line/80 bg-surface/90 px-5 py-4 shadow-2xs dark:border-[#22293d] dark:bg-[#121726]">
            <span className="text-xs text-muted">Hôm nay</span>
            <p className="mt-1 font-mono text-xl font-bold text-ink">
              {MOCK_SUMMARY_STATS.todayFormatted}
            </p>
          </div>

          <div className="rounded-2xl border border-line/80 bg-surface/90 px-5 py-4 shadow-2xs dark:border-[#22293d] dark:bg-[#121726]">
            <span className="text-xs text-muted">Tuần này</span>
            <p className="mt-1 font-mono text-xl font-bold text-ink">
              {MOCK_SUMMARY_STATS.thisWeekFormatted}
            </p>
          </div>

          <div className="rounded-2xl border border-line/80 bg-surface/90 px-5 py-4 shadow-2xs dark:border-[#22293d] dark:bg-[#121726]">
            <span className="text-xs text-muted">Tháng 6</span>
            <p className="mt-1 font-mono text-xl font-bold text-ink">
              {MOCK_SUMMARY_STATS.thisMonthFormatted}
            </p>
          </div>
        </div>

        <p className="max-w-xs text-right text-[11px] leading-relaxed text-muted hidden lg:block">
          Thời lượng phản ánh thời gian đã ghi, không phải điểm năng suất.
        </p>
      </div>

      {/* Search & Filters Toolbar (Matching Figma) */}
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
            placeholder="Tìm dự án hoặc nhiệm vụ..."
            aria-label="Tìm dự án hoặc nhiệm vụ"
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

        {/* Right side: Filter pills */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Date Range Picker Pill */}
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas/80 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white transition dark:border-[#22293d] dark:bg-[#141926] dark:hover:border-[#323d57]"
          >
            <svg
              className="size-3.5 text-muted shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            <span>01 – 20 thg 6</span>
          </button>

          {/* Project Filter Pill with Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'project' ? null : 'project')}
              aria-expanded={openDropdown === 'project'}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition select-none ${
                projectFilter !== 'ALL'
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
              <span>{projectFilter !== 'ALL' ? projectFilter : 'Dự án'}</span>
            </button>

            {openDropdown === 'project' && (
              <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl border border-line bg-surface p-1.5 shadow-xl z-30 animate-in fade-in zoom-in-95 duration-150 dark:border-[#22293d] dark:bg-[#151a27]">
                <div className="px-2 py-1 text-[11px] font-semibold text-muted">Lọc theo dự án</div>
                <button
                  type="button"
                  onClick={() => {
                    setProjectFilter('ALL');
                    setOpenDropdown(null);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                    projectFilter === 'ALL'
                      ? 'bg-field text-ink font-semibold dark:bg-[#1f2638] dark:text-white'
                      : 'text-muted hover:bg-field hover:text-ink dark:text-slate-300 dark:hover:bg-[#1f2638] dark:hover:text-white'
                  }`}
                >
                  <span>Tất cả dự án</span>
                  {projectFilter === 'ALL' && <span>✓</span>}
                </button>
                <div className="my-1 border-t border-line/50 dark:border-[#22293d]" />
                {['Website TaskNest', 'Brand refresh', 'Growth Q3'].map((pName) => (
                  <button
                    key={pName}
                    type="button"
                    onClick={() => {
                      setProjectFilter(pName);
                      setOpenDropdown(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                      projectFilter === pName
                        ? 'bg-field text-ink font-semibold dark:bg-[#1f2638] dark:text-white'
                        : 'text-muted hover:bg-field hover:text-ink dark:text-slate-300 dark:hover:bg-[#1f2638] dark:hover:text-white'
                    }`}
                  >
                    <span className="truncate">{pName}</span>
                    {projectFilter === pName && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Task Filter Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'task' ? null : 'task')}
              aria-expanded={openDropdown === 'task'}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition select-none ${
                taskFilter !== 'ALL'
                  ? 'border-accent/40 bg-accent/10 text-accent font-semibold'
                  : 'border-line bg-canvas/80 text-muted hover:border-line-hover hover:text-ink dark:border-[#22293d] dark:bg-[#141926] dark:text-slate-300 dark:hover:border-[#323d57] dark:hover:text-white'
              }`}
            >
              <span>{taskFilter !== 'ALL' ? taskFilter : 'Nhiệm vụ'}</span>
            </button>

            {openDropdown === 'task' && (
              <div className="absolute right-0 top-full mt-1.5 w-56 rounded-xl border border-line bg-surface p-1.5 shadow-xl z-30 animate-in fade-in zoom-in-95 duration-150 dark:border-[#22293d] dark:bg-[#151a27]">
                <div className="px-2 py-1 text-[11px] font-semibold text-muted">Lọc theo nhiệm vụ</div>
                <button
                  type="button"
                  onClick={() => {
                    setTaskFilter('ALL');
                    setOpenDropdown(null);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                    taskFilter === 'ALL'
                      ? 'bg-field text-ink font-semibold dark:bg-[#1f2638] dark:text-white'
                      : 'text-muted hover:bg-field hover:text-ink dark:text-slate-300 dark:hover:bg-[#1f2638] dark:hover:text-white'
                  }`}
                >
                  <span>Tất cả nhiệm vụ</span>
                  {taskFilter === 'ALL' && <span>✓</span>}
                </button>
                <div className="my-1 border-t border-line/50 dark:border-[#22293d]" />
                {Array.from(new Set(entries.map((e) => e.taskTitle))).map((title) => (
                  <button
                    key={title}
                    type="button"
                    onClick={() => {
                      setTaskFilter(title);
                      setOpenDropdown(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                      taskFilter === title
                        ? 'bg-field text-ink font-semibold dark:bg-[#1f2638] dark:text-white'
                        : 'text-muted hover:bg-field hover:text-ink dark:text-slate-300 dark:hover:bg-[#1f2638] dark:hover:text-white'
                    }`}
                  >
                    <span className="truncate">{title}</span>
                    {taskFilter === title && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Time Tracking Table (Matching Figma Screenshot) */}
      <div className="overflow-hidden rounded-2xl border border-line/80 bg-surface/90 shadow-2xs dark:border-[#22293d] dark:bg-[#0f1422]/90">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line/60 bg-field/40 text-[11px] font-semibold text-muted dark:border-[#22293d] dark:bg-[#131826]">
                <th className="py-3.5 pl-5 pr-3">Ngày</th>
                <th className="px-3 py-3.5">Dự án / nhiệm vụ</th>
                <th className="px-3 py-3.5">Bắt đầu</th>
                <th className="px-3 py-3.5">Kết thúc</th>
                <th className="px-3 py-3.5">Thời lượng</th>
                <th className="px-3 py-3.5">Trạng thái</th>
                <th className="py-3.5 pl-3 pr-5 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60 dark:divide-[#22293d]">
              {filteredEntries.map((entry) => (
                <tr
                  key={entry.id}
                  className="transition-colors hover:bg-field/30 dark:hover:bg-[#141926]/50"
                >
                  <td className="py-3.5 pl-5 pr-3 font-medium text-ink">
                    {entry.dateLabel}
                  </td>
                  <td className="px-3 py-3.5">
                    <span className="font-semibold text-ink">{entry.taskTitle}</span>
                    <span className="block text-[11px] text-muted">
                      {entry.projectName}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 font-mono text-muted">{entry.startTime}</td>
                  <td className="px-3 py-3.5 font-mono text-muted">{entry.endTime}</td>
                  <td className="px-3 py-3.5 font-mono font-bold text-ink">
                    {entry.durationFormatted}
                  </td>
                  <td className="px-3 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        entry.status === 'RUNNING'
                          ? 'border border-sky-500/30 bg-sky-500/10 text-sky-400'
                          : entry.status === 'SAVED'
                            ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                            : entry.status === 'UNSYNCED'
                              ? 'border border-amber-500/30 bg-amber-500/10 text-amber-400'
                              : 'text-muted'
                      }`}
                    >
                      {entry.statusLabel}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right">
                    {entry.canEdit ? (
                      <button
                        type="button"
                        onClick={() => setEditingEntry(entry)}
                        className="text-xs font-semibold text-emerald-400 hover:underline"
                      >
                        Sửa
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="text-muted hover:text-ink tracking-widest px-1 font-bold text-sm"
                        title="Tùy chọn"
                      >
                        ···
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination footer */}
        <div className="flex items-center justify-between border-t border-line/60 px-5 py-3 text-xs text-muted dark:border-[#22293d]">
          <span>1-5 trong 42 phiên · Trang 1 / 9</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled
              className="rounded-lg px-2.5 py-1 text-muted/50 cursor-not-allowed"
            >
              Trước
            </button>
            <button
              type="button"
              className="size-7 rounded-lg bg-accent text-on-accent font-semibold"
            >
              1
            </button>
            <button
              type="button"
              className="size-7 rounded-lg hover:bg-field text-ink transition-colors"
            >
              2
            </button>
            <button
              type="button"
              className="rounded-lg px-2.5 py-1 text-ink hover:bg-field transition-colors"
            >
              Sau
            </button>
          </div>
        </div>
      </div>

      {/* Audit Log Section (Lịch sử chỉnh sửa gần đây) */}
      <div className="rounded-2xl border border-line/80 bg-surface/90 p-5 shadow-2xs dark:border-[#22293d] dark:bg-[#0f1422]/90">
        <div className="border-b border-line/60 pb-3 dark:border-[#22293d]">
          <h3 className="text-sm font-bold text-ink">Lịch sử chỉnh sửa gần đây</h3>
          <p className="mt-0.5 text-xs text-muted">
            Lưu giá trị trước và sau cho mỗi thay đổi.
          </p>
        </div>

        <div className="mt-4 space-y-3">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-col gap-3 rounded-xl border border-line/50 bg-field/30 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-[#1e2638] dark:bg-[#141926]/70"
            >
              <div className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-violet-600/30 text-xs font-bold text-violet-300 ring-1 ring-violet-500/30">
                  {log.actorInitials}
                </span>
                <div>
                  <h4 className="text-xs font-bold text-ink">{log.actionTitle}</h4>
                  <p className="mt-0.5 text-[11px] text-muted">
                    Lý do: {log.reason}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-auto text-xs">
                <div className="font-mono">
                  <span className="text-rose-400/80 line-through mr-1.5 opacity-80">
                    {log.oldValue}
                  </span>
                  <span className="text-muted mr-1.5">→</span>
                  <span className="font-semibold text-emerald-400">
                    {log.newValue}
                  </span>
                </div>
                <span className="text-[11px] text-muted/70">{log.timestamp}</span>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 text-[11px] text-muted/80">
          Owner/Manager có thể xem theo quyền dự án nhưng không thể sửa giờ của người khác như thể đó là giờ của mình.
        </p>
      </div>

      {/* Modals */}
      <AddManualTimeModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSubmit={handleAddManualTime}
      />

      <EditTimeModal
        open={!!editingEntry}
        entry={editingEntry}
        onClose={() => setEditingEntry(null)}
        onSave={handleSaveEdit}
      />
    </div>
  );
}
