import { useState } from 'react';
import { AppLayout } from '../../../app/layouts/AppLayout';
import { CreateTaskModal } from '../components/modals/CreateTaskModal';
import { TaskTable } from '../components/TaskTable';
import { INITIAL_PROJECT_TASKS } from '../mocks/tasks.mock';
import type { Task } from '../model/task.types';

export function ProjectTasksPage() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_PROJECT_TASKS);
  // Default modal to open so user immediately sees the exact modal from the screenshot!
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'tasks' | 'overview' | 'members' | 'settings'>('tasks');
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
    <AppLayout title="Dự án / Website TaskNest">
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
        {/* Project Header Banner */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-line pb-6">
          <div className="flex items-center gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 font-bold text-blue-400 text-sm border border-blue-500/30">
              W
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                Dự án
              </span>
              <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Website TaskNest
              </h1>
            </div>
          </div>

          {/* Members stack & add member button */}
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-tint text-xs font-bold text-accent ring-2 ring-surface">
                AL
              </span>
              <span className="flex size-8 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-400 ring-2 ring-surface">
                KA
              </span>
              <span className="flex size-8 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-400 ring-2 ring-surface">
                VA
              </span>
              <span className="flex size-8 items-center justify-center rounded-full bg-panel text-[10px] font-semibold text-muted ring-2 ring-surface">
                +9
              </span>
            </div>

            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-field hover:text-ink"
            >
              <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Thành viên
            </button>
          </div>
        </div>

        {/* Project Navigation Tabs */}
        <div className="border-b border-line">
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
                  activeTab === 'tasks' ? 'bg-accent/20 text-accent' : 'bg-field text-muted'
                }`}
              >
                {tasks.length + 22}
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

        {/* Tasks Section Subheader */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-ink">Nhiệm vụ</h2>
              <p className="text-xs text-muted">
                {tasks.length + 22} nhiệm vụ trong dự án
              </p>
            </div>
          </div>

          {/* Task Table */}
          <TaskTable
            tasks={tasks}
            onOpenCreateModal={() => setIsModalOpen(true)}
          />
        </div>
      </div>

      {/* The Create Task Modal */}
      <CreateTaskModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={handleCreatedTask}
      />
    </AppLayout>
  );
}
