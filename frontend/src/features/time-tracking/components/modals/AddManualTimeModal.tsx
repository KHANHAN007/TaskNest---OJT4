import { useState } from 'react';
import { Modal } from '../../../../shared/ui/Modal';
import type { ManualTimeInput } from '../../model/timesheet.types';

export interface AddManualTimeModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: ManualTimeInput) => void;
}

export function AddManualTimeModal({ open, onClose, onSubmit }: AddManualTimeModalProps) {
  const [projectId, setProjectId] = useState('Website TaskNest');
  const [taskId, setTaskId] = useState('MAC-128: Hoàn thiện luồng đăng ký tài khoản');
  const [date, setDate] = useState('2026-06-20');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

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
    if (!reason.trim()) {
      setError('Vui lòng nhập lý do bổ sung giờ.');
      return;
    }

    onSubmit({
      projectId,
      taskId,
      date,
      startTime,
      endTime,
      reason: reason.trim(),
    });
    setError('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Bổ sung giờ làm việc">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-ink">Dự án</label>
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium text-ink focus:border-accent focus:outline-none"
          >
            <option value="Website TaskNest">Website TaskNest</option>
            <option value="Brand refresh">Brand refresh</option>
            <option value="Growth Q2">Growth Q2</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink">Nhiệm vụ</label>
          <select
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium text-ink focus:border-accent focus:outline-none"
          >
            <option value="MAC-128: Hoàn thiện luồng đăng ký tài khoản">
              MAC-128: Hoàn thiện luồng đăng ký tài khoản
            </option>
            <option value="MAC-132: Rà soát nội dung trang giới thiệu">
              MAC-132: Rà soát nội dung trang giới thiệu
            </option>
            <option value="BR-102: Rà soát guideline typography">
              BR-102: Rà soát guideline typography
            </option>
          </select>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-ink">Ngày</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
            />
          </div>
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
            Lý do bổ sung giờ <span className="text-red-500">*</span>
          </label>
          <textarea
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="vd: Quên bấm ghi giờ khi làm việc offline..."
            rows={2}
            className="mt-1.5 w-full resize-none rounded-xl border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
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
            Lưu thời gian
          </button>
        </div>
      </form>
    </Modal>
  );
}
