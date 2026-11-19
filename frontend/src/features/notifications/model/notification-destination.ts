import type { NotificationItem } from '../api/inbox.api';

export function notificationDestination(item: NotificationItem) {
  if (item.eventType === 'discovery.chat.message' && /^[1-9][0-9]*$/.test(item.conversationId ?? ''))
    return `/messages?conversation=${item.conversationId}`;
  if (item.eventType?.startsWith('team.invitation.')) return '/teams?view=mine';
  if (item.eventType === 'work.project-invitation.created') return '/invitations?tab=invitations';
  if (['work.member_removed', 'work.join_request_rejected'].includes(item.eventType ?? '')) return '/invitations?tab=requests';
  if (item.taskId) return `/tasks/${item.taskId}`;
  if (item.projectId) return `/projects/${item.projectId}`;
  return undefined;
}
