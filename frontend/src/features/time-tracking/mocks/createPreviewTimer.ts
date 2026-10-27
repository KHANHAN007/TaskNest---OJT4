import type { TimerSession } from '../model/timer';

export function createPreviewTimer(): TimerSession {
  return {
    taskId: 't1',
    taskCode: 'MAC-128',
    taskTitle: 'Hoàn thiện luồng đăng ký tài khoản',
    projectName: 'Website TaskNest',
    startedAt: Date.now() - (3600 + 42 * 60 + 18) * 1000,
    estimateSeconds: 2 * 3600,
  };
}
