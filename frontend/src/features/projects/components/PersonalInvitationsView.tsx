import { useState } from 'react';
import {
  INITIAL_DIRECT_INVITATIONS,
  INITIAL_SENT_REQUESTS,
} from '../mocks/invitations.mock';
import type {
  DirectInvitation,
  JoinRequest,
  PersonalInvitationTab,
} from '../model/invitation.types';
import { DirectInvitationItem } from './DirectInvitationItem';
import { SentRequestItem } from './SentRequestItem';
import { InviteLinkQrModal } from './modals/InviteLinkQrModal';

export interface PersonalInvitationsViewProps {
  /** Optional custom class for outer wrapper */
  className?: string;
  /** Optional initial active tab */
  defaultTab?: PersonalInvitationTab;
}

export function PersonalInvitationsView({
  className = '',
  defaultTab = 'sent_requests',
}: PersonalInvitationsViewProps) {
  const [activeTab, setActiveTab] = useState<PersonalInvitationTab>(defaultTab);
  const [sentRequests, setSentRequests] = useState<JoinRequest[]>(INITIAL_SENT_REQUESTS);
  const [directInvitations, setDirectInvitations] =
    useState<DirectInvitation[]>(INITIAL_DIRECT_INVITATIONS);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 3200);
  };

  // Handlers for "Yêu cầu đã gửi"
  const handleCancelRequest = (requestId: string) => {
    const target = sentRequests.find((r) => r.id === requestId);
    if (!target) return;

    if (window.confirm(`Bạn có chắc muốn hủy yêu cầu tham gia dự án "${target.projectName}"?`)) {
      setSentRequests((prev) =>
        prev.map((item) =>
          item.id === requestId ? { ...item, status: 'CANCELLED' } : item,
        ),
      );
      showToast(`Đã hủy yêu cầu tham gia "${target.projectName}".`);
    }
  };

  // Handlers for "Lời mời trực tiếp"
  const handleAcceptInvitation = (invitationId: string) => {
    const target = directInvitations.find((i) => i.id === invitationId);
    if (!target) return;

    setDirectInvitations((prev) =>
      prev.map((item) =>
        item.id === invitationId ? { ...item, status: 'ACCEPTED' } : item,
      ),
    );
    showToast(`Đã chấp nhận lời mời tham gia dự án "${target.projectName}".`);
  };

  const handleDeclineInvitation = (invitationId: string) => {
    const target = directInvitations.find((i) => i.id === invitationId);
    if (!target) return;

    if (window.confirm(`Bạn có chắc muốn từ chối lời mời vào dự án "${target.projectName}"?`)) {
      setDirectInvitations((prev) =>
        prev.map((item) =>
          item.id === invitationId ? { ...item, status: 'DECLINED' } : item,
        ),
      );
      showToast(`Đã từ chối lời mời vào "${target.projectName}".`);
    }
  };

  // Add new mock request from Link/QR modal
  const handleNewRequestFromModal = (
    projectName: string,
    projectCode: string,
    message: string,
  ) => {
    const newReq: JoinRequest = {
      id: `req-${Date.now()}`,
      projectId: `proj-${Date.now()}`,
      projectName,
      projectCode,
      projectColor: 'from-amber-500/20 to-orange-600/20 text-amber-400 border-amber-500/30',
      sentAt: 'Gửi vừa xong',
      message,
      status: 'PENDING',
    };

    setSentRequests((prev) => [newReq, ...prev]);
    setActiveTab('sent_requests');
    showToast(`Đã gửi yêu cầu tham gia dự án "${projectName}".`);
  };

  // Counts for tab badges
  const pendingRequestsCount = sentRequests.filter(
    (r) => r.status === 'PENDING' || r.status === 'ACCEPTED' || r.status === 'REJECTED',
  ).length;

  const pendingInvitationsCount = directInvitations.filter(
    (i) => i.status === 'PENDING',
  ).length;

  return (
    <div className={`w-full space-y-6 ${className}`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-ink shadow-lg animate-in slide-in-from-bottom-5"
        >
          <span className="flex size-2 rounded-full bg-accent" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-accent">
            KHÔNG GIAN CÁ NHÂN
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Lời mời &amp; yêu cầu của tôi
          </h1>
          <p className="mt-1 text-sm text-muted">
            Theo dõi quyền tham gia dự án của tài khoản này.
          </p>
        </div>

        {/* Action Button: Mở trang link/QR minh họa */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setIsQrModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface/80 px-4 py-2.5 text-xs font-semibold text-ink shadow-xs backdrop-blur-xs transition hover:border-accent hover:bg-surface hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            <svg
              className="size-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"
              />
            </svg>
            Mở trang link/QR minh họa
          </button>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="border-b border-line">
        <nav
          className="-mb-px flex space-x-6 sm:space-x-8"
          aria-label="Tabs lời mời và yêu cầu"
        >
          {/* Tab 1: Lời mời trực tiếp */}
          <button
            type="button"
            onClick={() => setActiveTab('direct_invitations')}
            className={`group inline-flex items-center gap-2 border-b-2 py-3.5 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'direct_invitations'
                ? 'border-accent text-ink'
                : 'border-transparent text-muted hover:border-line hover:text-ink'
            }`}
          >
            <span>Lời mời trực tiếp</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                activeTab === 'direct_invitations'
                  ? 'bg-accent/20 text-accent'
                  : 'bg-field text-muted group-hover:text-ink'
              }`}
            >
              {pendingInvitationsCount > 0
                ? pendingInvitationsCount
                : directInvitations.length}
            </span>
          </button>

          {/* Tab 2: Yêu cầu đã gửi (Active in screenshot) */}
          <button
            type="button"
            onClick={() => setActiveTab('sent_requests')}
            className={`group inline-flex items-center gap-2 border-b-2 py-3.5 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'sent_requests'
                ? 'border-accent text-ink'
                : 'border-transparent text-muted hover:border-line hover:text-ink'
            }`}
          >
            <span>Yêu cầu đã gửi</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                activeTab === 'sent_requests'
                  ? 'bg-accent/20 text-accent'
                  : 'bg-field text-muted group-hover:text-ink'
              }`}
            >
              {pendingRequestsCount}
            </span>
          </button>
        </nav>
      </div>

      {/* Main Content List Container */}
      <div className="overflow-hidden rounded-2xl border border-line bg-surface/70 shadow-xs backdrop-blur-xs">
        {activeTab === 'sent_requests' ? (
          sentRequests.length > 0 ? (
            <div className="divide-y divide-line/70">
              {sentRequests.map((request) => (
                <SentRequestItem
                  key={request.id}
                  request={request}
                  onCancelRequest={handleCancelRequest}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl border border-line bg-canvas text-muted">
                <svg
                  className="size-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-ink">
                Chưa có yêu cầu tham gia nào
              </h3>
              <p className="mt-1 text-xs text-muted max-w-sm">
                Bạn chưa gửi yêu cầu tham gia vào dự án nào. Bạn có thể sử dụng link hoặc mã QR để yêu cầu tham gia.
              </p>
              <button
                type="button"
                onClick={() => setIsQrModalOpen(true)}
                className="mt-4 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-on-accent transition hover:bg-accent-hover"
              >
                Mở link/QR thử nghiệm
              </button>
            </div>
          )
        ) : directInvitations.length > 0 ? (
          <div className="divide-y divide-line/70">
            {directInvitations.map((invitation) => (
              <DirectInvitationItem
                key={invitation.id}
                invitation={invitation}
                onAccept={handleAcceptInvitation}
                onDecline={handleDeclineInvitation}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl border border-line bg-canvas text-muted">
              <svg
                className="size-7"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                />
              </svg>
            </div>
            <h3 className="mt-4 text-sm font-semibold text-ink">
              Không có lời mời nào
            </h3>
            <p className="mt-1 text-xs text-muted max-w-sm">
              Hiện tại chưa có dự án nào gửi lời mời trực tiếp đến tài khoản này.
            </p>
          </div>
        )}
      </div>

      {/* Link / QR Simulation Modal */}
      <InviteLinkQrModal
        open={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onSubmitMockRequest={handleNewRequestFromModal}
      />
    </div>
  );
}
