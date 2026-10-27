export type ProjectStatus = 'ACTIVE' | 'ARCHIVED';

export type ProjectRole = 'Owner' | 'Manager' | 'Member';

export interface MyProjectItem {
  id: string;
  code: string;
  name: string;
  description: string;
  role: ProjectRole;
  dateRange: string;
  progress: number;
  status: ProjectStatus;
  updatedAt: string;
  iconBgClass: string;
}

export interface CreateProjectInput {
  name: string;
  description: string;
  startDate?: string;
  endDate?: string;
}
