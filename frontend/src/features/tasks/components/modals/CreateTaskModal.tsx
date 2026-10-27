import { useState } from 'react';
import { Modal } from '../../../../shared/ui/Modal';
import { MOCK_PROJECT_MEMBERS } from '../../mocks/tasks.mock';
import type { CreateTaskInput, Task } from '../../model/task.types';
import { TaskForm } from '../TaskForm';

export interface CreateTaskModalProps {
  open: boolean;
  projectId?: string;
  onClose: () => void;
  onCreated: (createdTask: Task) => void;
}

export function CreateTaskModal({
  open,
  projectId = 'website-tasknest',
  onClose,
  onCreated,
}: CreateTaskModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (input: CreateTaskInput) => {
    setIsSubmitting(true);

    // Simulate creation processing
    setTimeout(() => {
      const assignee =
        MOCK_PROJECT_MEMBERS.find((m) => m.id === input.assigneeId) ??
        MOCK_PROJECT_MEMBERS[0];

      const newTask: Task = {
        id: `tsk-${Date.now()}`,
        code: `TSK-${Math.floor(100 + Math.random() * 900)}`,
        projectId,
        title: input.title.trim(),
        description: input.description.trim(),
        assignee,
        priority: input.priority,
        status: 'TODO',
        deadline: input.deadline,
        estimatedHours: input.estimatedHours,
        spentHours: 0,
        createdAt: new Date().toISOString(),
      };

      setIsSubmitting(false);
      onCreated(newTask);
      onClose();
    }, 200);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tạo nhiệm vụ"
      description="Nhiệm vụ mới bắt đầu ở trạng thái Chưa bắt đầu."
      maxWidth="lg"
    >
      <TaskForm
        onSubmit={handleSubmit}
        onCancel={onClose}
        isSubmitting={isSubmitting}
      />
    </Modal>
  );
}
