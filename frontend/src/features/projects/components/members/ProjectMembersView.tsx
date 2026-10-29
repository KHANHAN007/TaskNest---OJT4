import { useRef, useState } from 'react';
import { useSession } from '../../../auth';
import { useWorkspace } from '../../../workspace';
import { useProjectMembers } from '../../hooks/useProjectMembers';
import {
  cancelProjectInvitation,
  decideProjectRequest,
  inviteProjectMember,
  removeProjectMember,
  setProjectMemberRole,
} from '../../api/project-members.api';
import type { ProjectMemberTab } from '../../model/project-member.types';
import type { MyProjectItem } from '../../model/project.types';
import { InviteMemberModal } from '../modals/InviteMemberModal';
import { ShareProjectModal } from '../modals/ShareProjectModal';
const statuses: Record<string, string> = {
  ACTIVE: 'Đang tham gia',
  PENDING: 'Chờ phản hồi',
  ACCEPTED: 'Đã chấp nhận',
  REJECTED: 'Đã từ chối',
  CANCELLED: 'Đã hủy',
  EXPIRED: 'Hết hạn',
  CLOSED: 'Đã đóng',
};
const roles: Record<string, string> = {
  Owner: 'Chủ dự án',
  Manager: 'Quản lý',
  Member: 'Thành viên',
};
const date = (value: string) =>
  new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
