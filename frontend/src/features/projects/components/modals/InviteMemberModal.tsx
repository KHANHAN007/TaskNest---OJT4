import { useState } from 'react';
import { Modal } from '../../../../shared/ui/Modal';
import type { ProjectRole } from '../../model/project-member.types';

export interface InviteMemberModalProps {
  open: boolean;
  onClose: () => void;
  onInvite: (email: string, role: ProjectRole, message: string) => void;
}

export function InviteMemberModal({ open, onClose, onInvite }: InviteMemberModalProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<ProjectRole>('Member');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Vui lòng nhập địa chỉ email');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setError('Địa chỉ email không hợp lệ');
      return;
    }
    onInvite(email.trim(), role, message.trim());
    setEmail('');
    setMessage('');
    setError('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Mời thành viên mới">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-ink">
            Email người nhận <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            placeholder="vd: ngocmai@tasknest.vn"
            className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
          />
          {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink">Vai trò trong dự án</label>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <label
              className={`flex cursor-pointer flex-col rounded-xl border p-3 transition-colors ${
                role === 'Member'
                  ? 'border-accent bg-accent/5'
                  : 'border-line bg-surface hover:bg-surface/80'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">Thành viên (Member)</span>
                <input
                  type="radio"
                  name="role"
                  value="Member"
                  checked={role === 'Member'}
                  onChange={() => setRole('Member')}
                  className="text-accent"
                />
              </div>
              <span className="mt-1 text-[11px] text-muted">
                Tham gia thực hiện nhiệm vụ và báo cáo tiến độ.
              </span>
            </label>

            <label
              className={`flex cursor-pointer flex-col rounded-xl border p-3 transition-colors ${
                role === 'Manager'
                  ? 'border-accent bg-accent/5'
                  : 'border-line bg-surface hover:bg-surface/80'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">Quản lý (Manager)</span>
                <input
                  type="radio"
                  name="role"
                  value="Manager"
                  checked={role === 'Manager'}
                  onChange={() => setRole('Manager')}
                  className="text-accent"
                />
              </div>
              <span className="mt-1 text-[11px] text-muted">
                Toàn quyền giao việc, duyệt hạn và mời thành viên.
              </span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink">Lời nhắn (Tùy chọn)</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder="Gửi lời chào hoặc lý do mời tham gia dự án..."
            className="mt-1.5 w-full resize-none rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
          />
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
            Gửi lời mời
          </button>
        </div>
      </form>
    </Modal>
  );
}
