import { useState } from 'react';
import { Modal } from '../../../../shared/ui/Modal';

interface InviteLinkQrModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitMockRequest?: (projectName: string, projectCode: string, message: string) => void;
}

export function InviteLinkQrModal({
  open,
  onClose,
  onSubmitMockRequest,
}: InviteLinkQrModalProps) {
  const [copied, setCopied] = useState(false);
  const [customReason, setCustomReason] = useState('Muốn tham gia hỗ trợ tối ưu giao diện.');
  const [selectedProject, setSelectedProject] = useState('Product Lab');

  const demoLink = `https://tasknest.vn/join/${selectedProject.toLowerCase().replace(/\s+/g, '-')}-7721`;

  const handleCopy = () => {
    navigator.clipboard?.writeText?.(demoLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customReason.trim()) return;

    const code = selectedProject
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    onSubmitMockRequest?.(selectedProject, code, customReason.trim());
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Link & QR Tham gia dự án"
      description="Minh họa cơ chế tham gia dự án qua liên kết chia sẻ hoặc mã QR (theo mục 2.3 SRS)."
      maxWidth="lg"
    >
      <div className="space-y-6">
        {/* QR Code & Link Preview Box */}
        <div className="flex flex-col items-center gap-5 rounded-xl border border-line bg-canvas/60 p-5 sm:flex-row sm:items-start">
          {/* Simulated QR Code Graphic */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex size-32 items-center justify-center rounded-xl border border-line bg-surface p-2 shadow-xs">
              <svg
                viewBox="0 0 100 100"
                className="size-full fill-ink"
                aria-label="Mã QR minh họa"
              >
                {/* QR corner square top-left */}
                <rect x="10" y="10" width="24" height="24" rx="2" fill="currentColor" />
                <rect x="14" y="14" width="16" height="16" rx="1" className="fill-surface" />
                <rect x="18" y="18" width="8" height="8" rx="1" fill="currentColor" />

                {/* QR corner square top-right */}
                <rect x="66" y="10" width="24" height="24" rx="2" fill="currentColor" />
                <rect x="70" y="14" width="16" height="16" rx="1" className="fill-surface" />
                <rect x="74" y="18" width="8" height="8" rx="1" fill="currentColor" />

                {/* QR corner square bottom-left */}
                <rect x="10" y="66" width="24" height="24" rx="2" fill="currentColor" />
                <rect x="14" y="70" width="16" height="16" rx="1" className="fill-surface" />
                <rect x="18" y="74" width="8" height="8" rx="1" fill="currentColor" />

                {/* Random QR data points */}
                <rect x="42" y="12" width="6" height="6" fill="currentColor" />
                <rect x="52" y="16" width="6" height="6" fill="currentColor" />
                <rect x="44" y="26" width="6" height="6" fill="currentColor" />
                <rect x="40" y="44" width="8" height="8" fill="currentColor" />
                <rect x="52" y="40" width="6" height="6" fill="currentColor" />
                <rect x="62" y="46" width="6" height="6" fill="currentColor" />
                <rect x="46" y="56" width="6" height="6" fill="currentColor" />
                <rect x="68" y="64" width="6" height="6" fill="currentColor" />
                <rect x="78" y="72" width="6" height="6" fill="currentColor" />
                <rect x="40" y="74" width="6" height="6" fill="currentColor" />
                <rect x="54" y="80" width="8" height="6" fill="currentColor" />
                <rect x="66" y="82" width="6" height="6" fill="currentColor" />
              </svg>
            </div>
            <span className="text-[11px] font-medium text-muted">Quét để mở trên điện thoại</span>
          </div>

          {/* Link Info & Copy */}
          <div className="flex-1 space-y-3">
            <div>
              <label htmlFor="project-select" className="text-xs font-semibold text-muted">
                Dự án minh họa:
              </label>
              <select
                id="project-select"
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink focus:border-accent focus:outline-hidden"
              >
                <option value="Product Lab">Product Lab</option>
                <option value="Design Ops">Design Ops</option>
                <option value="Mobile App v2">Mobile App v2</option>
                <option value="AI Workspace">AI Workspace</option>
              </select>
            </div>

            <div>
              <label htmlFor="demo-link-input" className="text-xs font-semibold text-muted">
                Đường dẫn mời công khai:
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="demo-link-input"
                  type="text"
                  readOnly
                  value={demoLink}
                  className="flex-1 rounded-lg border border-line bg-field px-3 py-1.5 text-xs text-muted select-all focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="shrink-0 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-on-accent transition hover:bg-accent-hover"
                >
                  {copied ? 'Đã sao chép!' : 'Sao chép'}
                </button>
              </div>
            </div>

            <p className="text-[11px] leading-relaxed text-muted">
              Người mở link/QR sẽ thấy trang giới thiệu dự án và có thể gửi yêu cầu tham gia kèm lý do để Owner/Manager phê duyệt.
            </p>
          </div>
        </div>

        {/* Interactive simulation test form */}
        <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-line/70 bg-panel/40 p-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-accent">
              Thử nghiệm gửi yêu cầu tham gia
            </h4>
            <span className="text-[11px] text-muted">Mô phỏng trải nghiệm ứng viên</span>
          </div>

          <div>
            <label htmlFor="join-reason-input" className="block text-xs font-medium text-ink">
              Lời nhắn gửi Owner/Manager:
            </label>
            <textarea
              id="join-reason-input"
              rows={2}
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder="Nhập lý do hoặc mong muốn đóng góp..."
              className="mt-1.5 block w-full rounded-lg border border-line bg-field p-2.5 text-xs text-ink placeholder:text-muted/60 focus:border-accent focus:outline-hidden"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted hover:text-ink"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={!customReason.trim()}
              className="rounded-lg bg-accent px-4 py-1.5 text-xs font-semibold text-on-accent shadow-xs transition hover:bg-accent-hover disabled:opacity-50"
            >
              Gửi yêu cầu thử nghiệm
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
