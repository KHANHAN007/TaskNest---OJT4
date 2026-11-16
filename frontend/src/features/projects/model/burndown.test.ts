import { describe, expect, it } from 'vitest';
import { computeBurndown } from './burndown.model';
import type { Task } from '../../tasks';

function mockTask(partial: Partial<Task>): Task {
  return {
    id: '1',
    code: 'TSK-1',
    projectId: 'p1',
    title: 'Sample Task',
    description: '',
    assignee: { id: 'u1', name: 'User 1', role: 'Member' },
    priority: 'MEDIUM',
    status: 'TODO',
    estimatedHours: 4,
    createdAt: '2026-11-01T08:00:00Z',
    deadline: '2026-11-15T17:00:00Z',
    ...partial,
  };
}

describe('computeBurndown', () => {
  it('handles empty tasks list gracefully', () => {
    const summary = computeBurndown([], 'tasks', '2026-11-10');
    expect(summary.totalScope).toBe(0);
    expect(summary.remainingScope).toBe(0);
    expect(summary.points.length).toBeGreaterThan(0);
  });

  it('calculates linear ideal reduction and actual remaining tasks', () => {
    const tasks: Task[] = [
      mockTask({ id: '1', status: 'DONE', completedAt: '2026-11-05T10:00:00Z' }),
      mockTask({ id: '2', status: 'DONE', completedAt: '2026-11-08T10:00:00Z' }),
      mockTask({ id: '3', status: 'IN_PROGRESS' }),
      mockTask({ id: '4', status: 'TODO' }),
    ];

    const summary = computeBurndown(tasks, 'tasks', '2026-11-10');
    expect(summary.totalScope).toBe(4);
    expect(summary.completedScope).toBe(2);
    expect(summary.remainingScope).toBe(2);
    expect(summary.completionRate).toBe(50);

    // Starting point ideal should be equal to total scope
    expect(summary.points[0].idealRemaining).toBe(4);
    // Ending point ideal should be 0
    expect(summary.points[summary.points.length - 1].idealRemaining).toBe(0);

    // Points in the past/today should have actualRemaining
    const todayPoint = summary.points.find((p) => p.isToday);
    expect(todayPoint).toBeDefined();
    expect(todayPoint?.actualRemaining).toBe(2);

    // Points in the future should have null actualRemaining
    const futurePoint = summary.points[summary.points.length - 1];
    expect(futurePoint.actualRemaining).toBeNull();
  });

  it('supports hours mode with estimatedHours', () => {
    const tasks: Task[] = [
      mockTask({ id: '1', status: 'DONE', estimatedHours: 8, completedAt: '2026-11-05T10:00:00Z' }),
      mockTask({ id: '2', status: 'IN_PROGRESS', estimatedHours: 12 }),
    ];

    const summary = computeBurndown(tasks, 'hours', '2026-11-10');
    expect(summary.totalScope).toBe(20);
    expect(summary.completedScope).toBe(8);
    expect(summary.remainingScope).toBe(12);
  });

  it('excludes CANCELLED tasks from burndown calculations', () => {
    const tasks: Task[] = [
      mockTask({ id: '1', status: 'DONE', completedAt: '2026-11-05T10:00:00Z' }),
      mockTask({ id: '2', status: 'CANCELLED' }),
    ];

    const summary = computeBurndown(tasks, 'tasks', '2026-11-10');
    expect(summary.totalScope).toBe(1);
    expect(summary.remainingScope).toBe(0);
  });
});

