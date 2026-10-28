import { Modal } from '../../../../shared/ui/Modal';
import { MOCK_PROJECT_MEMBERS } from '../../mocks/tasks.mock';
import type { CreateTaskInput, Task, TaskStatus } from '../../model/task.types';
import { TaskForm } from '../TaskForm';

export interface CreateTaskModalProps {
  open: boolean;
  projectId: string;
  role: 'Owner' | 'Manager' | 'Member';
  initialStatus?: TaskStatus;
  onClose: () => void;
  onCreated: (createdTask: Task) => void;
}

export function CreateTaskModal({
  open,
  projectId,
  role,
  initialStatus,
  onClose,
  onCreated,
}: CreateTaskModalProps) {
  const handleSubmit = (input: CreateTaskInput) => {
    const assignee =
      MOCK_PROJECT_MEMBERS.find((m) => m.id === input.assigneeId) ??
      MOCK_PROJECT_MEMBERS[0];

    const newTask: Task = {
      id: crypto.randomUUID(),
      code: `MAC-${Math.floor(140 + Math.random() * 50)}`,
      projectId,
      title: input.title.trim(),
      description: input.description.trim(),
      assignee,
      priority: input.priority,
      status: initialStatus ?? 'TODO',
      deadline: input.deadline,
      estimatedHours: input.estimatedHours,
      spentHours: 0,
      createdAt: new Date().toISOString(),
    };

    onCreated(newTask);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tạo nhiệm vụ"
      description="Nhiệm vụ mới bắt đầu ở trạng thái Chưa bắt đầu."
      maxWidth="lg"
    >
      <TaskForm role={role} onSubmit={handleSubmit} onCancel={onClose} />
    </Modal>
  );
}
