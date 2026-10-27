import type { DashboardData } from '../model/dashboard.types';

// Preview-only data. Replace with the dashboard API once the contract is ready.
export const dashboardPreview: DashboardData = {
  userName: 'An Linh',
  stats: [
    { key: 'in_progress', count: 7 },
    { key: 'due_soon', count: 3 },
    { key: 'overdue', count: 1 },
    { key: 'awaiting_review', count: 2 },
  ],
  attentionTasks: [
    {
      id: 't1',
      title: 'Hoàn thiện luồng đăng ký tài khoản',
      projectName: 'Website TaskNest',
      dueLabel: 'Hôm nay, 17:00',
      priority: 'high',
      reasons: ['estimate_risk'],
      assignee: { name: 'An Linh', initials: 'AL' },
    },
    {
      id: 't2',
      title: 'Kết nối API danh sách thành viên',
      projectName: 'Website TaskNest',
      dueLabel: '21 thg 6',
      priority: 'high',
      reasons: ['blocked'],
      assignee: { name: 'Quang Huy', initials: 'QH' },
    },
    {
      id: 't3',
      title: 'Kiểm tra bộ email thông báo',
      projectName: 'Growth Q3',
      dueLabel: 'Quá hạn 1 ngày',
      priority: 'medium',
      reasons: ['overdue', 'over_estimate'],
      assignee: { name: 'An Linh', initials: 'AL' },
    },
  ],
  activeProjects: [
    { id: 'p1', name: 'Website TaskNest', initials: 'WM', memberCount: 12, role: 'owner', completedTasks: 12, eligibleTasks: 27, tone: 'accent' },
    { id: 'p2', name: 'Brand refresh', initials: 'BR', memberCount: 8, role: 'manager', completedTasks: 8, eligibleTasks: 21, tone: 'danger' },
    { id: 'p3', name: 'Growth Q3', initials: 'G3', memberCount: 6, role: 'member', completedTasks: 13, eligibleTasks: 17, tone: 'success' },
  ],
};
