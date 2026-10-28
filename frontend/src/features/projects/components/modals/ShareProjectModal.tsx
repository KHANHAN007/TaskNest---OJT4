import { useState } from 'react';
import { Modal } from '../../../../shared/ui/Modal';

export interface ShareProjectModalProps {
  open: boolean;
  projectName: string;
  projectCode: string;
  onClose: () => void;
}

export function ShareProjectModal({
  open,
  projectName,
  projectCode,
  onClose,
}: ShareProjectModalProps) {
  const [copied, setCopied] = useState(false);
  const inviteUrl = `${window.location.origin}/join/${projectCode.toLowerCase()}-invite-98234`;

  const handleCopy = () => {
    void navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal open={open} onClose={onClose} title="Chia sẻ liên kết & QR">
      <div className="space-y-5 text-center">
        <p className="text-xs text-muted">
          Bất kỳ ai có liên kết hoặc mã QR này đều có thể gửi yêu cầu tham gia dự án{' '}
          <strong className="text-ink">{projectName}</strong>.
        </p>

        {/* QR Code Container */}
        <div className="mx-auto flex size-44 items-center justify-center rounded-2xl border border-line/80 bg-white p-3 shadow-inner">
          <svg
            className="size-full text-slate-900"
            viewBox="0 0 100 100"
            fill="currentColor"
          >
            {/* Realistic SVG QR Pattern */}
            <rect x="0" y="0" width="30" height="30" rx="3" />
            <rect x="5" y="5" width="20" height="20" fill="white" rx="1" />
            <rect x="10" y="10" width="10" height="10" />

            <rect x="70" y="0" width="30" height="30" rx="3" />
            <rect x="75" y="5" width="20" height="20" fill="white" rx="1" />
            <rect x="80" y="10" width="10" height="10" />

            <rect x="0" y="70" width="30" height="30" rx="3" />
            <rect x="5" y="75" width="20" height="20" fill="white" rx="1" />
            <rect x="10" y="80" width="10" height="10" />

            {/* Pattern Dots */}
            <rect x="38" y="10" width="8" height="8" />
            <rect x="50" y="10" width="8" height="8" />
            <rect x="38" y="24" width="8" height="8" />
            <rect x="10" y="38" width="8" height="8" />
            <rect x="24" y="38" width="8" height="8" />
            <rect x="42" y="42" width="16" height="16" rx="2" fill="#4f46e5" />
            <rect x="68" y="38" width="8" height="8" />
            <rect x="82" y="38" width="8" height="8" />
            <rect x="38" y="68" width="8" height="8" />
            <rect x="54" y="68" width="8" height="8" />
            <rect x="68" y="68" width="8" height="8" />
            <rect x="82" y="68" width="8" height="8" />
            <rect x="68" y="82" width="8" height="8" />
          </svg>
        </div>

        {/* Copy Link Input */}
        <div>
          <label className="block text-left text-xs font-semibold text-ink">
            Liên kết mời trực tiếp
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              className="w-full truncate rounded-xl border border-line bg-surface px-3 py-2 text-xs text-muted focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-accent text-on-accent hover:bg-accent-hover'
              }`}
            >
              {copied ? 'Đã chép!' : 'Sao chép'}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-line/60 bg-field/50 px-3.5 py-2.5 text-xs text-muted">
          <span>Thời hạn liên kết</span>
          <span className="font-medium text-ink">Có hiệu lực trong 7 ngày</span>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-line bg-surface py-2 text-xs font-semibold text-ink transition-colors hover:bg-tint"
          >
            Đóng
          </button>
        </div>
      </div>
    </Modal>
  );
}
