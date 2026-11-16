import { describe, expect, it } from 'vitest';
import { projectHealth } from './project-health';
import type { Task } from '../../tasks';

const task = (overrides: Partial<Task> = {}): Task => ({ id: '1', code: 'TSK-1', projectId: '1', title: 'Việc', description: '', assignee: { id: 'u1', name: 'An', role: 'Member' }, priority: 'MEDIUM', status: 'IN_PROGRESS', estimatedHours: 2, createdAt: '2026-11-01T00:00:00Z', ...overrides });
describe('project health', () => {
  it('explains risk from real task state rather than predicting completion', () => {
    const health = projectHealth([task({ deadline: '2026-11-01', isBlocked: true, decision: { score: 70, level: 'high', reasons: [], nextStep: '' } })], new Date('2026-11-16T00:00:00Z'));
    expect(health.level).toBe('watch');
    expect(health.drivers.map(driver => driver.key)).toEqual(expect.arrayContaining(['overdue', 'blocked', 'risk']));
  });
  it('simulates a reversible plan without modifying the input tasks', () => {
    const tasks = [task({ isBlocked: true }), task({ id: '2', assignee: { id: 'u2', name: 'Bình', role: 'Member' } })];
    const current = projectHealth(tasks, new Date('2026-11-16T00:00:00Z'));
    const simulated = projectHealth(tasks, new Date('2026-11-16T00:00:00Z'), { resolveBlocked: true });
    expect(simulated.score).toBeGreaterThan(current.score);
    expect(tasks[0].isBlocked).toBe(true);
  });
});
