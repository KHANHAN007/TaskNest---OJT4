import { ProjectAvatarEditor } from '../components/ProjectAvatarEditor';
import { ProjectResources } from '../../collaboration';
import { useState } from 'react';
import { useSession } from '../../auth';
import { useWorkspace } from '../../workspace';
import { ProjectMembersView } from '../components/members/ProjectMembersView';
import {
  CreateTaskModal,
  TaskBoard,
  type Task,
  type TaskStatus,
} from '../../tasks';
import type { MyProjectItem } from '../model/project.types';
import {
  canArchiveOrReopenProject,
  canEditProject,
  getProjectReadOnlyReason,
  hasRunningTimerInProject,
  isProjectReadOnly,
  validateProjectArchiveAction,
} from '../model/project.validation';
import {
  archiveStoredProject,
  loadProjects,
  reopenStoredProject,
} from '../model/project.store';
import { ProjectOverviewView } from '../components/overview/ProjectOverviewView';
import { useProjects } from '../hooks/useProjects';
import { EditProjectModal } from '../components/modals/EditProjectModal';
import { ProjectAvatar } from '../components/ProjectAvatar';

interface Props {
  project: MyProjectItem;
  tasks: Task[];
}
export function ProjectDetailPage({ project, tasks }: Props) {
  const [tab, setTab] = useState<'overview' | 'tasks' | 'members' | 'resources' | 'settings'>(
    () => {
      const requested=new URLSearchParams(window.location.search).get('tab');
      return requested==='tasks'||requested==='members'||requested==='resources'||requested==='settings'?requested:'overview';
    },
  );
  const [filter, setFilter] = useState<TaskStatus | undefined>();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const session = useSession();
  const workspace = useWorkspace();
  const projects = useProjects();
  const editable = canEditProject(project);
  const canArchiveOrReopen = canArchiveOrReopenProject(project);
  const hasRunningTimer = hasRunningTimerInProject(
    project.id,
    workspace.data?.timeEntries,
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3200);
  };
  const archived = isProjectReadOnly(project);
  const readOnlyReason = getProjectReadOnlyReason(project);
  const openTasks = (status?: TaskStatus) => {
    setFilter(status);
    setTab('tasks');
  };

  const handleArchiveToggle = async () => {
    if (session.status !== 'authenticated') {
      showToast('Vui lòng đăng nhập lại.');
      return;
    }
    const validationError = validateProjectArchiveAction(
      project,
      workspace.data?.timeEntries,
    );
    if (validationError) {
      showToast(validationError);
      return;
    }
    setIsArchiving(true);
    try {
      if (project.status === 'ACTIVE') {
        const result = await archiveStoredProject(
          session.user.id,
          project.id,
          project.version!,
        );
        showToast(`Đã lưu trữ dự án "${result.name}".`);
      } else {
        const result = await reopenStoredProject(
          session.user.id,
          project.id,
          project.version!,
        );
        showToast(`Đã khôi phục dự án "${result.name}".`);
      }
      await workspace.refresh();
    } catch (err) {
      await loadProjects(session.user.id);
      await workspace.refresh();
      showToast(
        err instanceof Error
          ? err.message
          : 'Không thể cập nhật trạng thái lưu trữ dự án.',
      );
    } finally {
      setIsArchiving(false);
    }
  };
  return (
    <div className="space-y-6">
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-ink shadow-xl animate-in slide-in-from-bottom-5"
        >
          <span className="size-2 rounded-full bg-accent" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
      <a
        href="/my-projects"
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent"
      >
        ← Dự án của tôi
      </a>
      <header className="flex flex-col justify-between gap-5 rounded-2xl border border-line bg-surface p-6 shadow-sm sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-start gap-4">
          <ProjectAvatar
            code={project.code}
            name={project.name} projectId={project.id}
            colorClass={project.iconBgClass}
            imageUrl={project.imageUrl}
            className="size-12"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Không gian dự án
            </p>
            <h1 className="mt-1 break-words text-2xl font-bold tracking-tight">
              {project.name}
            </h1>
            <p className="mt-2 max-w-2xl break-words text-sm leading-6 text-muted">
              {project.description}
            </p>
            <p className="mt-3 text-xs text-muted">
              {project.dateRange} · {project.role}
            </p>
          </div>
        </div>
        <span
          className={`self-start whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${archived ? 'bg-panel text-muted' : 'bg-success-soft text-success'}`}
        >
          {archived ? 'Đã lưu trữ' : 'Đang hoạt động'}
        </span>
      </header>
      {archived && (
        <div
          role="status"
          className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-panel p-4 text-sm text-muted sm:flex-row sm:items-center"
        >
          <p>{readOnlyReason}</p>
          {canArchiveOrReopen && (
            <button
              type="button"
              disabled={isArchiving}
              onClick={() => void handleArchiveToggle()}
              className="shrink-0 rounded-xl border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-field disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isArchiving ? 'Đang xử lý...' : 'Khôi phục dự án'}
            </button>
          )}
        </div>
      )}
      <nav
        aria-label="Nội dung dự án"
        className="flex gap-6 overflow-x-auto border-b border-line"
      >
        {(
          [
            { key: 'overview', label: 'Tổng quan' },
            { key: 'tasks', label: `Nhiệm vụ (${tasks.length})` },
            { key: 'members', label: 'Thành viên' },
            { key: 'resources', label: 'Tài liệu & Liên kết' },
            { key: 'settings', label: 'Cài đặt' },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            aria-current={tab === item.key ? 'page' : undefined}
            onClick={() => {
              setTab(item.key);
              setFilter(undefined);
            }}
            className={`whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-semibold ${tab === item.key ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-ink'}`}
          >
            {item.label}
          </button>
        ))}
      </nav>
      {tab === 'overview' ? (
        <ProjectOverviewView projectId={project.id} tasks={tasks} onNavigateToTasks={openTasks} />
      ) : tab === 'tasks' ? (
        <TaskBoard
          key={filter ?? 'ALL'}
          tasks={tasks}
          role={project.role}
          archived={archived}
          initialStatus={filter}
          onOpenCreateModal={archived ? undefined : () => setModalOpen(true)}
        />
      ) : tab === 'resources' ? (
        <ProjectResources project={project.id} role={project.role} archived={archived} />
      ) : tab === 'members' ? (
        <ProjectMembersView project={project} />
      ) : (
        <section className="rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold">Thông tin dự án</h2>
              {editable && <ProjectAvatarEditor project={project.id} version={project.version??0} />}
              <p className="mt-1 text-sm text-muted">
                Thông tin và kế hoạch thực hiện của nhóm.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {archived && (
                <span className="rounded-xl border border-line bg-panel px-3 py-1.5 text-xs font-medium text-muted">
                  Chế độ chỉ xem
                </span>
              )}
              {editable && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-on-accent hover:bg-accent-hover"
                >
                  Chỉnh sửa
                </button>
              )}
              {canArchiveOrReopen && (
                <button
                  type="button"
                  disabled={isArchiving || (!archived && hasRunningTimer)}
                  onClick={() => void handleArchiveToggle()}
                  title={
                    !archived && hasRunningTimer
                      ? 'Không thể lưu trữ dự án khi vẫn còn phiên ghi giờ đang chạy (PRJ-07)'
                      : undefined
                  }
                  className="rounded-xl border border-line bg-field px-4 py-2 text-sm font-semibold text-ink transition hover:bg-panel disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isArchiving
                    ? 'Đang xử lý...'
                    : archived
                      ? 'Khôi phục dự án'
                      : 'Lưu trữ dự án'}
                </button>
              )}
            </div>
          </div>
          <dl className="mt-6 grid gap-6 sm:grid-cols-2">
            {[
              { label: 'Tên dự án', value: project.name },
              { label: 'Vai trò của bạn', value: project.role },
              { label: 'Thời gian', value: project.dateRange },
              {
                label: 'Trạng thái',
                value: archived ? 'Đã lưu trữ' : 'Đang hoạt động',
              },
            ].map((item) => (
              <div key={item.label}>
                <dt className="text-xs text-muted">{item.label}</dt>
                <dd className="mt-2 break-words text-sm font-medium">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 whitespace-pre-wrap break-words border-t border-line pt-5 text-sm leading-6 text-muted">
            {project.description}
          </p>
        </section>
      )}
      <EditProjectModal
        open={editing && editable}
        project={project}
        onClose={() => setEditing(false)}
        existingActiveProjectNames={projects
          .filter(
            (item) =>
              item.id !== project.id &&
              item.status === 'ACTIVE' &&
              item.role === 'Owner',
          )
          .map((item) => item.name)}
        onSubmit={(updated) => {
          showToast(`Đã cập nhật thông tin dự án "${updated.name}".`);
          setEditing(false);
        }}
      />
      <CreateTaskModal
        open={modalOpen && !archived}
        projectId={project.id}
        role={project.role}
        onClose={() => setModalOpen(false)}
        onCreated={() => showToast('Đã tạo nhiệm vụ thành công.')}
      />
    </div>
  );
}
