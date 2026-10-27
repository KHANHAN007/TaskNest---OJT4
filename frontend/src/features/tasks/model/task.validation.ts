import type { CreateTaskInput, TaskFormErrors } from './task.types';

export function validateCreateTask(input: CreateTaskInput): {
  isValid: boolean;
  errors: TaskFormErrors;
} {
  const errors: TaskFormErrors = {};

  const trimmedTitle = input.title.trim();
  if (!trimmedTitle) {
    errors.title = 'Tên nhiệm vụ không được để trống.';
  } else if (trimmedTitle.length < 3) {
    errors.title = 'Tên nhiệm vụ phải có ít nhất 3 ký tự.';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Tên nhiệm vụ không được vượt quá 120 ký tự.';
  }

  if (!input.assigneeId) {
    errors.assigneeId = 'Vui lòng chọn người phụ trách.';
  }

  if (typeof input.estimatedHours !== 'number' || isNaN(input.estimatedHours) || input.estimatedHours <= 0) {
    errors.estimatedHours = 'Ước tính bắt buộc lớn hơn 0 giờ.';
  } else if (input.estimatedHours > 200) {
    errors.estimatedHours = 'Ước tính không nên vượt quá 200 giờ.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
