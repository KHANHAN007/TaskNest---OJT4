import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '../../shared/ui/Button';
import {
  communityRequest,
  communityQueryId,
  errorMessage,
  inputClass,
  useCommunityResource,
} from './community.api';
import type { Proposal } from './marketplace.api';

type Message = {
  id: number;
  sender_user_id: string;
  sender_name: string;
  body: string;
  created_at: string;
};
type Discussion = {
  items: Message[];
  nextBefore: number | null;
  canSend: boolean;
  myReadId: number;
  otherReadId: number;
};

export function ProposalDiscussion({
  proposal,
  user,
  onChanged,
}: {
  proposal: Proposal;
  user: string;
  onChanged: () => Promise<void>;
}) {
  const [open, setOpen] = useState(
    () =>
      communityQueryId('proposal') === String(proposal.id) &&
      new URLSearchParams(window.location.search).get('discussion') === '1',
  );
  return (
    <div className="border-t border-line pt-3">
      <Button
        kind="secondary"
        size="sm"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? 'Ẩn trao đổi' : 'Trao đổi riêng'} ·{' '}
        {proposal.message_count ?? 0} tin
        {!!proposal.unread_messages && (
          <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs text-white">
            {proposal.unread_messages} chưa đọc
          </span>
        )}
      </Button>
      {open && (
        <DiscussionThread
          proposal={proposal}
          user={user}
          onChanged={onChanged}
        />
      )}
    </div>
  );
}