export interface ProjectMembersViewProps {
  project: MyProjectItem;
}
export function ProjectMembersView({ project }: ProjectMembersViewProps) {
  const session = useSession();
  return session.status === 'authenticated' ? (
    <Members
      key={`${session.user.id}/${project.id}`}
      project={project}
      userId={session.user.id}
    />
  ) : null;
}
function Members({
  project,
  userId,
}: {
  project: MyProjectItem;
  userId: string;
}) {
  const [tab, setTab] = useState<ProjectMemberTab>('members');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const busy = useRef(false);
  const workspace = useWorkspace();

  const {
    data,
    error: loadError,
    refresh,
  } = useProjectMembers(userId, project.id, tab, page, size);
  const manager = !!data && data.role !== 'MEMBER';
  const editable = manager && !data?.archived && project.status !== 'ARCHIVED';
  const owner = data?.role === 'OWNER' && editable;
  const reload = async () => {
    await Promise.all([refresh(), workspace.refresh()]);
  };
  const action = async (operation: () => Promise<unknown>, message: string) => {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError('');
    setFeedback('');
    try {
      await operation();
      setFeedback(message);
      await reload();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Không thể thực hiện thao tác.',
      );
      await refresh();
    } finally {
      busy.current = false;
      setPending(false);
    }
  };
  const tabs = manager
    ? (['members', 'invitations', 'requests'] as const)
    : (['members'] as const);
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-ink">Thành viên & lời mời</h2>
          <p className="mt-1 text-sm text-muted">
            Quản lý người tham gia và các yêu cầu vào dự án.
          </p>
        </div>
        {editable && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShareOpen(true)}
              className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold"
            >
              Chia sẻ link / QR
            </button>
            <button
              onClick={() => setInviteOpen(true)}
              className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-on-accent"
            >
              Mời thành viên
            </button>
          </div>
        )}
      </div>
      <div
        className="flex gap-2 overflow-x-auto border-b border-line pb-3"
        aria-label="Danh sách thành viên và lời mời"
      >
        {tabs.map((value) => (
          <button
            key={value}
            aria-pressed={tab === value}
            onClick={() => {
              setTab(value);
              setPage(0);
              setError('');
              setFeedback('');
            }}
            className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold ${tab === value ? 'bg-tint text-accent' : 'text-muted hover:text-ink'}`}
          >
            {value === 'members'
              ? 'Thành viên'
              : value === 'invitations'
                ? 'Lời mời đã gửi'
                : 'Yêu cầu tham gia'}
          </button>
        ))}
      </div>
      {(error || loadError) && (
        <p
          role="alert"
          className="rounded-xl border border-line bg-surface p-4 text-sm text-red-500"
        >
          {error || loadError}
          <button className="ml-3 underline" onClick={() => void refresh()}>
            Tải lại
          </button>
        </p>
      )}
      {feedback && (
        <p role="status" className="rounded-xl bg-tint p-3 text-sm text-ink">
          {feedback}
        </p>
      )}
      {!data && !loadError && (
        <p role="status" className="py-10 text-center text-sm text-muted">
          Đang tải dữ liệu…
        </p>
      )}
      {data && (
        <>
          <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {!data.items.length && (
              <p className="p-10 text-center text-sm text-muted">
                {tab === 'members'
                  ? 'Chưa có thành viên.'
                  : tab === 'invitations'
                    ? 'Chưa có lời mời đã gửi.'
                    : 'Chưa có yêu cầu tham gia.'}
              </p>
            )}
            {data.items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tint text-xs font-bold text-accent">
                    {item.name
                      .trim()
                      .split(/\s+/)
                      .slice(-2)
                      .map((part) => part[0])
                      .join('')
                      .toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-ink">
                      {item.name}
                      {item.userId === userId && (
                        <span className="ml-2 text-xs text-accent">Bạn</span>
                      )}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {tab === 'members'
                        ? 'Tham gia'
                        : tab === 'invitations'
                          ? `Mời bởi ${item.actorName ?? item.actorId} ·`
                          : 'Gửi lúc'}{' '}
                      {date(item.createdAt)}
                    </p>
                    {item.reason && (
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted">
                        {item.reason}
                      </p>
                    )}
                    {item.expiresAt && (
                      <p className="mt-1 text-xs text-muted">
                        Hết hạn: {date(item.expiresAt)}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-3">
                  {tab === 'members' ? (
                    <>
                      {owner && item.role !== 'Owner' ? (
                        <label className="text-xs text-muted">
                          Vai trò
                          <select
                            aria-label={`Vai trò của ${item.name}`}
                            disabled={pending}
                            value={item.role}
                            onChange={(event) => {
                              const role = event.target.value as
                                | 'Member'
                                | 'Manager';
                              if (
                                window.confirm(
                                  role === 'Manager'
                                    ? 'Chỉ định Manager mới sẽ đưa Manager hiện tại về Member. Tiếp tục?'
                                    : 'Đổi thành viên này về vai trò Member?',
                                )
                              )
                                void action(
                                  () =>
                                    setProjectMemberRole(
                                      userId,
                                      project.id,
                                      item.userId,
                                      role,
                                    ),
                                  'Đã cập nhật vai trò.',
                                );
                            }}
                            className="ml-2 rounded-lg border border-line bg-field p-2 text-sm text-ink"
                          >
                            <option value="Manager">Quản lý</option>
                            <option value="Member">Thành viên</option>
                          </select>
                        </label>
                      ) : (
                        <span className="rounded-full bg-tint px-3 py-1 text-xs text-accent">
                          {roles[item.role]}
                        </span>
                      )}
                      {owner && item.role !== 'Owner' && (
                        <button
                          disabled={pending}
                          className="text-xs font-semibold text-red-500 disabled:opacity-50"
                          onClick={() => {
                            if (window.confirm(`Xóa ${item.name} khỏi dự án?`))
                              void action(
                                () =>
                                  removeProjectMember(
                                    userId,
                                    project.id,
                                    item.userId,
                                  ),
                                'Đã xóa thành viên.',
                              );
                          }}
                        >
                          Xóa khỏi dự án
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="rounded-full bg-tint px-3 py-1 text-xs text-ink">
                        {tab === 'requests' && item.status === 'PENDING'
                          ? 'Chờ duyệt'
                          : (statuses[item.status] ?? item.status)}
                      </span>
                      {editable &&
                        item.status === 'PENDING' &&
                        (tab === 'invitations' ? (
                          item.actorId === userId && (
                            <button
                              disabled={pending}
                              className="text-xs font-semibold text-red-500 disabled:opacity-50"
                              onClick={() =>
                                void action(
                                  () =>
                                    cancelProjectInvitation(
                                      userId,
                                      project.id,
                                      item.id,
                                    ),
                                  'Đã thu hồi lời mời.',
                                )
                              }
                            >
                              Thu hồi
                            </button>
                          )
                        ) : (
                          <>
                            <button
                              disabled={pending}
                              className="rounded-lg border border-line px-3 py-2 text-xs disabled:opacity-50"
                              onClick={() =>
                                void action(
                                  () =>
                                    decideProjectRequest(
                                      userId,
                                      project.id,
                                      item.id,
                                      false,
                                    ),
                                  'Đã từ chối yêu cầu.',
                                )
                              }
                            >
                              Từ chối
                            </button>
                            <button
                              disabled={pending}
                              className="rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-on-accent disabled:opacity-50"
                              onClick={() =>
                                void action(
                                  () =>
                                    decideProjectRequest(
                                      userId,
                                      project.id,
                                      item.id,
                                      true,
                                    ),
                                  'Đã thêm thành viên vào dự án.',
                                )
                              }
                            >
                              Chấp nhận
                            </button>
                          </>
                        ))}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
            <span>
              {data.total} kết quả · Trang {page + 1}/
              {Math.max(1, Math.ceil(data.total / size))}
            </span>
            <div className="flex items-center gap-3">
              <select
                aria-label="Số kết quả mỗi trang"
                value={size}
                onChange={(event) => {
                  setSize(Number(event.target.value));
                  setPage(0);
                }}
                className="rounded-lg border border-line bg-surface p-2 text-ink"
              >
                {[10, 20, 50].map((value) => (
                  <option key={value} value={value}>
                    {value} / trang
                  </option>
                ))}
              </select>
              <button
                disabled={page === 0 || pending}
                onClick={() => setPage((value) => value - 1)}
                className="disabled:opacity-40"
              >
                Trước
              </button>
              <button
                disabled={(page + 1) * size >= data.total || pending}
                onClick={() => setPage((value) => value + 1)}
                className="disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        </>
      )}
      {editable && (
        <>
          <InviteMemberModal
            open={inviteOpen}
            onClose={() => setInviteOpen(false)}
            onInvite={async (email) => {
              await inviteProjectMember(userId, project.id, email);
              setFeedback(
                'Đã tạo lời mời. Email đang được xử lý trong hàng đợi.',
              );
              await reload();
            }}
          />
          <ShareProjectModal
            key={shareOpen ? 'open' : 'closed'}
            open={shareOpen}
            userId={userId}
            projectId={project.id}
            projectName={project.name}
            onClose={() => setShareOpen(false)}
          />
        </>
      )}
    </section>
  );
}
