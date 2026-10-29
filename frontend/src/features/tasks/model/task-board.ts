import type { Task, TaskPriority, TaskStatus } from './task.types';

export const taskColumns = [
  { status: 'TODO', label: 'Chưa bắt đầu' },
  { status: 'IN_PROGRESS', label: 'Đang thực hiện' },
  { status: 'REVIEW', label: 'Chờ duyệt' },
  { status: 'DONE', label: 'Hoàn thành' },
] as const;
export const statusLabels: Record<TaskStatus, string> = {
  TODO: 'Chưa bắt đầu',
  IN_PROGRESS: 'Đang thực hiện',
  REVIEW: 'Chờ duyệt',
  DONE: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
  BLOCKED: 'Đang bị chặn',
};
export type BoardFilters = {
  search: string;
  assignee: string;
  status: TaskStatus | 'ALL';
  priority: TaskPriority | 'ALL';
  todayOnly: boolean;
};
export function filterBoardTasks(
  tasks: Task[],
  filters: BoardFilters,
  today: string,
) {
  const search = filters.search.trim().toLocaleLowerCase('vi');
  return tasks.filter(
    (task) =>
      (!search ||
        `${task.code} ${task.title}`
          .toLocaleLowerCase('vi')
          .includes(search)) &&
      (filters.assignee === 'ALL' || task.assignee.id === filters.assignee) &&
      (filters.status === 'ALL' ||
        (filters.status === 'BLOCKED'
          ? task.isBlocked
          : task.status === filters.status)) &&
      (filters.priority === 'ALL' || task.priority === filters.priority) &&
      (!filters.todayOnly || task.deadline === today),
  );
}
export function availableTransitions(
  task: Task,
  userId: string | undefined,
  role: string,
  archived: boolean,
): TaskStatus[] {
  if (archived || !userId) return [];
  const manager = role === 'Owner' || role === 'Manager';
  const assignee = task.assignee.id === userId;
  if (!manager && !assignee) return [];
  switch (task.status) {
    case 'TODO':
      return manager ? ['IN_PROGRESS', 'CANCELLED'] : ['IN_PROGRESS'];
    case 'IN_PROGRESS':
      return manager ? ['REVIEW', 'CANCELLED'] : ['REVIEW'];
    case 'REVIEW':
      return manager ? ['DONE', 'IN_PROGRESS', 'CANCELLED'] : [];
    case 'DONE':
      return manager ? ['IN_PROGRESS'] : [];
    default:
      return [];
  }
}
export function needsTransitionNote(from: TaskStatus, to: TaskStatus) {
  return (
    to === 'REVIEW' ||
    to === 'CANCELLED' ||
    (to === 'IN_PROGRESS' && from !== 'TODO')
  );
}
