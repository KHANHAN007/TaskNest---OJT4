import { useRef, useState, type FormEvent } from 'react';
import { useSession } from '../../auth';
import { useWorkspace } from '../../workspace';
import { Modal } from '../../../shared/ui/Modal';
import { Button } from '../../../shared/ui/Button';
import { askAi, type AiAnswer } from '../api/ai.api';

type Exchange = { question: string; answer: AiAnswer; taskLabel?: string };
export function AiAssistant() {
  const session = useSession();
  const workspace = useWorkspace();
  // A user change remounts this component, discarding all private conversation state.
  if (session.status !== 'authenticated') return null;
  return <Assistant key={session.user.id} userId={session.user.id} tasks={workspace.data?.tasks ?? []} />;
}
function Assistant({ userId, tasks }: { userId: string; tasks: { id: string; title: string }[] }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [taskId, setTaskId] = useState('');
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (inFlight.current || !message.trim()) return;
    inFlight.current = true; setBusy(true); setError('');
    const question = message.trim();
    try {
      const answer = await askAi(userId, question, taskId ? Number(taskId) : undefined);
      setExchanges(current => [...current.slice(-9), { question, answer, taskLabel: tasks.find(t => t.id === taskId)?.title }]);
      setMessage('');
    } catch (cause) {
      setError(cause instanceof Error && cause.name !== 'TimeoutError' ? cause.message : 'AI phản hồi quá lâu. Yêu cầu có thể đã được tính vào hạn mức; không tự động gửi lại.');
    } finally { inFlight.current = false; setBusy(false); }
  }
  return <>
    <div className="fixed bottom-5 right-5 z-30">
      <Button onClick={() => setOpen(true)} aria-haspopup="dialog" className="shadow-lg">✦ Trợ lý AI</Button>
    </div>
    <Modal open={open} onClose={() => setOpen(false)} title="Trợ lý TaskNest" description="Gợi ý từ AI · Không tự thay đổi dữ liệu" maxWidth="xl">
      <div className="space-y-4">
        <p className="rounded-xl bg-panel p-3 text-xs leading-relaxed text-muted">Mỗi câu hỏi được xử lý độc lập. Khi chọn nhiệm vụ, thông tin trạng thái, deadline, ước tính và giờ được phép xem sẽ được gửi đến Groq. Không gửi bình luận hoặc tài liệu.</p>
        <div role="log" aria-live="polite" aria-label="Trao đổi với AI" className="max-h-[40dvh] space-y-4 overflow-y-auto">
          {exchanges.length === 0 && <div className="py-4 text-center text-sm text-muted">Chọn nhiệm vụ để phân tích hoặc đặt câu hỏi về cách tổ chức công việc.</div>}
          {exchanges.map((item, index) => <div key={index} className="space-y-2">
            <div className="ml-8 rounded-xl bg-accent-soft p-3 text-sm whitespace-pre-wrap">{item.question}{item.taskLabel && <p className="mt-2 text-xs text-muted">Nhiệm vụ: {item.taskLabel}</p>}</div>
            <div className="mr-4 rounded-xl border border-line bg-surface p-3">
              <p className="m-0 whitespace-pre-wrap text-sm leading-relaxed">{item.answer.text}</p>
              {item.answer.sources.length > 0 && <div className="mt-3 flex gap-2 text-xs text-accent">Nguồn: {item.answer.sources.map(source => <div key={source.href} className="rounded-lg bg-panel p-2 text-muted"><a href={source.href} className="text-accent underline">{source.label}</a><p className="mt-1">Dữ liệu hệ thống: deadline {source.deadline} · ước tính {source.estimatedHours.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} giờ{source.visibleSpentHours !== null && ` · đã ghi ${source.visibleSpentHours.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} giờ`}</p></div>)}</div>}
            </div>
          </div>)}
          {busy && <p role="status" className="text-sm text-muted">AI đang phân tích…</p>}
        </div>
        <form onSubmit={event => void submit(event)} className="space-y-3 border-t border-line pt-4">
          <label className="block text-sm font-semibold">Phạm vi dữ liệu
            <select value={taskId} onChange={event => setTaskId(event.target.value)} disabled={busy} className="mt-2 w-full rounded-xl border border-line bg-surface p-3 text-sm text-ink">
              <option value="">Tư vấn chung · không gửi dữ liệu nhiệm vụ</option>
              {tasks.map(task => <option key={task.id} value={task.id}>TSK-{task.id} · {task.title}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">Câu hỏi
            <textarea value={message} onChange={event => setMessage(event.target.value)} maxLength={1000} rows={3} disabled={busy} placeholder="Ví dụ: Nhiệm vụ này có rủi ro gì và nên làm gì tiếp?" className="mt-2 w-full resize-y rounded-xl border border-line bg-surface p-3 text-sm text-ink" />
          </label>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <div className="flex items-center justify-between gap-3">
            <Button kind="ghost" disabled={busy || !exchanges.length} onClick={() => setExchanges([])}>Xóa cuộc trò chuyện</Button>
            <Button type="submit" loading={busy} disabled={!message.trim()}>Gửi câu hỏi</Button>
          </div>
          <p className="text-xs text-muted">Tối đa 20 lượt/ngày/người; hạn mức chung của nhóm 100 lượt/ngày. Gợi ý AI cần được kiểm tra lại.</p>
        </form>
      </div>
    </Modal>
  </>;
}
