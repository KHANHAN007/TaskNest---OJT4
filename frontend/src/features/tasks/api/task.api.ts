import { workAction } from '../../workspace';
import type { CreateTaskInput } from '../model/task.types';
export async function createTask(
  userId: string,
  projectId: string,
  input: CreateTaskInput,
) {
  return workAction(
    userId,
    `${projectId}/tasks`,
    {
      title: input.title.trim(),
      description: input.description.trim(),
      assigneeId: input.assigneeId,
      priority: input.priority,
      startsOn: input.startDate,
      deadlineOn: input.deadline,
      estimatedSeconds: Math.max(1, Math.round(input.estimatedHours * 3600)),
    },
    'POST',
  );
}
export async function startTask(
  userId: string,
  projectId: string,
  taskId: string,
  version?: number,
) {
  return workAction(userId, `${projectId}/tasks/${taskId}/start`, { version });
}
