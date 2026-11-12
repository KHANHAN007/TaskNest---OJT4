import type { Task } from '../../tasks';

export type BurndownMode = 'tasks' | 'hours';

export type SprintHealth = 'AHEAD' | 'ON_TRACK' | 'BEHIND';

export interface BurndownDayPoint {
  date: string; // YYYY-MM-DD
  dayLabel: string; // e.g. "12/11"
  idealRemaining: number;
  actualRemaining: number | null; // null for future dates beyond today
  isToday: boolean;
  completedOnDay: number;
}

export interface BurndownSummary {
  startDate: string;
  endDate: string;
  totalDays: number;
  passedDays: number;
  totalScope: number;
  completedScope: number;
  remainingScope: number;
  completionRate: number; // 0 - 100 (%)
  velocityPerDay: number;
  health: SprintHealth;
  healthMessage: string;
  forecastCompletionDate: string | null;
  points: BurndownDayPoint[];
}

function parseDateOnly(value: string | undefined): Date | null {
  if (!value) return null;
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const [, y, m, d] = match;
    return new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
}

function formatDateKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDayLabel(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}`;
  }
  return dateKey;
}

export function computeBurndown(
  tasks: Task[],
  mode: BurndownMode = 'tasks',
  customTodayKey?: string,
): BurndownSummary {
  const eligibleTasks = tasks.filter((t) => t.status !== 'CANCELLED');
  const now = new Date();
  const todayKey = customTodayKey ?? formatDateKey(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));

  // Determine timeline boundary
  let earliestDate: Date | null = null;
  let latestDate: Date | null = null;

  for (const task of eligibleTasks) {
    const created = parseDateOnly(task.createdAt);
    if (created) {
      if (!earliestDate || created.getTime() < earliestDate.getTime()) {
        earliestDate = created;
      }
    }
    const deadline = parseDateOnly(task.deadline);
    if (deadline) {
      if (!latestDate || deadline.getTime() > latestDate.getTime()) {
        latestDate = deadline;
      }
    }
  }

  // Fallbacks if no tasks or no valid dates
  const todayDate = parseDateOnly(todayKey) ?? new Date();
  if (!earliestDate) {
    earliestDate = new Date(todayDate.getTime() - 7 * 86400000);
  }
  if (!latestDate || latestDate.getTime() <= earliestDate.getTime()) {
    latestDate = new Date(earliestDate.getTime() + 14 * 86400000);
  }

  // Ensure reasonable timeline range (min 5 days, max 90 days to avoid infinite/huge loops)
  const diffDays = Math.round((latestDate.getTime() - earliestDate.getTime()) / 86400000);
  const totalDays = Math.max(5, Math.min(diffDays, 60));
  const finalEndDate = new Date(earliestDate.getTime() + totalDays * 86400000);

  const startKey = formatDateKey(earliestDate);
  const endKey = formatDateKey(finalEndDate);

  // Calculate task weights
  const getWeight = (t: Task) => (mode === 'hours' ? Math.max(0.5, t.estimatedHours || 1) : 1);
  const totalScope = eligibleTasks.reduce((sum, t) => sum + getWeight(t), 0);

  // Group task completions by date
  const completionsByDate = new Map<string, number>();
  let currentCompleted = 0;

  for (const task of eligibleTasks) {
    if (task.status === 'DONE') {
      const weight = getWeight(task);
      currentCompleted += weight;
      const compDate =
        parseDateOnly(task.completedAt) ||
        parseDateOnly(task.acceptedSubmittedAt) ||
        parseDateOnly(task.deadline) ||
        todayDate;
      const compKey = formatDateKey(compDate);
      completionsByDate.set(compKey, (completionsByDate.get(compKey) ?? 0) + weight);
    }
  }

  // Generate day-by-day points
  const points: BurndownDayPoint[] = [];
  let remainingRunning = totalScope;
  let passedDays = 0;

  for (let i = 0; i <= totalDays; i++) {
    const currentDay = new Date(earliestDate.getTime() + i * 86400000);
    const dateKey = formatDateKey(currentDay);
    const isToday = dateKey === todayKey;
    const isPastOrToday = dateKey <= todayKey;

    if (isPastOrToday) {
      passedDays++;
      const completedToday = completionsByDate.get(dateKey) ?? 0;
      remainingRunning = Math.max(0, remainingRunning - completedToday);
    }

    // Ideal linear reduction
    const idealRemaining = Number(Math.max(0, totalScope * (1 - i / totalDays)).toFixed(1));

    points.push({
      date: dateKey,
      dayLabel: formatDayLabel(dateKey),
      idealRemaining,
      actualRemaining: isPastOrToday ? Number(remainingRunning.toFixed(1)) : null,
      isToday,
      completedOnDay: completionsByDate.get(dateKey) ?? 0,
    });
  }

  const remainingScope = Math.max(0, totalScope - currentCompleted);
  const completionRate = totalScope > 0 ? Math.round((currentCompleted / totalScope) * 100) : 100;
  const velocityPerDay = passedDays > 0 ? Number((currentCompleted / passedDays).toFixed(2)) : 0;

  // Determine health
  const todayPoint = points.find((p) => p.date === todayKey) || points[Math.min(passedDays, points.length - 1)];
  let health: SprintHealth = 'ON_TRACK';
  let healthMessage = 'Dự án đang bám sát tiến độ lý tưởng.';

  if (todayPoint && todayPoint.actualRemaining !== null) {
    const delta = todayPoint.actualRemaining - todayPoint.idealRemaining;
    const threshold = totalScope * 0.08; // 8% tolerance buffer
    if (delta > threshold) {
      health = 'BEHIND';
      healthMessage = `Đang chậm tiến độ so với kế hoạch (+${delta.toFixed(1)} ${mode === 'hours' ? 'giờ' : 'việc'}).`;
    } else if (delta < -threshold) {
      health = 'AHEAD';
      healthMessage = `Đang vượt tiến độ! Hoàn thành sớm hơn kế hoạch (${Math.abs(delta).toFixed(1)} ${mode === 'hours' ? 'giờ' : 'việc'}).`;
    }
  }

  // Forecast completion date based on velocity
  let forecastCompletionDate: string | null = null;
  if (remainingScope === 0) {
    forecastCompletionDate = 'Đã hoàn thành';
  } else if (velocityPerDay > 0) {
    const daysNeeded = Math.ceil(remainingScope / velocityPerDay);
    const forecast = new Date(todayDate.getTime() + daysNeeded * 86400000);
    forecastCompletionDate = formatDateKey(forecast);
  }

  return {
    startDate: startKey,
    endDate: endKey,
    totalDays,
    passedDays,
    totalScope: Number(totalScope.toFixed(1)),
    completedScope: Number(currentCompleted.toFixed(1)),
    remainingScope: Number(remainingScope.toFixed(1)),
    completionRate,
    velocityPerDay,
    health,
    healthMessage,
    forecastCompletionDate,
    points,
  };
}

