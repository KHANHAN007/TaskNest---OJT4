import { useState } from 'react';
import {
  CreateTaskModal,
  TaskBoard,
  updateTaskStatus,
  type Task,
  type TaskStatus,
} from '../../tasks';
import type { MyProjectItem } from '../model/project.types';
import { ProjectOverviewView } from '../components/overview/ProjectOverviewView';
import { ProjectMembersView } from '../components/members/ProjectMembersView';
import { useProjects, setProjects } from '../hooks/useProjects';
import { EditProjectModal } from '../components/modals/EditProjectModal';
import { ProjectAvatar } from '../components/ProjectAvatar';

interface Props {
  project: MyProjectItem;
  tasks: Task[];
  onCreateTask: (task: Task) => void;
}

export function ProjectDetailPage({ project, tasks, onCreateTask }: Props) {
  // State for active tab, default to 'tasks' if coming directly from tasks screenshot, or 'overview'
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'members' | 'settings'>('tasks');
  const [filter, setFilter] = useState<TaskStatus | undefined>();
  const [modalOpen, setModalOpen] = useState(false);
  const [createStatus, setCreateStatus] = useState<TaskStatus | undefined>();
  const [editing, setEditing] = useState(false);
  const projects = useProjects();
  const archived = project.status === 'ARCHIVED';

  const openTasks = (status?: TaskStatus) => {
    setFilter(status);
    setActiveTab('tasks');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Project Header Banner (Matching Figma screenshot) */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-line/60 pb-5 dark:border-[#22293d]">
        <div className="flex items-center gap-3.5">
          <ProjectAvatar
            code={project.code}
            name={project.name}
            colorClass={project.iconBgClass}
            imageUrl={project.imageUrl}
            className="size-11 rounded-xl font-bold text-sm select-none"
          />
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
              DỰ ÁN
            </span>
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {project.name}
            </h1>
          </div>
        </div>

        {/* Right side: Member avatars stack & Thành viên action button */}
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            <span
              title="An Linh"
              className="flex size-8 items-center justify-center rounded-full bg-violet-600/30 text-xs font-bold text-violet-300 ring-2 ring-canvas dark:ring-[#0b0f19] select-none"
            >
              AL
            </span>
            <span
              title="Khánh Linh"
              className="flex size-8 items-center justify-center rounded-full bg-emerald-600/30 text-xs font-bold text-emerald-300 ring-2 ring-canvas dark:ring-[#0b0f19] select-none"
            >
              KL
            </span>
            <span
              title="Quang Huy"
              className="flex size-8 items-center justify-center rounded-full bg-sky-600/30 text-xs font-bold text-sky-300 ring-2 ring-canvas dark:ring-[#0b0f19] select-none"
            >
              QH
            </span>
            <span className="flex size-8 items-center justify-center rounded-full bg-panel text-[10px] font-semibold text-muted ring-2 ring-canvas dark:bg-[#1a2133] dark:ring-[#0b0f19] select-none">
              +9
            </span>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('members')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface/90 px-3.5 py-1.5 text-xs font-semibold text-muted transition hover:bg-field hover:text-ink focus-visible:outline-2 focus-visible:outline-accent dark:bg-[#151a27] dark:border-[#22293d]"
          >
            <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
              />
            </svg>
            <span>Thành viên</span>
          </button>
        </div>
      </header>

      {/* Archived Notice Banner */}
      {archived && (
        <p
          role="status"
          className="rounded-xl border border-line bg-panel p-4 text-sm text-muted"
        >
          Dự án đã được lưu trữ. Bạn có thể xem dữ liệu; khôi phục dự án để tạo nhiệm vụ mới.
        </p>
      )}

      {/* Project Navigation Tabs */}
      <nav
        aria-label="Nội dung dự án"
        className="flex space-x-6 sm:space-x-8 border-b border-line/60 dark:border-[#22293d]"
      >
        <button
          type="button"
          onClick={() => {
            setActiveTab('overview');
            setFilter(undefined);
          }}
          className={`border-b-2 py-3 text-xs font-semibold transition ${
            activeTab === 'overview'
              ? 'border-accent text-ink'
              : 'border-transparent text-muted hover:border-line hover:text-ink'
          }`}
        >
          Tổng quan
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('tasks');
            setFilter(undefined);
          }}
          className={`flex items-center gap-2 border-b-2 py-3 text-xs font-semibold transition ${
            activeTab === 'tasks'
              ? 'border-accent text-ink'
              : 'border-transparent text-muted hover:border-line hover:text-ink'
          }`}
        >
          <span>Nhiệm vụ</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              activeTab === 'tasks' ? 'bg-accent/20 text-accent' : 'bg-field text-muted dark:bg-[#1a2133]'
            }`}
          >
            {tasks.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('members');
            setFilter(undefined);
          }}
          className={`border-b-2 py-3 text-xs font-semibold transition ${
            activeTab === 'members'
              ? 'border-accent text-ink'
              : 'border-transparent text-muted hover:border-line hover:text-ink'
          }`}
        >
          Thành viên
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('settings');
            setFilter(undefined);
          }}
          className={`border-b-2 py-3 text-xs font-semibold transition ${
            activeTab === 'settings'
              ? 'border-accent text-ink'
              : 'border-transparent text-muted hover:border-line hover:text-ink'
          }`}
        >
          Cài đặt
        </button>
      </nav>

      {/* Tab 1: Tổng quan dự án (Overview View) */}
      {activeTab === 'overview' && (
        <ProjectOverviewView
          tasks={tasks}
          onNavigateToTasks={openTasks}
        />
      )}

      {/* Tab 2: Nhiệm vụ (TaskBoard with Kanban + Table toggle) */}
      {activeTab === 'tasks' && (
        <TaskBoard
          tasks={tasks}
          initialStatus={filter}
          onOpenCreateModal={
            archived
              ? undefined
              : (status) => {
                  setCreateStatus(status);
                  setModalOpen(true);
                }
          }
          onUpdateTaskStatus={updateTaskStatus}
        />
      )}

      {/* Tab 3: Thành viên & Lời mời */}
      {activeTab === 'members' && (
        <ProjectMembersView
          projectName={project.name}
          projectCode={project.code}
          currentUserRole={project.role as 'Owner' | 'Manager' | 'Member'}
        />
      )}

      {/* Tab 4: Cài đặt / Thông tin dự án */}
      {activeTab === 'settings' && (
        <section className="rounded-2xl border border-line bg-surface/90 p-6 shadow-xs dark:bg-[#151a27] dark:border-[#22293d]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-ink">Thông tin dự án</h2>
              <p className="mt-1 text-xs text-muted">
                Cấu hình thông tin và kế hoạch thực hiện của dự án.
              </p>
            </div>
            {!archived && project.role !== 'Member' && (
              <button
                onClick={() => setEditing(true)}
                className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover"
              >
                Chỉnh sửa thông tin
              </button>
            )}
          </div>

          <dl className="mt-6 grid gap-6 sm:grid-cols-2">
            {[
              { label: 'Tên dự án', value: project.name },
              { label: 'Vai trò của bạn', value: project.role },
              { label: 'Thời gian thực hiện', value: project.dateRange },
              {
                label: 'Trạng thái',
                value: archived ? 'Đã lưu trữ' : 'Đang hoạt động',
              },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-line/40 bg-field/50 p-4 dark:border-[#22293d] dark:bg-[#101522]">
                <dt className="text-xs text-muted">{item.label}</dt>
                <dd className="mt-1.5 break-words text-sm font-semibold text-ink">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 border-t border-line/60 pt-4 dark:border-[#22293d]">
            <dt className="text-xs text-muted">Mô tả dự án</dt>
            <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink">
              {project.description}
            </p>
          </div>
        </section>
      )}

      {/* Edit Project Modal */}
      <EditProjectModal
        open={editing && !archived}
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
          const formatDate = (date: string) =>
            new Date(`${date}T00:00:00`).toLocaleDateString('vi-VN');
          setProjects((previous) =>
            previous.map((item) =>
              item.id === project.id
                ? {
                    ...item,
                    ...updated,
                    dateRange: `${formatDate(updated.startDate)} – ${formatDate(updated.endDate)}`,
                    updatedAt: 'Vừa cập nhật xong',
                    updatedAtMs: Date.now(),
                  }
                : item,
            ),
          );
          setEditing(false);
        }}
      />

      {/* Create Task Modal */}
      <CreateTaskModal
        open={modalOpen && !archived}
        projectId={project.id}
        role={project.role}
        initialStatus={createStatus}
        onClose={() => setModalOpen(false)}
        onCreated={onCreateTask}
      />
    </div>
  );
}
