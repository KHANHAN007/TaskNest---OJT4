export type LayoutUser = {
  name: string;
  initials: string;
  specialty: string;
  avatarUrl?: string;
};
export type RecentProject = {
  id: string;
  name: string;
  members?: number;
  initial: string;
  tone: 'accent' | 'danger' | 'success' | 'warning' | 'review';
};
export type ShellData = {
  user: LayoutUser;
  unreadCount?: number;
  myTaskCount?: number;
  hasPendingInvitations: boolean;
  recentProjects: RecentProject[];
};
