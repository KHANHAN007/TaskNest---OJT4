import { describe, expect, it } from 'vitest';
import {
  canEditProject,
  formatProjectDateRange,
  generateProjectCode,
  validateProjectForm,
} from './project.validation';
describe('validateProjectForm', () => {
  it('rejects short or empty name', () => {
    const result = validateProjectForm({
      name: 'ab',
      description: 'Mô tả dự án hợp lệ có trên 10 ký tự',
      startDate: '2026-10-01',
      endDate: '2026-11-01',
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.name).toBe('Tên dự án phải từ 3 đến 100 ký tự.');
  });

  it('rejects duplicate name among active projects of Owner', () => {
    const result = validateProjectForm(
      {
        name: 'Website TaskNest',
        description: 'Mô tả dự án hợp lệ có trên 10 ký tự',
        startDate: '2026-10-01',
        endDate: '2026-11-01',
      },
      ['Website TaskNest', 'Brand refresh'],
    );
    expect(result.isValid).toBe(false);
    expect(result.errors.name).toContain('Tên dự án đã tồn tại');
  });

  it('rejects short description under 10 characters', () => {
    const result = validateProjectForm({
      name: 'Hệ thống mới',
      description: 'Ngắn',
      startDate: '2026-10-01',
      endDate: '2026-11-01',
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.description).toBe('Mô tả dự án phải từ 10 đến 500 ký tự.');
  });

  it('rejects end date before start date', () => {
    const result = validateProjectForm({
      name: 'Hệ thống mới',
      description: 'Mô tả dự án hợp lệ có trên 10 ký tự',
      startDate: '2026-11-01',
      endDate: '2026-10-01',
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.endDate).toBe('Ngày kết thúc không được trước ngày bắt đầu.');
  });

  it('accepts valid project data with past start date', () => {
    const result = validateProjectForm({
      name: 'Dự án Cải tiến Portal 2026',
      description: 'Dự án nâng cấp toàn diện cổng thông tin dịch vụ nội bộ.',
      startDate: '2025-01-01',
      endDate: '2026-12-31',
    });
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });
});

describe('generateProjectCode', () => {
  it('generates two-letter uppercase code from multi-word name', () => {
    expect(generateProjectCode('Website TaskNest')).toBe('WT');
    expect(generateProjectCode('Brand refresh')).toBe('BR');
  });

  it('generates two letters for single-word name', () => {
    expect(generateProjectCode('Growth')).toBe('GR');
  });
});

describe('canEditProject & updateProjectDetails (Owner/Manager only)', () => {
  it('allows only Owner and Manager of ACTIVE projects to edit details', () => {
    expect(canEditProject({ role: 'Owner', status: 'ACTIVE' })).toBe(true);
    expect(canEditProject({ role: 'Manager', status: 'ACTIVE' })).toBe(true);
    expect(canEditProject({ role: 'Member', status: 'ACTIVE' })).toBe(false);
    expect(canEditProject({ role: 'Owner', status: 'ARCHIVED' })).toBe(false);
    expect(canEditProject({ role: 'Manager', status: 'ARCHIVED' })).toBe(false);
  });

  it('formats schedule dates', () => {
    expect(formatProjectDateRange('2026-05-15', '2026-08-20')).toBe('15 thg 5, 2026 – 20 thg 8, 2026');
  });
});
