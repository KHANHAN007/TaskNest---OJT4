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
      setError('Lý do chỉnh sửa là bắt buộc theo quy định audit log.');
      return;
    }

    onSave(entry.id, startTime, endTime, reason.trim());
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Chỉnh sửa phiên ghi giờ">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className="text-xs text-muted">Nhiệm vụ:</span>
          <p className="text-sm font-semibold text-ink">{entry.taskTitle}</p>
          <span className="text-xs text-muted">{entry.projectName}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-ink">Bắt đầu</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink">Kết thúc</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink">
            Lý do chỉnh sửa (Bắt buộc lưu vết kiểm toán) <span className="text-red-500">*</span>
          </label>
          <textarea
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="Nêu rõ lý do thay đổi thời gian..."
            rows={2}
            className="mt-1.5 w-full resize-none rounded-xl border border-line bg-surface px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
          />
          {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-tint"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-on-accent transition-colors hover:bg-accent-hover"
          >
            Cập nhật
          </button>
        </div>
      </form>
    </Modal>
  );
}
