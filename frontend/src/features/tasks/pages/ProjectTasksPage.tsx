import { useState } from 'react';
import { AppLayout } from '../../../app/layouts/AppLayout';
import { usePathname } from '../../../app/router/usePathname';
import { ProjectOverviewView } from '../../projects';
import { CreateTaskModal } from '../components/modals/CreateTaskModal';
import { TaskTable } from '../components/TaskTable';
import { INITIAL_PROJECT_TASKS } from '../mocks/tasks.mock';
import type { Task } from '../model/task.types';

const PROJECT_CONFIGS: Record<string, { name: string; code: string; dateRange: string }> = {
  'website-tasknest': {
    name: 'Website TaskNest',
    code: 'WT',
    dateRange: '03 thg 6 – 30 thg 8, 2025',
  },
  'brand-refresh': {
    name: 'Brand refresh',
    code: 'BR',
    dateRange: '15 thg 5 – 26 thg 7, 2025',
  },
  'growth-q3': {
    name: 'Growth Q3',
    code: 'G3',
    dateRange: '01 thg 7 – 30 thg 9, 2025',
  },
  'nghien-cuu-2024': {
    name: 'Nghiên cứu 2024',
    code: 'NC',
    dateRange: '12 thg 2 – 20 thg 12, 2024',
  },
};

export function ProjectTasksPage() {
  const pathname = usePathname();
  const slug = pathname.replace(/^\/projects\/?/, '').split('/')[0] || 'website-tasknest';
  const currentProject =
    PROJECT_CONFIGS[slug] || {
      name: slug
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' '),
      code: slug.slice(0, 2).toUpperCase(),
      dateRange: '03 thg 6 – 30 thg 8, 2025',
    };

  const [tasks, setTasks] = useState<Task[]>(INITIAL_PROJECT_TASKS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'members' | 'settings'>('overview');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((cur) => (cur === message ? null : cur));
    }, 3200);
  };

  const handleCreatedTask = (newTask: Task) => {
    setTasks((prev) => [newTask, ...prev]);
    showToast(`Đã tạo nhiệm vụ "${newTask.title}" (${newTask.code}) thành công.`);
  };

  return (
    <AppLayout title={`Dự án > ${currentProject.name}`}>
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

      <div className="space-y-6">
        {/* Project Header Banner (Matching Figma screenshot) */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-line/60 pb-6 dark:border-[#22293d]">
          <div className="flex items-center gap-3.5">
            {/* Project Code Avatar */}
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#1e2538] font-bold text-[#818cf8] text-sm border border-[#2e3854] shadow-xs select-none">
              {currentProject.code}
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                DỰ ÁN
              </span>
              <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {currentProject.name}
              </h1>
            </div>
          </div>

          {/* Members stack & Thành viên action button */}
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <span
                title="An Linh"
                className="flex size-8 items-center justify-center rounded-full bg-violet-600/30 text-xs font-bold text-violet-300 ring-2 ring-canvas dark:ring-[#0b0f19]"
              >
                AL
              </span>
              <span
                title="Khánh Linh"
                className="flex size-8 items-center justify-center rounded-full bg-emerald-600/30 text-xs font-bold text-emerald-300 ring-2 ring-canvas dark:ring-[#0b0f19]"
              >
                KL
              </span>
              <span
                title="Quang Huy"
                className="flex size-8 items-center justify-center rounded-full bg-sky-600/30 text-xs font-bold text-sky-300 ring-2 ring-canvas dark:ring-[#0b0f19]"
              >
                QH
              </span>
              <span className="flex size-8 items-center justify-center rounded-full bg-panel text-[10px] font-semibold text-muted ring-2 ring-canvas dark:bg-[#1a2133] dark:ring-[#0b0f19]">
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
        </div>

        {/* Project Navigation Tabs */}
        <div className="border-b border-line/60 dark:border-[#22293d]">
          <nav className="-mb-px flex space-x-6 sm:space-x-8">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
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
              onClick={() => setActiveTab('tasks')}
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
                28
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('members')}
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
              onClick={() => setActiveTab('settings')}
              className={`border-b-2 py-3 text-xs font-semibold transition ${
                activeTab === 'settings'
                  ? 'border-accent text-ink'
                  : 'border-transparent text-muted hover:border-line hover:text-ink'
              }`}
            >
              Cài đặt
            </button>
          </nav>
        </div>

        {/* Tab 1: Tổng quan dự án (Project Overview View) */}
        {activeTab === 'overview' && (
          <ProjectOverviewView
            projectName={currentProject.name}
            dateRange={currentProject.dateRange}
            onNavigateToTasks={() => setActiveTab('tasks')}
          />
        )}

        {/* Tab 2: Nhiệm vụ */}
        {activeTab === 'tasks' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-ink">Nhiệm vụ</h2>
                <p className="text-xs text-muted">
                  28 nhiệm vụ trong dự án
                </p>
              </div>
            </div>

            {/* Task Table */}
            <TaskTable
              tasks={tasks}
              onOpenCreateModal={() => setIsModalOpen(true)}
            />
          </div>
        )}

        {/* Tab 3: Thành viên */}
        {activeTab === 'members' && (
          <div className="rounded-2xl border border-line bg-surface/90 p-8 text-center dark:bg-[#151a27] dark:border-[#22293d] animate-in fade-in duration-150">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
              <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-bold text-ink">Danh sách thành viên (12 thành viên)</h3>
            <p className="mt-1 text-xs text-muted">
              Quản lý phân quyền Owner, Manager, Member và lời mời tham gia dự án (UI-08).
            </p>
          </div>
        )}

        {/* Tab 4: Cài đặt */}
        {activeTab === 'settings' && (
          <div className="rounded-2xl border border-line bg-surface/90 p-8 text-center dark:bg-[#151a27] dark:border-[#22293d] animate-in fade-in duration-150">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
              <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-bold text-ink">Cài đặt dự án Website TaskNest</h3>
            <p className="mt-1 text-xs text-muted">
              Cấu hình thông tin dự án, quyền lưu trữ hoặc chuyển giao quyền Owner.
            </p>
          </div>
        )}
      </div>

      {/* The Create Task Modal (opened from TaskTable button) */}
      <CreateTaskModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={handleCreatedTask}
      />
    </AppLayout>
  );
}
