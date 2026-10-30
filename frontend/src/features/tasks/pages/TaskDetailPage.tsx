import { startTask } from '../api/task.api';
import { startTimer } from '../../time-tracking';
import { useRef, useState } from 'react';
import { useProjects } from '../../projects';
import { useWorkspace } from '../../workspace';
import type { Task } from '../model/task.types';
import {
  TaskStatusBadge,
  TaskPriorityBadge,
} from '../components/TaskStatusBadge';
export function TaskDetailPage({ task }: { task: Task }) {
  const workspace = useWorkspace();
  const project = useProjects().find(
    (project) => project.id === task.projectId,
  );
  const active = project?.status === 'ACTIVE';
  const archived = project?.status === 'ARCHIVED';
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const action = async (kind: 'start' | 'timer') => {
    if (!workspace.userId || busy.current) return;
    if (!active) {
      setError(
        'Dự án đã lưu trữ chỉ được xem lại; không thể bắt đầu thực hiện hoặc ghi giờ.',
      );
      return;
    }
    busy.current = true;
    setSaving(true);
    setError(undefined);
    try {
      if (kind === 'start')
        await startTask(
          workspace.userId,
          task.projectId,
          task.id,
          task.version,
        );
      else await startTimer(workspace.userId, task.projectId, task.id);
      await workspace.refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Không thể lưu thao tác.',
      );
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };
  return (
    <main className="space-y-5">
      <a href={`/projects/${task.projectId}`} className="text-sm text-accent">
        ← Về dự án
      </a>
      <header>
        <p className="text-xs text-muted">{task.code}</p>
        <h1 className="mt-2 text-3xl font-bold">{task.title}</h1>
      </header>
      {archived && (
        <p
          role="status"
          className="rounded-xl border border-line bg-panel p-3.5 text-sm text-muted"
        >
          Dự án đã được lưu trữ. Nhiệm vụ đang ở chế độ chỉ xem; không thể bắt
          đầu thực hiện hoặc ghi giờ.
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-danger p-3 text-sm text-danger"
        >
          {error}
        </p>
      )}
      <section className="space-y-5 rounded-2xl border border-line bg-surface p-6">
        <div className="flex gap-3">
          <TaskStatusBadge status={task.status} />
          <TaskPriorityBadge priority={task.priority} />
          {task.isBlocked && (
            <span className="text-sm text-danger">
              Đang bị chặn: {task.blockedReason}
            </span>
          )}
        </div>
        <p className="whitespace-pre-wrap text-sm text-muted">
          {task.description || 'Chưa có mô tả.'}
        </p>
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted">Người phụ trách</dt>
            <dd>{task.assignee.name}</dd>
          </div>
          <div>
            <dt className="text-muted">Lịch thực hiện</dt>
            <dd>
              {task.startDate} → {task.deadline}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Ước tính</dt>
            <dd>{task.estimatedHours} giờ</dd>
          </div>
          <div>
            <dt className="text-muted">Giờ làm được phép xem</dt>
            <dd>
              {task.spentHours === undefined
                ? 'Không có quyền xem'
                : `${task.spentHours.toFixed(2)} giờ`}
            </dd>
          </div>
        </dl>
        {active && task.assignee.isCurrentUser && task.status === 'TODO' && (
          <button
            disabled={saving}
            onClick={() => {
              void action('start');
            }}
            className="rounded-xl bg-accent px-4 py-2 text-on-accent disabled:opacity-50"
          >
            Bắt đầu thực hiện
          </button>
        )}
        {active &&
          task.assignee.isCurrentUser &&
          task.status === 'IN_PROGRESS' && (
            <button
              disabled={saving}
              onClick={() => {
                void action('timer');
              }}
              className="rounded-xl bg-accent px-4 py-2 text-on-accent disabled:opacity-50"
            >
              Bắt đầu ghi giờ
            </button>
          )}
      </section>
    </main>
  );
}
