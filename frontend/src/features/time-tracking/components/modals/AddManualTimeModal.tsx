import { useState, useMemo } from 'react';
import { Modal } from '../../../../shared/ui/Modal';
import type { ManualTimeInput } from '../../model/timesheet.types';

export interface AddManualTimeModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: ManualTimeInput) => void;
}

export function AddManualTimeModal({
  open,
  onClose,
  onSubmit,
}: AddManualTimeModalProps) {
  const [taskId, setTaskId] = useState('MAC-134 · Thiết kế trạng thái trống');
  const [date, setDate] = useState('2026-06-19');
  const [startTime, setStartTime] = useState('13:30');
  const [endTime, setEndTime] = useState('14:30');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  // Check if the input time overlaps with the active running timer (which starts at 13:58)
  const isConflictWithActiveTimer = useMemo(() => {
    if (!startTime || !endTime) return false;
    // Active timer is on '13:58' onwards
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    const activeStartMinutes = 13 * 60 + 58; // 13:58

    return startMinutes < activeStartMinutes && endMinutes > activeStartMinutes;
  }, [startTime, endTime]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startTime || !endTime) {
      setError('Vui lòng nhập đầy đủ giờ bắt đầu và giờ kết thúc.');
      return;
    }
    if (startTime >= endTime) {
      setError('Giờ kết thúc phải sau giờ bắt đầu.');
      return;
    }
    if (isConflictWithActiveTimer) {
      setError(
        `Khoảng ${startTime}-${endTime} trùng với phiên đang chạy bắt đầu lúc 13:58. Vui lòng điều chỉnh lại giờ.`,
      );
      return;
    }
    if (!reason.trim()) {
      setError('Vui lòng nhập lý do bổ sung giờ.');
      return;
    }

    const [taskCode, taskTitle] = taskId.split(' · ');
    onSubmit({
      projectId: 'Website TaskNest',
      taskId: `${taskCode}: ${taskTitle || taskCode}`,
      date,
      startTime,
      endTime,
      reason: reason.trim(),
    });
    setError('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Bổ sung giờ đã quên"
      description="Chỉ áp dụng cho giờ của bạn trước khi nhiệm vụ hoàn thành."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Field: Nhiệm vụ */}
        <div>
          <label className="block text-xs font-semibold text-ink">Nhiệm vụ</label>
          <div className="relative mt-1.5">
            <select
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              className="w-full appearance-none rounded-xl border border-line bg-surface/90 py-2.5 pl-3.5 pr-10 text-xs font-medium text-ink focus:border-accent focus:outline-none dark:border-[#2b354f] dark:bg-[#181e30]"
            >
              <option value="MAC-134 · Thiết kế trạng thái trống">
                MAC-134 · Thiết kế trạng thái trống
              </option>
              <option value="MAC-128 · Hoàn thiện luồng đăng ký tài khoản">
                MAC-128 · Hoàn thiện luồng đăng ký tài khoản
              </option>
              <option value="BR-102 · Rà soát guideline typography">
                BR-102 · Rà soát guideline typography
              </option>
              <option value="GR-88 · Prototype luồng giới thiệu tính năng">
                GR-88 · Prototype luồng giới thiệu tính năng
              </option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-muted">
              <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Field: Ngày */}
        <div>
          <label className="block text-xs font-semibold text-ink">Ngày</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-surface/90 px-3.5 py-2.5 text-xs text-ink focus:border-accent focus:outline-none dark:border-[#2b354f] dark:bg-[#181e30]"
          />
        </div>

        {/* Fields: Bắt đầu & Kết thúc */}
        <div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-ink">Bắt đầu</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  if (error) setError('');
                }}
                className={`mt-1.5 w-full rounded-xl border bg-surface/90 px-3.5 py-2.5 text-xs font-mono text-ink focus:outline-none dark:bg-[#181e30] ${
                  isConflictWithActiveTimer
                    ? 'border-rose-500/80 focus:border-rose-500 text-rose-300'
                    : 'border-line dark:border-[#2b354f] focus:border-accent'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink">Kết thúc</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  if (error) setError('');
                }}
                className={`mt-1.5 w-full rounded-xl border bg-surface/90 px-3.5 py-2.5 text-xs font-mono text-ink focus:outline-none dark:bg-[#181e30] ${
                  isConflictWithActiveTimer
                    ? 'border-rose-500/80 focus:border-rose-500 text-rose-300'
                    : 'border-line dark:border-[#2b354f] focus:border-accent'
                }`}
              />
            </div>
          </div>

          {/* Conflict Warning text matching screenshot */}
          {isConflictWithActiveTimer && (
            <p className="mt-2 text-[11px] font-medium text-rose-400">
              Khoảng {startTime}-{endTime} trùng với phiên đang chạy bắt đầu lúc 13:58.
            </p>
          )}
        </div>

        {/* Field: Lý do * */}
        <div>
          <label className="block text-xs font-semibold text-ink">
            Lý do <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="Vì sao bạn cần bổ sung hoặc chỉnh sửa phiên này?"
            rows={3}
            className="mt-1.5 w-full resize-none rounded-xl border border-line bg-surface/90 px-3.5 py-2.5 text-xs text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none dark:border-[#2b354f] dark:bg-[#181e30]"
          />
          {error && !isConflictWithActiveTimer && (
            <p className="mt-1 text-xs text-rose-500">{error}</p>
          )}
        </div>

        {/* Info Box: Lịch sử hoạt động */}
        <div className="flex items-center gap-2.5 rounded-xl border border-indigo-500/20 bg-indigo-950/30 px-3.5 py-3 text-xs text-indigo-300">
          <svg
            className="size-4 shrink-0 text-indigo-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <circle cx="12" cy="12" r="9" strokeWidth={1.8} />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 7v5l3 2" />
          </svg>
          <span className="text-[11px] leading-tight">
            Giá trị trước và sau sẽ được lưu trong lịch sử hoạt động.
          </span>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-muted hover:text-ink transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="rounded-xl bg-accent px-5 py-2.5 text-xs font-semibold text-on-accent shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Bổ sung phiên
          </button>
        </div>
      </form>
    </Modal>
  );
}
