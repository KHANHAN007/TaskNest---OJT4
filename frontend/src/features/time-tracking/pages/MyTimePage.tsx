import { useState, useMemo } from 'react';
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
  const [isTimerRunning, setIsTimerRunning] = useState(true);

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
      oldValue: `${target.startTime}-${target.endTime} · ${target.durationFormatted.slice(0, 5)}`,
      newValue: `${startTime}-${endTime} · ${newDurationFormatted.slice(0, 5)}`,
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
      return matchSearch && matchProject;
    });
  }, [entries, search, projectFilter]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
            KHÔNG GIAN CÁ NHÂN
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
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
      <div className="flex flex-col gap-4 rounded-2xl border border-indigo-500/30 bg-indigo-950/20 p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-indigo-500/20 dark:bg-[#13182b]">
        <div className="flex items-center gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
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
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface/90 px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-tint hover:border-line dark:border-[#22293d] dark:bg-[#151a27]"
          >
            <svg
              className="size-3.5 text-muted"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
            <span>{isTimerRunning ? 'Dừng' : 'Tiếp tục'}</span>
          </button>
        </div>
      </div>

      {/* Summary 3 Cards */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-3 gap-3 sm:w-auto">
          <div className="rounded-2xl border border-line/80 bg-surface/90 p-4 shadow-2xs dark:border-[#22293d] dark:bg-[#151a27]">
            <span className="text-xs text-muted">Hôm nay</span>
            <p className="mt-1 font-mono text-lg font-bold text-ink">
              {MOCK_SUMMARY_STATS.todayFormatted}
            </p>
          </div>

          <div className="rounded-2xl border border-line/80 bg-surface/90 p-4 shadow-2xs dark:border-[#22293d] dark:bg-[#151a27]">
            <span className="text-xs text-muted">Tuần này</span>
            <p className="mt-1 font-mono text-lg font-bold text-ink">
              {MOCK_SUMMARY_STATS.thisWeekFormatted}
            </p>
          </div>

          <div className="rounded-2xl border border-line/80 bg-surface/90 p-4 shadow-2xs dark:border-[#22293d] dark:bg-[#151a27]">
            <span className="text-xs text-muted">Tháng 6</span>
            <p className="mt-1 font-mono text-lg font-bold text-ink">
              {MOCK_SUMMARY_STATS.thisMonthFormatted}
            </p>
          </div>
        </div>

        <p className="max-w-xs text-right text-[11px] leading-relaxed text-muted hidden lg:block">
          Thời lượng phản ánh thời gian đã ghi, không phải điểm năng suất.
        </p>
      </div>

      {/* Search & Filters Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <svg
            className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm dự án hoặc nhiệm vụ..."
            className="w-full rounded-xl border border-line bg-surface/90 py-2 pl-10 pr-4 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none dark:border-[#22293d] dark:bg-[#151a27]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date Range Picker Pill */}
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface/90 px-3 py-1.5 text-xs font-medium text-ink hover:bg-tint dark:border-[#22293d] dark:bg-[#151a27]"
          >
            <svg
              className="size-3.5 text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" strokeWidth={1.8} />
              <path strokeLinecap="round" strokeWidth={1.8} d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            <span>01-20 thg 6</span>
          </button>

          {/* Project Filter */}
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="rounded-xl border border-line bg-surface/90 px-3 py-1.5 text-xs font-medium text-ink focus:border-accent focus:outline-none dark:border-[#22293d] dark:bg-[#151a27]"
          >
            <option value="ALL">Dự án: Tất cả</option>
            <option value="Website TaskNest">Website TaskNest</option>
            <option value="Brand refresh">Brand refresh</option>
            <option value="Growth Q2">Growth Q2</option>
          </select>

          {/* Task Filter Button */}
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface/90 px-3 py-1.5 text-xs font-medium text-ink hover:bg-tint dark:border-[#22293d] dark:bg-[#151a27]"
          >
            <svg
              className="size-3.5 text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
              />
            </svg>
            <span>Nhiệm vụ</span>
          </button>
        </div>
      </div>

      {/* Time Tracking Table (Matching Figma Screenshot) */}
      <div className="overflow-hidden rounded-2xl border border-line/80 bg-surface/90 shadow-2xs dark:border-[#22293d] dark:bg-[#151a27]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line/60 bg-field/40 text-[11px] font-semibold text-muted dark:border-[#22293d] dark:bg-[#181f30]">
                <th className="py-3 pl-4 pr-3">Ngày</th>
                <th className="px-3 py-3">Dự án / nhiệm vụ</th>
                <th className="px-3 py-3">Bắt đầu</th>
                <th className="px-3 py-3">Kết thúc</th>
                <th className="px-3 py-3">Thời lượng</th>
                <th className="px-3 py-3">Trạng thái</th>
                <th className="py-3 pl-3 pr-4 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60 dark:divide-[#22293d]">
              {filteredEntries.map((entry) => (
                <tr
                  key={entry.id}
                  className="transition-colors hover:bg-field/30 dark:hover:bg-[#1a2133]"
                >
                  <td className="py-3.5 pl-4 pr-3 font-medium text-ink">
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
                          ? 'border border-indigo-500/30 bg-indigo-500/10 text-indigo-400'
                          : entry.status === 'SAVED'
                            ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                            : entry.status === 'UNSYNCED'
                              ? 'border border-amber-500/30 bg-amber-500/10 text-amber-400'
                              : 'bg-field text-muted dark:bg-[#1f2638]'
                      }`}
                    >
                      {entry.statusLabel}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 pr-4 text-right">
                    {entry.canEdit ? (
                      <button
                        type="button"
                        onClick={() => setEditingEntry(entry)}
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        Sửa
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="text-muted hover:text-ink"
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
        <div className="flex items-center justify-between border-t border-line/60 px-4 py-3 text-xs text-muted dark:border-[#22293d]">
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
      <div className="rounded-2xl border border-line/80 bg-surface/90 p-5 shadow-2xs dark:border-[#22293d] dark:bg-[#151a27]">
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
              className="flex flex-col gap-3 rounded-xl border border-line/50 bg-field/30 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-[#22293d] dark:bg-[#181f30]"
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
                  <span className="text-muted line-through mr-1.5 opacity-70">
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
