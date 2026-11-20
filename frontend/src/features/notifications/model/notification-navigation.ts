import type { NotificationItem } from '../api/inbox.api';
export function notificationCategory(item: NotificationItem) {
  const type = item.eventType ?? '';
  if (
    type.startsWith('discovery.') ||
    type.startsWith('team.invitation.') ||
    type.startsWith('work.milestone-') ||
    type === 'work.project-awarded'
  )
    return 'discovery';
  if (/comment/.test(type)) return 'comment';
  if (/invitation|join|member/.test(type)) return 'invite';
  if (/warning|deadline|estimate|overdue|alert|due_soon/.test(type))
    return 'warning';
  return 'task';
}
export function notificationDestination(item: NotificationItem) {
  const path = item.destinationPath;
  if (
    path &&
    path.length <= 512 &&
    /^\/(messages|teams(?:\/[1-9]\d*)?|requests\/[1-9]\d*|members\/[0-9a-f-]{36}|projects\/[1-9]\d*)(?:\?[a-zA-Z][a-zA-Z0-9]*=[a-zA-Z0-9_-]+(?:&[a-zA-Z][a-zA-Z0-9]*=[a-zA-Z0-9_-]+)*)?$/.test(
      path,
    )
  )
    return path;
  if (item.eventType?.startsWith('team.invitation.')) return '/teams?view=mine';
  if (item.eventType === 'work.project-invitation.created')
    return '/invitations?tab=invitations';
  if (
    ['work.member_removed', 'work.join_request_rejected'].includes(
      item.eventType ?? '',
    )
  )
    return '/invitations?tab=requests';
  if (item.taskId) return `/tasks/${item.taskId}`;
  if (item.projectId)
    return `/projects/${item.projectId}${item.eventType?.startsWith('work.milestone-') ? '?tab=milestones' : ''}`;
  return undefined;
}
