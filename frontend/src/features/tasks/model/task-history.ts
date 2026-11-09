import { statusLabels as taskStatusLabels } from './task-board';
const priorityLabels: Record<string, string> = { HIGH: 'Cao', MEDIUM: 'Trung bình', LOW: 'Thấp' };
const alertLabels: Record<string, string> = { DUE_SOON: 'Sắp đến hạn', OVERDUE: 'Quá hạn thực hiện', REVIEW_OVERDUE: 'Chờ duyệt sau deadline', RISK: 'Rủi ro vượt ước tính', OVERRUN: 'Vượt thời gian ước tính' };
const fields: Record<string, string> = { name: 'Tên nhiệm vụ', title: 'Tên nhiệm vụ', description: 'Mô tả', assigneeId: 'Người phụ trách', assignee_user_id: 'Người phụ trách', status: 'Trạng thái', priority: 'Ưu tiên', starts_on: 'Ngày bắt đầu', startsOn: 'Ngày bắt đầu', deadline_on: 'Deadline', deadlineOn: 'Deadline', estimated_seconds: 'Ước tính (giờ)', estimatedSeconds: 'Ước tính (giờ)', blocked: 'Bị chặn', is_blocked: 'Bị chặn', blocked_reason: 'Lý do', reason: 'Lý do', note: 'Ghi chú', startedAt: 'Bắt đầu ghi giờ', endedAt: 'Kết thúc ghi giờ', alertType: 'Loại cảnh báo' };
export function historyFields(raw: string | null, members: { id: string; name: string }[]): { label: string; value: string }[] {
  if (!raw) return [];
  try {
    const values: unknown = JSON.parse(raw); if (!values || typeof values !== 'object' || Array.isArray(values)) return [];
    return Object.entries(values).flatMap(([key, value]) => {
      if (!fields[key]) return [];
      let text = value == null ? 'Chưa có' : typeof value === 'boolean' ? value ? 'Có' : 'Không' : String(value);
      if (key === 'assigneeId' || key === 'assignee_user_id') text = members.find(member => member.id === String(value))?.name ?? 'Thành viên cũ';
      if (key === 'status') text = taskStatusLabels[(value === 'IN_REVIEW' ? 'REVIEW' : String(value)) as keyof typeof taskStatusLabels] ?? text;
      if (key === 'priority') text = priorityLabels[String(value) as keyof typeof priorityLabels] ?? text;
      if (key === 'alertType') text = alertLabels[String(value)] ?? text;
      if (key === 'estimated_seconds' || key === 'estimatedSeconds') text = (Number(value) / 3600).toFixed(2);
      return [{ label: fields[key], value: text }];
    });
  } catch { return []; }
}
