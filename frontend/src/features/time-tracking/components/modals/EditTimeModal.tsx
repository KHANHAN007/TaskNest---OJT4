import { useState } from 'react';
import { Modal } from '../../../../shared/ui/Modal';
import type { TimeEntry } from '../../model/timesheet.types';

export interface EditTimeModalProps {
  open: boolean;
  entry: TimeEntry | null;
  onClose: () => void;
  onSave: (
    entryId: string,
    startTime: string,
    endTime: string,
    reason: string,
  ) => void;
}

export function EditTimeModal({
  open,
  entry,
  onClose,
  onSave,
}: EditTimeModalProps) {
  const [startTime, setStartTime] = useState(entry?.startTime ?? '09:14');
  const [endTime, setEndTime] = useState(entry?.endTime ?? '10:44');
  const [reason, setReason] = useState('Quên dừng giờ khi chuyển sang họp nhóm.');
  const [error, setError] = useState('');

  if (!entry) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startTime || !endTime) {
      setError('Vui lòng nhập đầy đủ giờ bắt đầu và kết thúc.');
      return;
    }
    if (startTime >= endTime) {
      setError('Giờ kết thúc phải sau giờ bắt đầu.');
      return;
    }
    if (!reason.trim()) {
      setError('Lý do chỉnh sửa là bắt buộc theo quy định kiểm toán.');
      return;
    }

    onSave(entry.id, startTime, endTime, reason.trim());
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Chỉnh sửa phiên ghi giờ"
      description="Chỉnh sửa khoảng thời gian và lý do thay đổi."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl border border-line/60 bg-field/30 p-3.5 dark:border-[#2b354f] dark:bg-[#181e30]">
          <span className="text-[11px] font-semibold text-muted">NHIỆM VỤ</span>
          <p className="mt-0.5 text-xs font-bold text-ink">{entry.taskTitle}</p>
          <span className="block text-[11px] text-muted">{entry.projectName}</span>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-ink">Bắt đầu</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface/90 px-3.5 py-2.5 font-mono text-xs text-ink focus:border-accent focus:outline-none dark:border-[#2b354f] dark:bg-[#181e30]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink">Kết thúc</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface/90 px-3.5 py-2.5 font-mono text-xs text-ink focus:border-accent focus:outline-none dark:border-[#2b354f] dark:bg-[#181e30]"
            />
          </div>
        </div>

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
          {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
        </div>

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
            Cập nhật phiên
          </button>
        </div>
      </form>
    </Modal>
  );
}
