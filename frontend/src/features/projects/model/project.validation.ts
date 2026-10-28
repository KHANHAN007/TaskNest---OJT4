import type { ProjectFormData, ProjectValidationResult } from './project.types';

export function normalizeProjectName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function validateProjectForm(
  data: ProjectFormData,
  existingNames: string[] = [],
): ProjectValidationResult {
  const errors: Partial<Record<keyof ProjectFormData, string>> = {};

  const trimmedName = normalizeProjectName(data.name || '');
  if (!trimmedName) {
    errors.name = 'Tên dự án không được để trống.';
  } else if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên dự án phải từ 3 đến 100 ký tự.';
  } else {
    const isDuplicate = existingNames.some(
      (existing) => existing.toLowerCase() === trimmedName.toLowerCase(),
    );
    if (isDuplicate) {
      errors.name = 'Tên dự án đã tồn tại trong danh sách dự án chưa lưu trữ của bạn.';
    }
  }

  const trimmedDesc = (data.description || '').trim();
  if (!trimmedDesc) {
    errors.description = 'Mô tả dự án không được để trống.';
  } else if (trimmedDesc.length < 10 || trimmedDesc.length > 500) {
    errors.description = 'Mô tả dự án phải từ 10 đến 500 ký tự.';
  }

  if (!data.startDate) {
    errors.startDate = 'Vui lòng chọn ngày bắt đầu dự kiến.';
  }

  if (!data.endDate) {
    errors.endDate = 'Vui lòng chọn ngày kết thúc dự kiến.';
  } else if (data.startDate && data.endDate < data.startDate) {
    errors.endDate = 'Ngày kết thúc không được trước ngày bắt đầu.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateProjectCode(name: string): string {
  const words = normalizeProjectName(name).split(' ').filter(Boolean);
  if (words.length === 0) return 'PR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
