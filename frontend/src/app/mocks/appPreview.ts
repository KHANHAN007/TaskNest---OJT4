import { dashboardPreview } from '../../features/dashboard/mocks/dashboardPreview';
import type { ShellData } from '../layouts/layout.types';

// Explicit preview composition. Replace with feature APIs when backend integration starts.
export const appPreview = {
  dashboard: dashboardPreview,
  shell: {
    user: { name: dashboardPreview.userName, initials: 'AL', specialty: 'Product Designer' },
    unreadCount: 3,
    myTaskCount: dashboardPreview.stats.find((stat) => stat.key === 'in_progress')?.count ?? 0,
    hasPendingInvitations: true,
    recentProjects: dashboardPreview.activeProjects.slice(0, 2).map((project) => ({
      id: project.id, name: project.name, members: project.memberCount,
      initial: project.initials, tone: project.tone,
    })),
  } satisfies ShellData,
};
