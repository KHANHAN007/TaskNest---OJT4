import { useState, type FormEvent } from 'react';
import { Button } from '../../../shared/ui/Button';
import { Icon } from '../../../shared/ui/Icon';
import {
  addTaskChecklistItem,
  applySuggestedChecklist,
  removeTaskChecklistItem,
  summarizeChecklist,
  toggleTaskChecklistItem,
  useTaskChecklist,
} from '../model/task-checklist';

export function TaskChecklistPanel({
  taskId,
  taskTitle,
  description,
  aiHint,
  readOnly = false,
}: {
  taskId: string;
  taskTitle: string;
  description?: string;
  aiHint?: string;
  readOnly?: boolean;
}) {
  const items = useTaskChecklist(taskId);
  const [draft, setDraft] = useState('');
  const { total, completed, percent } = summarizeChecklist(items);

  function handleAdd(event: FormEvent) {
    event.preventDefault();
    if (readOnly || !draft.trim()) return;
    addTaskChecklistItem(taskId, draft);
    setDraft('');
  }

  return (
    <div className="mt-5 rounded-2xl border border-line bg-panel/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-lg bg-tint text-accent">
            <Icon name="check" size={15} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-ink">Checklist các bước thực hiện</h2>
            <p className="text-xs text-muted">
              {total > 0
                ? `Đã hoàn thành ${completed}/${total} bước (${percent}%)`
                : 'Chia nhỏ nhiệm vụ thành các bước để chủ động theo dõi tiến độ.'}
            </p>
          </div>
        </div>
        {!readOnly && (
          <Button
            type="button"
            kind="secondary"
            size="sm"
            onClick={() => applySuggestedChecklist(taskId, taskTitle, description, aiHint)}
          >
            ✦ Gợi ý bước từ mô tả / AI
          </Button>
        )}
      </div>

      {total > 0 && (
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-line/60" aria-label={`Tiến độ checklist ${percent}%`}>
          <div
            className="h-full rounded-full bg-success transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}

      {items.length > 0 && (
        <ul className="mt-3 divide-y divide-line/60 rounded-xl border border-line bg-surface px-3" aria-label="Danh sách bước thực hiện">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={item.completed}
                  disabled={readOnly}
                  onChange={() => toggleTaskChecklistItem(taskId, item.id)}
                  className="size-4 shrink-0 rounded border-line accent-accent"
                />
                <span className={`break-words ${item.completed ? 'text-muted line-through' : 'text-ink'}`}>
                  {item.title}
                </span>
              </label>
              {!readOnly && (
                <button
                  type="button"
                  aria-label={`Xóa bước ${item.title}`}
                  title="Xóa bước này"
                  onClick={() => removeTaskChecklistItem(taskId, item.id)}
                  className="rounded-lg p-1 text-muted transition hover:bg-danger/10 hover:text-danger"
                >
                  <Icon name="close" size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {!readOnly && (
        <form onSubmit={handleAdd} className="mt-3 flex gap-2">
          <input
            type="text"
            value={draft}
            maxLength={200}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Thêm bước con mới (ví dụ: Viết unit test cho API)..."
            aria-label="Thêm bước checklist"
            className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
          />
          <Button type="submit" size="sm" disabled={!draft.trim()}>
            Thêm bước
          </Button>
        </form>
      )}
    </div>
  );
}
