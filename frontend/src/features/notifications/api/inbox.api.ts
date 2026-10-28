import { authenticatedAccessToken } from '../../auth';
import { requestJson } from '../../../shared/api/client';
export type NotificationItem = {
  id: number;
  projectId: number | null;
  taskId: number | null;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
};
export type Inbox = {
  items: NotificationItem[];
  total: number;
  unreadCount: number;
  page: number;
  size: number;
};
export async function getInbox(userId: string, page: number) {
  const accessToken = await authenticatedAccessToken(userId);
  return requestJson<Inbox>(`/api/notifications/inbox?page=${page}&size=20`, {
    accessToken,
  });
}
export async function markNotificationRead(userId: string, id: number) {
  const accessToken = await authenticatedAccessToken(userId);
  return requestJson<unknown>(`/api/notifications/inbox/${id}/read`, {
    accessToken,
    method: 'PUT',
  });
}
