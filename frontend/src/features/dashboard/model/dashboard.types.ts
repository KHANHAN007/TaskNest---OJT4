export type TaskStatKey = 'in_progress' | 'due_soon' | 'overdue' | 'awaiting_review';

export type TaskStat = {
  key: TaskStatKey;
  count: number;
};

export type ActiveTimer = {
  taskCode: string;
  taskTitle: string;
  projectName: string;
  elapsedSeconds: number;
  estimateSeconds: number;
};

export type AttentionReason = 'over_estimate' | 'blocked' | 'overdue';
export type TaskPriority = 'high' | 'medium' | 'low';

export type AttentionTask = {
  id: string;
  title: string;
  projectName: string;
  dueLabel: string;
  priority: TaskPriority;
  reason: AttentionReason;
  assignee: { name: string; initials: string };
};

export type ProjectRole = 'manager' | 'member';

export type ActiveProject = {
  id: string;
  name: string;
  initials: string;
  memberCount: number;
  role: ProjectRole;
  completedTasks: number;
  totalTasks: number;
  tone: 'accent' | 'danger' | 'success' | 'warning' | 'review';
};

export type DashboardData = {
  userName: string;
  stats: TaskStat[];
  activeTimer: ActiveTimer | null;
  attentionTasks: AttentionTask[];
  activeProjects: ActiveProject[];
};
