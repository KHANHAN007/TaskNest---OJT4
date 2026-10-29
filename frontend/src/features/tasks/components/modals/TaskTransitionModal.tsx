import { useEffect, useRef, useState } from 'react';
import { Modal } from '../../../../shared/ui/Modal';
import { Button } from '../../../../shared/ui/Button';
import { useWorkspace } from '../../../workspace';
import {
  getLatestTaskSubmission,
  transitionTask,
  type TaskSubmission,
} from '../../api/task.api';
import { needsTransitionNote, statusLabels } from '../../model/task-board';
import type { Task, TaskStatus } from '../../model/task.types';

export function TaskTransitionModal({
  task,
  target,
  onClose,
}: {
  task: Task;
  target: TaskStatus;
  onClose: () => void;
}) {
  const workspace = useWorkspace();
  const [note, setNote] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const [submission, setSubmission] = useState<TaskSubmission>();
  const [readError, setReadError] = useState('');
  useEffect(() => {
    if (task.status !== 'REVIEW' || !workspace.userId) return;
    let active = true;
    void getLatestTaskSubmission(workspace.userId, task.projectId, task.id)
      .then((value) => {
        if (active) setSubmission(value);
      })
      .catch((error) => {
        if (active)
          setReadError(
            error instanceof Error ? error.message : 'Không thể tải kết quả.',
          );
      });
    return () => {
      active = false;
    };
  }, [task.id, task.projectId, task.status, workspace.userId]);
  const required = needsTransitionNote(task.status, target);
  const submit = async () => {
    if (!workspace.userId || busy.current) return;
    if (task.status === 'REVIEW' && !submission) {
      setError('Cần tải kết quả đang chờ duyệt trước khi xác nhận.');
      return;
    }
    if (task.version === undefined) {
      setError('Thiếu phiên bản nhiệm vụ. Vui lòng tải lại.');
      return;
    }
    busy.current = true;
    setSaving(true);
    setError('');
    try {
      await transitionTask(workspace.userId, task.projectId, task.id, {
        version: task.version,
        status: target,
        note: note.trim(),
        confirmed,
      });
      await workspace.refresh();
      onClose();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Không thể cập nhật trạng thái.',
      );
      // Refresh also reconciles version conflicts without pretending a write succeeded.
      await workspace.refresh();
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };
  return (
    <Modal
      open
      onClose={() => {
        if (!busy.current) onClose();
      }}
      title={statusLabels[target]}
      description={`${task.code} · ${task.title}`}
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <p className="text-sm text-muted">
          {statusLabels[task.status]} → {statusLabels[target]}
        </p>
        {task.status === 'REVIEW' && (
          <section
            className="rounded-xl border border-line bg-panel p-3 text-sm"
            aria-label="Kết quả đã nộp"
          >
            {readError ? (
              <p role="alert" className="text-danger">
                {readError}
              </p>
            ) : submission ? (
              <>
                <h3 className="font-semibold">
                  Kết quả lần nộp {submission.number}
                </h3>
                <p className="mt-2 whitespace-pre-wrap break-words text-muted">
                  {submission.resultNote}
                </p>
              </>
            ) : (
              <p role="status">Đang tải kết quả đã nộp...</p>
            )}
          </section>
        )}
        {required && (
          <label className="grid gap-2 text-sm font-medium">
            {target === 'REVIEW' ? 'Ghi chú kết quả' : 'Lý do'}
            <textarea
              required
              maxLength={4000}
              value={note}
              disabled={saving}
              onChange={(event) => setNote(event.target.value)}
              rows={4}
              className="rounded-xl border border-line bg-field p-3 text-ink"
            />
          </label>
        )}
        {(target === 'REVIEW' || target === 'CANCELLED') && (
          <p className="text-sm text-muted">
            Phiên ghi giờ đang chạy của nhiệm vụ sẽ được kết thúc khi lưu.
          </p>
        )}
        {target === 'DONE' && (
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              required
              checked={confirmed}
              disabled={saving}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            Tôi xác nhận kết quả đạt yêu cầu.
          </label>
        )}
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            size="sm"
            disabled={saving}
            onClick={onClose}
          >
            Đóng
          </Button>
          <Button
            type="submit"
            size="sm"
            loading={saving}
            disabled={
              saving ||
              (task.status === 'REVIEW' && !submission) ||
              (required && !note.trim()) ||
              (target === 'DONE' && !confirmed)
            }
          >
            {saving ? 'Đang lưu...' : 'Xác nhận'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
