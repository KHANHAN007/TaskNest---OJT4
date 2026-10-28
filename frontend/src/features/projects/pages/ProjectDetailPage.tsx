import { useState } from 'react';
import {
  CreateTaskModal,
  TaskTable,
  type Task,
  type TaskStatus,
} from '../../tasks';
import type { MyProjectItem } from '../model/project.types';
import { canEditProject } from '../model/project.validation';
import { ProjectOverviewView } from '../components/overview/ProjectOverviewView';
import {
  useProjects,
  updateProjectDetails,
} from '../hooks/useProjects';
import { EditProjectModal } from '../components/modals/EditProjectModal';
import { ProjectAvatar } from '../components/ProjectAvatar';

interface Props {
  project: MyProjectItem;
  tasks: Task[];
  onCreateTask: (task: Task) => void;
}
export function ProjectDetailPage({ project, tasks, onCreateTask }: Props) {
  const [tab, setTab] = useState<'overview' | 'tasks' | 'members' | 'settings'>(
    'overview',
  );
  const [filter, setFilter] = useState<TaskStatus | undefined>();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const projects = useProjects();
  const editable = canEditProject(project);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3200);
  };
  const members = [
    ...new Map(tasks.map((task) => [task.assignee.id, task.assignee])).values(),
  ];
  const archived = project.status === 'ARCHIVED';
  const openTasks = (status?: TaskStatus) => {
    setFilter(status);
    setTab('tasks');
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
            name={project.name}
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
        <p
          role="status"
          className="rounded-xl border border-line bg-panel p-4 text-sm text-muted"
        >
          Dự án đã được lưu trữ. Bạn có thể xem dữ liệu; khôi phục dự án để tạo
          nhiệm vụ mới.
        </p>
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
            { key: 'settings', label: 'Thông tin dự án' },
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
        <ProjectOverviewView tasks={tasks} onNavigateToTasks={openTasks} />
      ) : tab === 'tasks' ? (
        <TaskTable
          key={filter ?? 'ALL'}
          tasks={tasks}
          initialStatus={filter}
          onOpenCreateModal={archived ? undefined : () => setModalOpen(true)}
        />
      ) : tab === 'members' ? (
        <section className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-semibold">Người phụ trách nhiệm vụ</h2>
          <p className="mt-1 text-sm text-muted">
            Danh sách trong bản xem trước được tổng hợp từ các nhiệm vụ đã phân
            công.
          </p>
          <div className="mt-5 divide-y divide-line">
            {members.length ? (
              members.map((member) => (
                <div key={member.id} className="flex items-center gap-3 py-4">
                  <span className="flex size-10 items-center justify-center rounded-full bg-tint text-xs font-bold text-accent">
                    {member.avatarText}
                  </span>
                  <span className="text-sm font-medium">{member.name}</span>
                  <span className="ml-auto text-xs text-muted">
                    {member.role}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-muted">
                Chưa có nhiệm vụ được phân công.
              </p>
            )}
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold">Thông tin dự án</h2>
              <p className="mt-1 text-sm text-muted">
                Thông tin và kế hoạch thực hiện của nhóm.
              </p>
            </div>
            {editable && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-on-accent hover:bg-accent-hover"
              >
                Chỉnh sửa
              </button>
            )}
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
          if (updateProjectDetails(updated)) {
            showToast(`Đã cập nhật thông tin dự án "${updated.name}".`);
          }
          setEditing(false);
        }}
      />
      <CreateTaskModal
        open={modalOpen && !archived}
        projectId={project.id}
        role={project.role}
        onClose={() => setModalOpen(false)}
        onCreated={onCreateTask}
      />
    </div>
  );
}
