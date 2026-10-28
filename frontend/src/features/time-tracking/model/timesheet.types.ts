export type TimeEntryStatus =
  | 'RUNNING'
  | 'SAVED'
  | 'UNSYNCED'
  | 'COMPLETED_READONLY';

export interface TimeEntry {
  id: string;
  dateLabel: string;
  taskCode: string;
  taskTitle: string;
  projectName: string;
  startTime: string;
  endTime: string;
  durationFormatted: string;
  durationSeconds: number;
  status: TimeEntryStatus;
  statusLabel: string;
  canEdit?: boolean;
}

export interface TimeSummaryStats {
  todayFormatted: string;
  thisWeekFormatted: string;
  thisMonthFormatted: string;
}

export interface TimeAuditLogEntry {
  id: string;
  actorName: string;
  actorInitials: string;
  actionTitle: string;
  reason: string;
  oldValue: string;
  newValue: string;
  timestamp: string;
}

export interface ManualTimeInput {
  projectId: string;
  taskId: string;
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
}
