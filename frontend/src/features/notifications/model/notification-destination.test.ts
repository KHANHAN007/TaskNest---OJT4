import { describe, expect, it } from 'vitest';
import type { NotificationItem } from '../api/inbox.api';
import { notificationDestination } from './notification-destination';

const item: NotificationItem = {
  id: 1, projectId: null, taskId: null, title: 'Thông báo', body: '', createdAt: '2026-11-19T00:00:00Z', readAt: null,
};

describe('shared inbox and popup navigation', () => {
  it('opens the exact chat before considering project/task fallbacks', () => {
    expect(notificationDestination({ ...item, eventType: 'discovery.chat.message', conversationId: '42', projectId: 7, taskId: 9 }))
      .toBe('/messages?conversation=42');
  });
  it.each(['0', '-1', '1&other=2', '//example.com', '', null])('does not interpolate an invalid conversation id: %s', conversationId => {
    expect(notificationDestination({ ...item, eventType: 'discovery.chat.message', conversationId })).toBeUndefined();
  });
  it('routes team and project invitations before generic project links', () => {
    expect(notificationDestination({ ...item, eventType: 'team.invitation.created', projectId: 7 })).toBe('/teams?view=mine');
    expect(notificationDestination({ ...item, eventType: 'work.project-invitation.created', projectId: 7 })).toBe('/invitations?tab=invitations');
    expect(notificationDestination({ ...item, eventType: 'work.member_removed', projectId: 7 })).toBe('/invitations?tab=requests');
  });
  it('keeps task/project fallback navigation for existing notifications', () => {
    expect(notificationDestination({ ...item, taskId: 9, projectId: 7 })).toBe('/tasks/9');
    expect(notificationDestination({ ...item, projectId: 7 })).toBe('/projects/7');
    expect(notificationDestination(item)).toBeUndefined();
  });
});
