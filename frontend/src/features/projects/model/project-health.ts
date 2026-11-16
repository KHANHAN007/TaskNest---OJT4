import type { Task } from '../../tasks';
import { businessToday } from '../../../shared/utils/business-date';

export type HealthLevel = 'healthy' | 'watch' | 'critical';
export type HealthDriver = {
  key: string;
  label: string;
  count: number;
  impact: number;
};
export type Workload = {
  userId: string;
  name: string;
  open: number;
  urgent: number;
  blocked: number;
  level: 'balanced' | 'high';
};
export type HealthSnapshot = {
  score: number;
  level: HealthLevel;
  drivers: HealthDriver[];
  workload: Workload[];
  open: number;
};

const open = (task: Task) => !['DONE', 'CANCELLED'].includes(task.status);
/** Explainable rule-based project health, not an ML completion prediction. */
export function projectHealth(
  tasks: Task[],
  now = new Date(),
  options: { resolveBlocked?: boolean; rebalanceOneTask?: boolean } = {},
): HealthSnapshot {
  const today = businessToday(now.getTime());
  const active = tasks.filter(open);
  const overdue = active.filter(
    (task) => Boolean(task.deadline && task.deadline < today),
  ).length;
  const blocked = Math.max(
    0,
    active.filter((task) => task.isBlocked).length - (options.resolveBlocked ? 1 : 0),
  );
  const urgent = active.filter(
    (task) => task.priority === 'URGENT' || task.priority === 'HIGH',
  ).length;
  const risky = active.filter((task) => (task.decision?.score ?? 0) >= 65).length;
  const byUser = new Map<string, Workload>();
  for (const task of active) {
    const row = byUser.get(task.assignee.id) ?? {
      userId: task.assignee.id,
      name: task.assignee.name,
      open: 0,
      urgent: 0,
      blocked: 0,
      level: 'balanced' as const,
    };
    row.open += 1;
    if (task.priority === 'URGENT' || task.priority === 'HIGH') {
      row.urgent += 1;
    }
    if (task.isBlocked) row.blocked += 1;
    byUser.set(task.assignee.id, row);
  }
  const workload = [...byUser.values()];
  if (options.rebalanceOneTask && workload.length > 1) {
    const from = workload.reduce((a, b) => (a.open >= b.open ? a : b));
    const to = workload.reduce((a, b) => (a.open <= b.open ? a : b));
    if (from !== to && from.open > to.open) {
      from.open -= 1;
      to.open += 1;
    }
  }
  const average = workload.length ? active.length / workload.length : 0;
  workload.forEach((row) => {
    row.level = row.open >= Math.max(3, Math.ceil(average + 1)) ? 'high' : 'balanced';
  });
  const overloaded = workload.filter((row) => row.level === 'high').length;
  const drivers: HealthDriver[] = [
    { key: 'overdue', label: 'Nhiệm vụ quá hạn', count: overdue, impact: overdue * 18 },
    { key: 'blocked', label: 'Nhiệm vụ bị chặn', count: blocked, impact: blocked * 12 },
    { key: 'risk', label: 'Nhiệm vụ rủi ro cao', count: risky, impact: risky * 6 },
    { key: 'overload', label: 'Thành viên quá tải', count: overloaded, impact: overloaded * 8 },
    { key: 'urgent', label: 'Việc ưu tiên cao/khẩn', count: urgent, impact: urgent * 2 },
  ]
    .filter((driver) => driver.count > 0)
    .sort((a, b) => b.impact - a.impact || b.count - a.count);
  const score = Math.max(
    0,
    Math.min(100, 100 - drivers.reduce((total, driver) => total + driver.impact, 0)),
  );
  return {
    score,
    level: score < 55 ? 'critical' : score < 80 ? 'watch' : 'healthy',
    drivers,
    workload,
    open: active.length,
  };
}
