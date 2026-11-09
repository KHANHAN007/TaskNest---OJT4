import { Badge, type BadgeTone } from '../../../shared/ui/Badge';
import { submissionTimestamp, type SubmissionHistoryItem, type SubmissionOutcome } from '../model/submission-history';

const outcomes: Record<SubmissionOutcome, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Chờ duyệt', tone: 'purple' },
  ACCEPTED: { label: 'Đã chấp nhận', tone: 'green' },
  REWORK_REQUESTED: { label: 'Yêu cầu làm lại', tone: 'amber' },
  TASK_CANCELLED: { label: 'Đóng do hủy nhiệm vụ', tone: 'neutral' },
  REJECTED: { label: 'Đã từ chối', tone: 'red' },
};

export function SubmissionHistoryList({ items }: { items: SubmissionHistoryItem[] }) {
  return <ol className="space-y-4" aria-label="Các lần nộp kết quả">
    {items.map(item => <li key={item.id} className="min-w-0 rounded-xl border border-line bg-surface p-4 sm:p-5">
      <article aria-label={`Lần nộp ${item.number}`} className="space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold">Lần nộp {item.number}</h3>
          <Badge tone={outcomes[item.reviewOutcome].tone}>{outcomes[item.reviewOutcome].label}</Badge>
        </header>
        <dl className="grid gap-3 text-xs sm:grid-cols-2">
          <div><dt className="text-muted">Người nộp</dt><dd className="mt-1 break-words font-medium" title={item.submittedBy.id}>{item.submittedBy.name}</dd></div>
          <div><dt className="text-muted">Thời điểm nộp</dt><dd className="mt-1"><time dateTime={item.submittedAt}>{submissionTimestamp(item.submittedAt)}</time></dd></div>
        </dl>
        <div><h4 className="text-xs text-muted">Ghi chú kết quả</h4><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">{item.resultNote}</p></div>
      </article>
    </li>)}
  </ol>;
}
