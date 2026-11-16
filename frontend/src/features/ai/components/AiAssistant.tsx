import { lazy, Suspense, useRef, useState, type FormEvent } from 'react';
import { useSession } from '../../auth';
import { useWorkspace } from '../../workspace';
import { useProjects } from '../../projects';
import { AiPriorityTaskList } from './AiPriorityTaskList';
import { Modal } from '../../../shared/ui/Modal';
import { Button } from '../../../shared/ui/Button';
import { askAi, type AiAnswer } from '../api/ai.api';

const AiAnswerMarkdown = lazy(async () => {
  const { AiAnswerMarkdown } = await import('./AiAnswerMarkdown');
  return { default: AiAnswerMarkdown };
});

type Exchange = { question: string; answer: AiAnswer; taskLabel?: string };
export function AiAssistant() {
  const session = useSession();
  // A user change remounts this component, discarding all private conversation state.
  if (session.status !== 'authenticated') return null;
  return <Assistant key={session.user.id} userId={session.user.id} />;
}
function Assistant({ userId }: { userId: string }) {
  const workspace = useWorkspace();
  const projects = useProjects();
  const tasks = workspace.data?.tasks ?? [];
  const [preview, setPreview] = useState<Exchange | 'tasks' | null>(null);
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
    <Modal open={open} onClose={() => { setOpen(false); setPreview(null); }} title="Trợ lý TaskNest" description="Gợi ý từ AI · Không tự thay đổi dữ liệu" maxWidth="xl">
      {preview ? (
        <div className="space-y-3">
          <Button kind="ghost" size="sm" onClick={() => setPreview(null)}>← Về cuộc trò chuyện</Button>
          <div className="max-h-[55dvh] overflow-y-auto p-1">
            {preview === 'tasks' ? (
              workspace.error ? (
                <div className="space-y-2">
                  <p role="alert" className="text-sm text-danger">Không thể tải danh sách công việc.</p>
                  <Button size="sm" kind="secondary" onClick={() => void workspace.refresh()}>Thử lại</Button>
                </div>
              ) : workspace.loading ? (
                <p role="status" className="text-sm text-muted">Đang tải công việc…</p>
              ) : (
                <AiPriorityTaskList tasks={tasks} projects={projects} userId={userId} />
              )
            ) : (
              <section aria-label="Xem trước câu trả lời">
                <h3 className="mb-2 text-sm font-semibold">Xem trước câu trả lời</h3>
                <p className="mb-3 whitespace-pre-wrap text-sm text-muted">{preview.question}</p>
                <Suspense fallback={<p role="status" className="text-sm text-muted">Đang hiển thị câu trả lời…</p>}>
                  <AiAnswerMarkdown text={preview.answer.text} />
                </Suspense>
              </section>
            )}
          </div>
        </div>
      ) : <div className="space-y-4">
        <Button kind="secondary" size="sm" onClick={() => setPreview('tasks')}>Công việc cần làm</Button>
        <p className="rounded-xl bg-panel p-3 text-xs leading-relaxed text-muted">Mỗi câu hỏi được xử lý độc lập. Khi chọn nhiệm vụ, thông tin trạng thái, deadline, ước tính và giờ được phép xem sẽ được gửi đến dịch vụ AI đang cấu hình. Không gửi bình luận hoặc tài liệu.</p>
        <div role="log" aria-live="polite" aria-label="Trao đổi với AI" className="max-h-[40dvh] space-y-4 overflow-y-auto">
          {exchanges.length === 0 && <div className="py-4 text-center text-sm text-muted">Chọn nhiệm vụ để phân tích hoặc đặt câu hỏi về cách tổ chức công việc.</div>}
          {exchanges.map((item, index) => <div key={index} className="space-y-2">
            <div className="ml-8 rounded-xl bg-accent-soft p-3 text-sm whitespace-pre-wrap">{item.question}{item.taskLabel && <p className="mt-2 text-xs text-muted">Nhiệm vụ: {item.taskLabel}</p>}</div>
            <div className="mr-4 rounded-xl border border-line bg-surface p-3">
              <Suspense fallback={<p className="text-sm text-muted">Đang hiển thị câu trả lời…</p>}>
                <AiAnswerMarkdown text={item.answer.text} />
              </Suspense>
              <Button kind="ghost" size="sm" className="mt-2" onClick={() => setPreview(item)}>Xem trước</Button>
              {item.answer.sources.length > 0 && <div className="mt-3 flex gap-2 text-xs text-accent">Nguồn: {item.answer.sources.map(source => <div key={source.href} className="rounded-lg bg-panel p-2 text-muted"><a href={source.href} className="text-accent underline">{source.label}</a><p className="mt-1">Dữ liệu hệ thống: deadline {source.deadline} · ước tính {source.estimatedHours.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} giờ{source.visibleSpentHours !== null && ` · đã ghi ${source.visibleSpentHours.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} giờ`}</p></div>)}</div>}
            </div>
          </div>)}
          {busy && <p role="status" className="text-sm text-muted">AI đang phân tích…</p>}
        </div>
        <form onSubmit={event => void submit(event)} className="space-y-3 border-t border-line pt-4">
          <label className="block text-sm font-semibold">Phạm vi dữ liệu
            <select value={taskId} onChange={event => setTaskId(event.target.value)} disabled={busy} className="mt-2 w-full rounded-xl border border-line bg-surface p-3 text-sm text-ink">
              <option value="">Phân tích không gian làm việc · dùng tóm tắt các nhiệm vụ bạn được quyền xem</option>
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
          <p className="text-xs text-muted">Hạn mức sử dụng được cấu hình theo tài khoản và nhóm. Khi provider chính bị giới hạn, hệ thống có thể tự dùng provider dự phòng. Gợi ý AI cần được kiểm tra lại.</p>
        </form>
      </div>}
    </Modal>
  </>;
}
