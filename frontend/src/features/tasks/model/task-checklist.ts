import { useSyncExternalStore } from 'react';

export type TaskChecklistItem = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

const STORAGE_PREFIX = 'tasknest:task-checklist:';
const listeners = new Set<() => void>();
const cache = new Map<string, TaskChecklistItem[]>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeTaskChecklist(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getTaskChecklist(taskId: string): TaskChecklistItem[] {
  const key = String(taskId);
  const cached = cache.get(key);
  if (cached) return cached;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) {
      const empty: TaskChecklistItem[] = [];
      cache.set(key, empty);
      return empty;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      const empty: TaskChecklistItem[] = [];
      cache.set(key, empty);
      return empty;
    }
    const normalized = parsed
      .filter((item): item is TaskChecklistItem =>
        Boolean(item && typeof item === 'object' && typeof (item as TaskChecklistItem).title === 'string')
      )
      .map((item) => ({
        id: String(item.id || Math.random().toString(36).slice(2, 10)),
        title: item.title.trim(),
        completed: Boolean(item.completed),
        createdAt: item.createdAt || new Date().toISOString(),
      }))
      .filter((item) => item.title.length > 0);
    cache.set(key, normalized);
    return normalized;
  } catch {
    const empty: TaskChecklistItem[] = [];
    cache.set(key, empty);
    return empty;
  }
}

function saveTaskChecklist(taskId: string, items: TaskChecklistItem[]) {
  const key = String(taskId);
  cache.set(key, items);
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(items));
  } catch {
    // Keep in-memory state if localStorage is unavailable.
  }
  emit();
}

export function addTaskChecklistItem(taskId: string, title: string): TaskChecklistItem[] {
  const clean = title.trim();
  if (!clean) return getTaskChecklist(taskId);
  const current = getTaskChecklist(taskId);
  if (current.some((item) => item.title.toLocaleLowerCase('vi') === clean.toLocaleLowerCase('vi'))) {
    return current;
  }
  const next: TaskChecklistItem[] = [
    ...current,
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: clean.slice(0, 200),
      completed: false,
      createdAt: new Date().toISOString(),
    },
  ];
  saveTaskChecklist(taskId, next);
  return next;
}

export function toggleTaskChecklistItem(taskId: string, itemId: string): TaskChecklistItem[] {
  const next = getTaskChecklist(taskId).map((item) =>
    item.id === itemId ? { ...item, completed: !item.completed } : item
  );
  saveTaskChecklist(taskId, next);
  return next;
}

export function removeTaskChecklistItem(taskId: string, itemId: string): TaskChecklistItem[] {
  const next = getTaskChecklist(taskId).filter((item) => item.id !== itemId);
  saveTaskChecklist(taskId, next);
  return next;
}

export function suggestChecklistSteps(taskTitle: string, description?: string, aiHint?: string): string[] {
  const extracted: string[] = [];
  const rawSources = [description ?? '', aiHint ?? ''].join('\n');
  for (const line of rawSources.split(/\r?\n|[.;]/)) {
    const cleaned = line
      .replace(/^[\s\-*•\d.)]+/, '')
      .trim();
    if (cleaned.length >= 6 && cleaned.length <= 160 && !extracted.some((s) => s.toLocaleLowerCase('vi') === cleaned.toLocaleLowerCase('vi'))) {
      extracted.push(cleaned);
    }
    if (extracted.length >= 4) break;
  }
  if (extracted.length >= 2) return extracted;
  const shortTitle = taskTitle.trim() || 'nhiệm vụ';
  return [
    `Rà soát yêu cầu và tiêu chí nghiệm thu cho "${shortTitle}"`,
    'Thực hiện phần việc chính và ghi nhận giờ làm thực tế',
    'Tự kiểm thử kết quả và chuẩn bị tệp/liên kết bàn giao',
    'Gửi chờ duyệt kèm ghi chú kết quả chi tiết',
  ];
}

export function applySuggestedChecklist(taskId: string, taskTitle: string, description?: string, aiHint?: string): TaskChecklistItem[] {
  const steps = suggestChecklistSteps(taskTitle, description, aiHint);
  let items = getTaskChecklist(taskId);
  for (const step of steps) {
    items = addTaskChecklistItem(taskId, step);
  }
  return items;
}

export function summarizeChecklist(items: TaskChecklistItem[]) {
  const total = items.length;
  const completed = items.filter((item) => item.completed).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, percent };
}

export function useTaskChecklist(taskId: string) {
  return useSyncExternalStore(
    subscribeTaskChecklist,
    () => getTaskChecklist(taskId),
    () => []
  );
}
