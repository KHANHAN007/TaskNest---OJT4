import { useState, type FormEvent } from 'react';
import { Modal } from '../../../../shared/ui/Modal';
import type { CreateProjectInput } from '../../model/project.types';

export interface CreateProjectModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: CreateProjectInput) => void;
}

export function CreateProjectModal({
  open,
  onClose,
  onSubmit,
}: CreateProjectModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Tên dự án không được để trống.');
      return;
    }

    setError(null);
    onSubmit({
      name: name.trim(),
      description: description.trim(),
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    });
    setName('');
    setDescription('');
    setStartDate('');
    setEndDate('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tạo dự án mới"
      description="Khởi tạo không gian làm việc và quản lý công việc cho nhóm."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4 text-ink">
        <div>
          <label htmlFor="project-name-input" className="block text-xs font-semibold text-ink">
            Tên dự án <span className="text-danger" aria-hidden="true">*</span>
          </label>
          <input
            id="project-name-input"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Ví dụ: Nâng cấp cổng thanh toán..."
            className="mt-1.5 block w-full rounded-xl border border-line bg-field px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-hidden"
          />
          {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
        </div>

        <div>
          <label htmlFor="project-desc-input" className="block text-xs font-semibold text-ink">
            Mô tả dự án
          </label>
          <textarea
            id="project-desc-input"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả mục tiêu, phạm vi hoặc ghi chú quan trọng..."
            className="mt-1.5 block w-full rounded-xl border border-line bg-field px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-hidden"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="project-start-date" className="block text-xs font-semibold text-ink">
              Ngày bắt đầu
            </label>
            <input
              id="project-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1.5 block w-full rounded-xl border border-line bg-field px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-hidden"
            />
          </div>

          <div>
            <label htmlFor="project-end-date" className="block text-xs font-semibold text-ink">
              Ngày kết thúc
            </label>
            <input
              id="project-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1.5 block w-full rounded-xl border border-line bg-field px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-hidden"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-line/60">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-muted transition hover:bg-field hover:text-ink"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent shadow-xs transition hover:bg-accent-hover"
          >
            Tạo dự án
          </button>
        </div>
      </form>
    </Modal>
  );
}