function DiscussionThread({
  proposal,
  user,
  onChanged,
}: {
  proposal: Proposal;
  user: string;
  onChanged: () => Promise<void>;
}) {
  const [before, setBefore] = useState<number | null>(null);
  const path = `community/requests/${proposal.request_id}/proposals/${proposal.id}/messages`;
  const resource = useCommunityResource<Discussion>(
    path + (before ? '?before=' + before : ''),
  );
  const [body, setBody] = useState('');
  const [clientId, setClientId] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [readError, setReadError] = useState('');
  const [visible, setVisible] = useState(false);
  const [atBottom, setAtBottom] = useState(true);
  const panel = useRef<HTMLElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const reading = useRef(0);
  const data = resource.data;
  const reload = resource.reload;

  useEffect(() => {
    let intersecting = false;
    const update = () =>
      setVisible(intersecting && document.visibilityState === 'visible');
    const observer = new IntersectionObserver((entries) => {
      intersecting = entries[0]?.isIntersecting ?? false;
      update();
    });
    if (panel.current) observer.observe(panel.current);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  useEffect(() => {
    if (before != null || !visible) return;
    const timer = window.setInterval(() => void reload(), 10000);
    return () => window.clearInterval(timer);
  }, [before, visible, reload]);
  useEffect(() => {
    if (before == null && atBottom && scroll.current)
      scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [data, before, atBottom]);
  useEffect(() => {
    const last = data?.items.at(-1)?.id;
    if (
      !data ||
      !last ||
      !visible ||
      !atBottom ||
      before != null ||
      data.myReadId >= last ||
      reading.current
    )
      return;
    reading.current = last;
    void communityRequest(path + '/read', user, { messageId: last }, 'PUT')
      .then(async () => {
        setReadError('');
        await onChanged();
      })
      .catch((error) => setReadError(errorMessage(error)))
      .finally(() => {
        reading.current = 0;
      });
  }, [data, visible, atBottom, before, path, user, onChanged]);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (busy || !body.trim()) return;
    setBusy(true);
    setError('');
    try {
      await communityRequest(path, user, { body, clientId }, 'POST');
      setBody('');
      setClientId(crypto.randomUUID());
      setBefore(null);
      setAtBottom(true);
      await resource.reload();
      await onChanged();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      ref={panel}
      aria-label={'Trao đổi với ' + proposal.team_name}
      className="mt-4 space-y-3 rounded-xl bg-panel p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">
          Khách hàng ↔ {proposal.team_name}
        </h4>
        <Button kind="ghost" size="sm" onClick={() => void resource.reload()}>
          Cập nhật trao đổi
        </Button>
      </div>
      <p className="text-xs text-muted">
        Chỉ khách hàng đăng yêu cầu và chủ đội xem được. Trao đổi giúp làm rõ
        yêu cầu; chi phí và kế hoạch chính thức được cập nhật trong đề xuất.
      </p>
      {resource.error ? (
        <div role="alert" className="text-sm text-danger">
          {resource.error}
          <Button kind="ghost" size="sm" onClick={() => void resource.reload()}>
            Thử lại
          </Button>
        </div>
      ) : !data ? (
        <p role="status">Đang tải trao đổi…</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {data.nextBefore && (
              <Button
                kind="ghost"
                size="sm"
                onClick={() => {
                  setBefore(data.nextBefore);
                  setAtBottom(true);
                }}
              >
                Tin nhắn cũ hơn
              </Button>
            )}
            {before != null && (
              <Button
                kind="secondary"
                size="sm"
                onClick={() => {
                  setBefore(null);
                  setAtBottom(true);
                }}
              >
                Về tin nhắn mới nhất
              </Button>
            )}
          </div>
          <div
            ref={scroll}
            className="max-h-80 space-y-3 overflow-y-auto pr-1"
            onScroll={(event) => {
              const box = event.currentTarget;
              setAtBottom(
                box.scrollHeight - box.scrollTop - box.clientHeight < 24,
              );
            }}
          >
            {!data.items.length && (
              <p className="rounded-xl bg-surface p-3 text-sm text-muted">
                Chưa có trao đổi. Hỏi về phạm vi, thời gian hoặc cách bàn giao
                trước khi chọn đội.
              </p>
            )}
            {data.items.map((message) => (
              <article
                key={message.id}
                className={
                  'max-w-[95%] rounded-xl border border-line bg-surface p-3 ' +
                  (message.sender_user_id === user ? 'ml-auto' : 'mr-auto')
                }
              >
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-muted">
                  <strong>
                    {message.sender_user_id === user
                      ? 'Bạn'
                      : message.sender_name}
                  </strong>
                  <time dateTime={message.created_at}>
                    {new Date(message.created_at).toLocaleString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">
                  {message.body}
                </p>
                {message.sender_user_id === user && (
                  <p className="mt-1 text-right text-xs text-muted">
                    {message.id <= data.otherReadId ? 'Đã đọc' : 'Đã gửi'}
                  </p>
                )}
              </article>
            ))}
          </div>
          {before == null && !atBottom && (
            <Button kind="ghost" size="sm" onClick={() => setAtBottom(true)}>
              Xem tin nhắn mới nhất
            </Button>
          )}
          {readError && (
            <p role="status" className="text-xs text-warning">
              Chưa cập nhật trạng thái đã đọc: {readError}
            </p>
          )}
          {data.canSend ? (
            <form
              className="space-y-2 border-t border-line pt-3"
              onSubmit={(event) => void send(event)}
            >
              <label className="block text-sm font-medium">
                Nội dung trao đổi
                <textarea
                  className={inputClass}
                  required
                  maxLength={2000}
                  rows={3}
                  disabled={busy}
                  value={body}
                  onChange={(event) => {
                    setBody(event.target.value);
                    setClientId(crypto.randomUUID());
                  }}
                  placeholder="Bạn muốn làm rõ điều gì về đề xuất này?"
                />
              </label>
              {error && (
                <p role="alert" className="text-sm text-danger">
                  {error}
                </p>
              )}
              <Button type="submit" loading={busy} disabled={!body.trim()}>
                Gửi trao đổi
              </Button>
            </form>
          ) : (
            <p className="border-t border-line pt-3 text-sm text-muted">
              Cuộc trao đổi được lưu để đối chiếu. Yêu cầu hoặc đề xuất đã dừng
              trao đổi; sau khi chọn đội, tiếp tục công việc trong dự án.
            </p>
          )}
        </>
      )}
    </section>
  );
}
