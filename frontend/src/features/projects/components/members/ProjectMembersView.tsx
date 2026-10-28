import { useState } from 'react';
import type {
  ProjectMember,
  ProjectRole,
  SentInvitation,
  ProjectJoinRequest,
  ProjectMemberTab,
} from '../../model/project-member.types';
import {
  INITIAL_PROJECT_MEMBERS,
  INITIAL_SENT_INVITATIONS,
  INITIAL_PROJECT_JOIN_REQUESTS,
} from '../../mocks/project-members.mock';
import { InviteMemberModal } from '../modals/InviteMemberModal';
import { ShareProjectModal } from '../modals/ShareProjectModal';

export interface ProjectMembersViewProps {
  projectName: string;
  projectCode: string;
  currentUserRole?: ProjectRole;
}

export function ProjectMembersView({
  projectName,
  projectCode,
  currentUserRole = 'Manager',
}: ProjectMembersViewProps) {
  const [activeTab, setActiveTab] = useState<ProjectMemberTab>('invitations');
  const [members, setMembers] = useState<ProjectMember[]>(INITIAL_PROJECT_MEMBERS);
  const [invitations, setInvitations] = useState<SentInvitation[]>(INITIAL_SENT_INVITATIONS);
  const [requests, setRequests] = useState<ProjectJoinRequest[]>(INITIAL_PROJECT_JOIN_REQUESTS);

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  // Handle revoking invitation
  const handleRevokeInvitation = (invitationId: string) => {
    setInvitations((prev) => prev.filter((item) => item.id !== invitationId));
  };

  // Handle accepting join request
  const handleAcceptRequest = (request: ProjectJoinRequest) => {
    const newMember: ProjectMember = {
      id: `mem-${Date.now()}`,
      name: request.name,
      email: request.email,
      role: 'Member',
      avatarText: request.avatarText,
      avatarColor: request.avatarColor,
      joinedAt: 'Vừa xong',
    };
    setMembers((prev) => [...prev, newMember]);
    setRequests((prev) => prev.filter((r) => r.id !== request.id));
  };

  // Handle rejecting join request
  const handleRejectRequest = (requestId: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== requestId));
  };

  // Handle sending new invitation
  const handleSendInvite = (email: string, role: ProjectRole) => {
    const initials = email.slice(0, 2).toUpperCase();
    const colors = [
      'bg-indigo-600/30 text-indigo-300 ring-1 ring-indigo-500/30',
      'bg-pink-600/30 text-pink-300 ring-1 ring-pink-500/30',
      'bg-cyan-600/30 text-cyan-300 ring-1 ring-cyan-500/30',
    ];
    const newInvite: SentInvitation = {
      id: `inv-send-${Date.now()}`,
      email,
      invitedByName: 'An Linh',
      invitedAt: 'Vừa xong',
      role,
      status: 'PENDING',
      avatarText: initials,
      avatarColor: colors[Math.floor(Math.random() * colors.length)],
    };
    setInvitations((prev) => [newInvite, ...prev]);
  };

  // Handle role change
  const handleChangeRole = (memberId: string, newRole: ProjectRole) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m)),
    );
  };

  // Handle remove member
  const handleRemoveMember = (memberId: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Action & Sub-header Bar (Matching Figma screenshot) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink">Thành viên & lời mời</h2>
          <p className="mt-1 text-xs text-muted">
            {members.length} thành viên đang tham gia dự án.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Manager status pill */}
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs font-medium text-indigo-400">
            <span className="size-1.5 rounded-full bg-indigo-400 animate-pulse" />
            <span>{currentUserRole} · Đang hoạt động</span>
          </div>

          {/* Share QR / Link Button */}
          <button
            type="button"
            onClick={() => setShareModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface/80 px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-tint hover:border-line/80 dark:border-[#22293d] dark:bg-[#151a27]"
          >
            <svg
              className="size-4 text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              />
            </svg>
            <span>Chia sẻ link / QR</span>
          </button>

          {/* Invite Member Primary Button */}
          <button
            type="button"
            onClick={() => setInviteModalOpen(true)}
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
            <span>Mời thành viên</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs: Thành viên / Lời mời đã gửi / Yêu cầu tham gia */}
      <div className="flex items-center gap-2 border-b border-line/60 pb-3 dark:border-[#22293d]">
        <button
          type="button"
          onClick={() => setActiveTab('members')}
          className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
            activeTab === 'members'
              ? 'bg-field text-ink shadow-2xs dark:bg-[#1e2538]'
              : 'text-muted hover:text-ink hover:bg-field/40'
          }`}
        >
          <span>Thành viên</span>
          <span
            className={`rounded-full px-1.5 py-0.2 text-[11px] font-bold ${
              activeTab === 'members'
                ? 'bg-accent/15 text-accent'
                : 'bg-field text-muted dark:bg-[#252e44]'
            }`}
          >
            {members.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('invitations')}
          className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
            activeTab === 'invitations'
              ? 'bg-field text-ink shadow-2xs dark:bg-[#1e2538]'
              : 'text-muted hover:text-ink hover:bg-field/40'
          }`}
        >
          <span>Lời mời đã gửi</span>
          <span
            className={`rounded-full px-1.5 py-0.2 text-[11px] font-bold ${
              activeTab === 'invitations'
                ? 'bg-accent/15 text-accent'
                : 'bg-field text-muted dark:bg-[#252e44]'
            }`}
          >
            {invitations.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
            activeTab === 'requests'
              ? 'bg-field text-ink shadow-2xs dark:bg-[#1e2538]'
              : 'text-muted hover:text-ink hover:bg-field/40'
          }`}
        >
          <span>Yêu cầu tham gia</span>
          <span
            className={`rounded-full px-1.5 py-0.2 text-[11px] font-bold ${
              activeTab === 'requests'
                ? 'bg-accent/15 text-accent'
                : 'bg-field text-muted dark:bg-[#252e44]'
            }`}
          >
            {requests.length}
          </span>
        </button>
      </div>

      {/* Tab 2: Lời mời đã gửi (Matching Screenshot UI) */}
      {activeTab === 'invitations' && (
        <div className="overflow-hidden rounded-2xl border border-line/80 bg-surface/90 shadow-2xs dark:border-[#22293d] dark:bg-[#151a27]">
          {invitations.length > 0 ? (
            <div className="divide-y divide-line/60 dark:divide-[#22293d]">
              {invitations.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between transition-colors hover:bg-field/30 dark:hover:bg-[#1a2133]"
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${inv.avatarColor}`}
                    >
                      {inv.avatarText}
                    </span>
                    <div>
                      <h4 className="text-sm font-semibold text-ink">{inv.email}</h4>
                      <p className="mt-0.5 text-xs text-muted">
                        Được mời bởi {inv.invitedByName} · {inv.invitedAt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-auto">
                    {/* Status badge: Đang chờ */}
                    <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-400 border border-amber-500/20">
                      Đang chờ
                    </span>

                    {/* Revoke button: Thu hồi */}
                    <button
                      type="button"
                      onClick={() => handleRevokeInvitation(inv.id)}
                      className="rounded-lg px-2.5 py-1 text-xs font-medium text-muted hover:text-red-400 transition-colors"
                    >
                      Thu hồi
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <svg
                className="mx-auto size-10 text-muted/50"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <p className="mt-3 text-sm font-medium text-ink">Chưa có lời mời nào đang chờ</p>
              <p className="mt-1 text-xs text-muted">
                Bạn có thể gửi lời mời tham gia dự án bằng nút &quot;Mời thành viên&quot;.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 1: Thành viên đang tham gia (12 thành viên) */}
      {activeTab === 'members' && (
        <div className="overflow-hidden rounded-2xl border border-line/80 bg-surface/90 shadow-2xs dark:border-[#22293d] dark:bg-[#151a27]">
          <div className="divide-y divide-line/60 dark:divide-[#22293d]">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between transition-colors hover:bg-field/30 dark:hover:bg-[#1a2133]"
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${member.avatarColor}`}
                  >
                    {member.avatarText}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-ink">{member.name}</h4>
                      {member.isCurrentUser && (
                        <span className="rounded-full bg-accent/10 px-2 py-0.2 text-[10px] font-semibold text-accent">
                          Bạn
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted">{member.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-auto">
                  <span className="hidden text-xs text-muted md:inline">
                    Tham gia {member.joinedAt}
                  </span>

                  {/* Role selector or badge */}
                  {currentUserRole === 'Owner' && !member.isCurrentUser ? (
                    <select
                      value={member.role}
                      onChange={(e) =>
                        handleChangeRole(member.id, e.target.value as ProjectRole)
                      }
                      className="rounded-xl border border-line bg-field/60 px-2.5 py-1 text-xs font-medium text-ink focus:border-accent focus:outline-none dark:bg-[#1f2638]"
                    >
                      <option value="Manager">Quản lý (Manager)</option>
                      <option value="Member">Thành viên (Member)</option>
                    </select>
                  ) : (
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        member.role === 'Owner'
                          ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                          : member.role === 'Manager'
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                            : 'bg-field text-muted dark:bg-[#1f2638]'
                      }`}
                    >
                      {member.role}
                    </span>
                  )}

                  {/* Action button if manager / owner */}
                  {!member.isCurrentUser && member.role !== 'Owner' && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member.id)}
                      className="rounded-lg p-1 text-muted hover:text-red-400 transition-colors"
                      title="Xóa khỏi dự án"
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
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Yêu cầu tham gia (3 yêu cầu) */}
      {activeTab === 'requests' && (
        <div className="overflow-hidden rounded-2xl border border-line/80 bg-surface/90 shadow-2xs dark:border-[#22293d] dark:bg-[#151a27]">
          {requests.length > 0 ? (
            <div className="divide-y divide-line/60 dark:divide-[#22293d]">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between transition-colors hover:bg-field/30 dark:hover:bg-[#1a2133]"
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${req.avatarColor}`}
                    >
                      {req.avatarText}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-ink">{req.name}</h4>
                        <span className="text-xs text-muted">({req.email})</span>
                      </div>
                      <p className="mt-1 text-xs text-muted font-normal italic">
                        &quot;{req.message}&quot;
                      </p>
                      <span className="mt-1 block text-[11px] text-muted/70">
                        Gửi lúc: {req.requestedAt}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => handleRejectRequest(req.id)}
                      className="rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted hover:text-red-400 hover:border-red-400/30 transition-colors"
                    >
                      Từ chối
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAcceptRequest(req)}
                      className="rounded-xl bg-accent px-3.5 py-1.5 text-xs font-semibold text-on-accent hover:bg-accent-hover transition-colors"
                    >
                      Chấp nhận
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <svg
                className="mx-auto size-10 text-muted/50"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="mt-3 text-sm font-medium text-ink">Không có yêu cầu tham gia nào</p>
              <p className="mt-1 text-xs text-muted">
                Khi có người xin vào dự án qua liên kết hoặc mã QR, yêu cầu sẽ xuất hiện tại đây.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <InviteMemberModal
        open={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        onInvite={handleSendInvite}
      />

      <ShareProjectModal
        open={shareModalOpen}
        projectName={projectName}
        projectCode={projectCode}
        onClose={() => setShareModalOpen(false)}
      />
    </div>
  );
}
