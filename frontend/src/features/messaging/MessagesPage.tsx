import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from 'react';
import type { SessionUser } from '../auth';
import {
  areaHref,
  subscribeToLocation,
  navigateTo,
  replaceTo,
} from '../../app/router/location';
import { Button } from '../../shared/ui/Button';
import { Modal } from '../../shared/ui/Modal';
import { TextField } from '../../shared/ui/TextField';
import { PageHeader } from '../../shared/ui/PageHeader';
import {
  communityRequest,
  errorMessage,
  inputClass,
} from '../community/community.api';
import {
  chatLaunch,
  chatQuery,
  kindLabel,
  useChatResource,
  type ChatHistory,
  type ChatList,
  type ChatSpaces,
  type ChatKind,
} from './messaging.api';
const path = (id: number) => areaHref('/messages?conversation=' + id);
const time = (value: string) =>
  new Date(value).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
const initials = (value: string) =>
  value
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => Array.from(part)[0] ?? '')
    .join('')
    .toLocaleUpperCase('vi-VN');
const dayLabel = (value: string) => {
  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Hôm nay';
  if (date.toDateString() === yesterday.toDateString()) return 'Hôm qua';
  return date.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  });
};

export function MessagesPage({ user }: { user: SessionUser }) {
  const search = useSyncExternalStore(
    subscribeToLocation,
    () => window.location.search,
  );
  const selected = chatQuery(search);
  const [page, setPage] = useState(0);
  const inbox = useChatResource<ChatList>('?page=' + page, user.id);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [drafts, setDrafts] = useState<
    Record<number, { body: string; clientId: string }>
  >({});
  const reloadInbox = inbox.reload;
  useEffect(() => {
    const launch = chatLaunch(search);
    if (!launch) return;
    let active = true;
    void communityRequest<number>('community/chat', user.id, launch, 'POST')
      .then((id) => {
        if (active) {
          replaceTo(path(id));
          void reloadInbox();
        }
      })
      .catch((error) => {
        if (active) setError(errorMessage(error));
      });
    return () => {
      active = false;
    };
  }, [search, user.id, reloadInbox]);
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <PageHeader
        title="Tin nhắn"
        description="Trao đổi với đồng đội và khách hàng trong cùng một nơi."
        actions={
          <Button icon="plus" onClick={() => setCreating(true)}>
            Cuộc trò chuyện mới
          </Button>
        }
      />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="grid min-w-0 overflow-hidden rounded-3xl border border-line bg-surface shadow-sm md:grid-cols-[320px_minmax(0,1fr)]">
        <aside
          aria-label="Danh sách cuộc trò chuyện"
          className={
            'min-w-0 border-line md:border-r ' +
            (selected ? 'hidden md:block' : '')
          }
        >
          <div className="border-b border-line bg-panel/50 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Tin nhắn của bạn</h2>
                <p className="mt-1 text-xs text-muted">
                  Trao đổi trong nhóm và dự án
                </p>
              </div>
              {(inbox.data?.unreadCount ?? 0) > 0 && (
                <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-white">
                  {inbox.data?.unreadCount} mới
                </span>
              )}
            </div>
          </div>
          {inbox.error && (
            <div role="alert" className="p-4 text-sm text-danger">
              {inbox.error}
              <Button kind="ghost" onClick={() => void inbox.reload()}>
                Thử lại
              </Button>
            </div>
          )}
          {!inbox.data && !inbox.error && (
            <p role="status" className="p-4 text-sm text-muted">
              Đang tải cuộc trò chuyện…
            </p>
          )}
          <div className="max-h-[65dvh] overflow-y-auto p-2 md:max-h-[680px]">
            {inbox.data?.items.map((room) => (
              <a
                key={room.id}
                href={path(room.id)}
                onClick={(event) => {
                  if (
                    event.button === 0 &&
                    !event.metaKey &&
                    !event.ctrlKey &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();
                    navigateTo(path(room.id));
                  }
                }}
                aria-current={selected === room.id ? 'page' : undefined}
                className={
                  'mb-1 flex gap-3 rounded-2xl p-3 transition hover:bg-field ' +
                  (selected === room.id ? 'bg-tint ring-1 ring-accent/15' : '')
                }
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent/10 text-xs font-bold text-accent">
                  {initials(room.title)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <strong className="truncate text-sm">{room.title}</strong>
                    {room.lastMessage && (
                      <time
                        className="shrink-0 text-[10px] text-muted"
                        dateTime={room.lastMessage.created_at}
                      >
                        {time(room.lastMessage.created_at)}
                      </time>
                    )}
                  </span>
                  <span className="mt-1 block text-[11px] text-accent">
                    {kindLabel[room.kind]}
                  </span>
                  <span className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-muted">
                      {room.lastMessage
                        ? (room.lastMessage.sender_user_id === user.id
                            ? 'Bạn: '
                            : room.lastMessage.sender_name + ': ') +
                          room.lastMessage.body
                        : 'Bắt đầu cuộc trò chuyện'}
                    </span>
                    {room.unread > 0 && (
                      <span
                        aria-label={room.unread + ' tin chưa đọc'}
                        className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-[10px] font-semibold text-white"
                      >
                        {room.unread > 9 ? '9+' : room.unread}
                      </span>
                    )}
                  </span>
                </span>
              </a>
            ))}
            {inbox.data && !inbox.data.items.length && (
              <div className="p-5 text-sm text-muted">
                Chưa có cuộc trò chuyện. Tìm một thành viên hoặc mở phòng đội,
                dự án để bắt đầu.
              </div>
            )}
          </div>
          {(page > 0 || inbox.data?.hasMore) && (
            <div className="flex justify-between p-3">
              <Button
                kind="ghost"
                size="sm"
                disabled={!page}
                onClick={() => setPage((p) => p - 1)}
              >
                Trước
              </Button>
              <Button
                kind="ghost"
                size="sm"
                disabled={!inbox.data?.hasMore}
                onClick={() => setPage((p) => p + 1)}
              >
                Tiếp
              </Button>
            </div>
          )}
        </aside>
        {selected ? (
          <Thread
            key={user.id + '/' + selected}
            id={selected}
            user={user.id}
            draft={drafts[selected]}
            onDraft={(value) =>
              setDrafts((previous) => {
                const next = { ...previous };
                if (value) next[selected] = value;
                else delete next[selected];
                return next;
              })
            }
            onChanged={inbox.reload}
          />
        ) : (
          <div className="hidden min-h-[550px] items-center justify-center p-8 text-center md:flex">
            <div>
              <h2 className="text-xl font-semibold">
                Kết nối để cùng làm việc
              </h2>
              <p className="mt-2 max-w-sm text-sm text-muted">
                Chọn một cuộc trò chuyện hoặc bắt đầu trao đổi với thành viên,
                đội và khách hàng của dự án.
              </p>
              <Button className="mt-5" onClick={() => setCreating(true)}>
                Bắt đầu trò chuyện
              </Button>
            </div>
          </div>
        )}
      </div>
      {creating && (
        <NewConversation
          user={user.id}
          onClose={() => setCreating(false)}
          onOpen={(id) => {
            setCreating(false);
            setPage(0);
            navigateTo(path(id));
            void reloadInbox();
          }}
        />
      )}
    </div>
  );
}
function NewConversation({
  user,
  onClose,
  onOpen,
}: {
  user: string;
  onClose: () => void;
  onOpen: (id: number) => void;
}) {
  const spaces = useChatResource<ChatSpaces>('/spaces', user, 60000);
  const [search, setSearch] = useState('');
  const [people, setPeople] = useState<
    { id: string; fullName: string }[] | null
  >(null);
  const [busy, setBusy] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const searchSequence = useRef(0);
  async function find(event: FormEvent) {
    event.preventDefault();
    const revision = ++searchSequence.current;
    setSearching(true);
    setError('');
    try {
      const results = await communityRequest<
        { id: string; fullName: string }[]
      >(
        'community/chat/people?search=' + encodeURIComponent(search.trim()),
        user,
      );
      if (searchSequence.current === revision) setPeople(results);
    } catch (error) {
      if (searchSequence.current === revision) setError(errorMessage(error));
    } finally {
      if (searchSequence.current === revision) setSearching(false);
    }
  }
  async function open(kind: ChatKind, target: string) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      onOpen(
        await communityRequest<number>(
          'community/chat',
          user,
          { kind, target },
          'POST',
        ),
      );
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      open
      onClose={busy ? () => {} : onClose}
      title="Cuộc trò chuyện mới"
      description="Tìm tài khoản trong TaskNest hoặc mở phòng thuộc đội và dự án bạn tham gia."
      maxWidth="xl"
    >
      <form
        onSubmit={(event) => void find(event)}
        className="flex items-end gap-2"
      >
        <div className="min-w-0 flex-1">
          <TextField
            label="Tìm thành viên"
            value={search}
            minLength={2}
            maxLength={100}
            placeholder="Tên hoặc email tài khoản"
            onChange={(event) => {
              searchSequence.current++;
              setSearch(event.target.value);
              setPeople(null);
              setSearching(false);
            }}
          />
        </div>
        <Button
          type="submit"
          loading={searching}
          disabled={busy || search.trim().length < 2}
        >
          Tìm kiếm
        </Button>
      </form>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      {people && (
        <div className="mt-4 space-y-2">
          {people.length ? (
            people.map((person) => (
              <button
                disabled={busy}
                key={person.id}
                onClick={() => void open('DIRECT', person.id)}
                className="block w-full rounded-xl border border-line p-3 text-left text-sm hover:bg-tint disabled:opacity-50"
              >
                {person.fullName}
                <span className="float-right text-xs text-accent">
                  Nhắn tin →
                </span>
              </button>
            ))
          ) : (
            <p className="text-sm text-muted">
              Không tìm thấy tài khoản phù hợp.
            </p>
          )}
        </div>
      )}
      {spaces.error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {spaces.error}
        </p>
      )}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {(['teams', 'projects'] as const).map((kind) => (
          <section key={kind}>
            <h3 className="mb-2 text-sm font-semibold">
              {kind === 'teams' ? 'Đội của bạn' : 'Dự án của bạn'}
            </h3>
            <div className="max-h-60 space-y-2 overflow-y-auto">
              {spaces.data?.[kind].map((space) => (
                <button
                  disabled={busy}
                  key={space.id}
                  onClick={() =>
                    void open(
                      kind === 'teams' ? 'TEAM' : 'PROJECT',
                      String(space.id),
                    )
                  }
                  className="block w-full break-words rounded-xl border border-line p-3 text-left text-sm hover:bg-tint disabled:opacity-50"
                >
                  {space.name}
                </button>
              ))}
              {spaces.data && !spaces.data[kind].length && (
                <p className="text-xs text-muted">
                  Chưa có {kind === 'teams' ? 'đội' : 'dự án'} phù hợp.
                </p>
              )}
            </div>
          </section>
        ))}
      </div>
    </Modal>
  );
}
function Thread({
  id,
  user,
  draft,
  onDraft,
  onChanged,
}: {
  id: number;
  user: string;
  draft?: { body: string; clientId: string };
  onDraft: (value?: { body: string; clientId: string }) => void;
  onChanged: () => Promise<void>;
}) {
  const [before, setBefore] = useState<number | null>(null);
  const resource = useChatResource<ChatHistory>(
    '/' + id + (before ? '?before=' + before : ''),
    user,
    8000,
  );
  const data = resource.data;
  const [body, setBody] = useState(draft?.body ?? '');
  const clientId = useRef(draft?.clientId ?? crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [readError, setReadError] = useState('');
  const [atBottom, setAtBottom] = useState(true);
  const [visible, setVisible] = useState(!document.hidden);
  const [participants, setParticipants] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const reading = useRef(0);
  const lastRead = useRef(0);
  const latestOwnMessage = data?.items
    .slice()
    .reverse()
    .find((item) => item.sender_user_id === user);
  useEffect(() => {
    const change = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, []);
  useEffect(() => {
    if (atBottom && scroll.current)
      scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [data, atBottom]);
  useEffect(() => {
    const latest = data?.items.at(-1)?.id;
    if (
      !latest ||
      !visible ||
      !atBottom ||
      before ||
      reading.current ||
      latest <= Math.max(data?.myReadId ?? 0, lastRead.current)
    )
      return;
    reading.current = latest;
    void communityRequest(
      'community/chat/' + id + '/read',
      user,
      { messageId: latest },
      'PUT',
    )
      .then(async () => {
        lastRead.current = latest;
        window.dispatchEvent(new Event('tasknest:chat-read'));
        setReadError('');
        await onChanged();
      })
      .catch((error) => setReadError(errorMessage(error)))
      .finally(() => {
        reading.current = 0;
      });
  }, [data, visible, atBottom, before, id, user, onChanged]);
  async function send(event: FormEvent) {
    event.preventDefault();
    if (busy || !body.trim() || !data?.canSend) return;
    setBusy(true);
    setError('');
    try {
      await communityRequest(
        'community/chat/' + id + '/messages',
        user,
        { body, clientId: clientId.current },
        'POST',
      );
      setBody('');
      clientId.current = crypto.randomUUID();
      onDraft();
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
  async function block() {
    if (!data || busy) return;
    setBusy(true);
    setError('');
    try {
      await communityRequest(
        'community/chat/' + id + '/block',
        user,
        { blocked: !data.myBlocked },
        'PUT',
      );
      await resource.reload();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      aria-label="Nội dung cuộc trò chuyện"
      className="flex h-[72dvh] min-h-[480px] min-w-0 flex-col md:h-[680px]"
    >
      <header className="shrink-0 border-b border-line bg-surface p-4 md:px-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent/10 text-sm font-bold text-accent">
              {initials(data?.title ?? 'TN')}
            </span>
            <div className="min-w-0">
            <a
              href={areaHref("/messages")}
              onClick={(event) => {
                event.preventDefault();
                navigateTo('/messages');
              }}
              className="mb-2 block text-xs text-accent md:hidden"
            >
              ← Cuộc trò chuyện
            </a>
            <h2 className="truncate font-semibold">
              {data?.title ?? 'Cuộc trò chuyện'}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {data ? kindLabel[data.kind] : 'Đang tải…'}
            </p>
            </div>
          </div>
          <Button kind="ghost" size="sm" onClick={() => void resource.reload()}>
            Cập nhật
          </Button>
        </div>
        {data && (
          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            <button
              className="text-accent"
              onClick={() => setParticipants((v) => !v)}
            >
              {data.participants.length} người tham gia
            </button>
            {data.projectId && (
              <a href={'/projects/' + data.projectId} className="text-accent">
                Mở dự án ↗
              </a>
            )}
            {data.teamId && (
              <a href={'/teams/' + data.teamId} className="text-accent">
                Hồ sơ đội ↗
              </a>
            )}
            {data.peerId && (
              <a href={'/members/' + data.peerId} className="text-accent">
                Hồ sơ thành viên ↗
              </a>
            )}
            {data.kind === 'DIRECT' && (
              <button
                disabled={busy}
                onClick={() => void block()}
                className="ml-auto text-muted"
              >
                {data.myBlocked ? 'Bỏ chặn' : 'Chặn tin nhắn'}
              </button>
            )}
          </div>
        )}
        {participants && data && (
          <ul className="mt-3 max-h-28 overflow-y-auto text-xs text-muted">
            {data.participants.map((p) => (
              <li key={p.userId} className="py-1">
                {p.name}
                {p.userId === user ? ' (Bạn)' : ''}
              </li>
            ))}
          </ul>
        )}
        {data && (
          <p className="mt-2 text-[11px] text-muted">
            {data.kind === 'TEAM'
              ? 'Chỉ thành viên hiện tại của đội được xem.'
              : data.kind === 'PROJECT'
                ? 'Thành viên dự án và khách hàng đã xác nhận hợp tác được xem.'
                : 'Chỉ hai tài khoản trong cuộc trò chuyện được xem.'}
          </p>
        )}
      </header>
      {resource.error && (
        <div
          role="alert"
          className="border-b border-line p-3 text-sm text-danger"
        >
          {resource.error}
        </div>
      )}
      <div
        ref={scroll}
        onScroll={(event) => {
          const box = event.currentTarget;
          setAtBottom(box.scrollHeight - box.scrollTop - box.clientHeight < 30);
        }}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-panel/30 px-4 py-5 md:px-7"
        aria-label="Lịch sử tin nhắn"
      >
        {before && (
          <Button
            kind="secondary"
            size="sm"
            onClick={() => {
              setBefore(null);
              setAtBottom(true);
            }}
          >
            Về tin mới nhất
          </Button>
        )}
        {data?.nextBefore && (
          <Button
            kind="ghost"
            size="sm"
            onClick={() => {
              setBefore(data.nextBefore);
              setAtBottom(false);
              if (scroll.current) scroll.current.scrollTop = 0;
            }}
          >
            Tin nhắn cũ hơn
          </Button>
        )}
        {!data && !resource.error && (
          <p role="status" className="text-sm text-muted">
            Đang tải tin nhắn…
          </p>
        )}
        {data && !data.items.length && (
          <p className="py-8 text-center text-sm text-muted">
            Chưa có tin nhắn. Gửi lời chào để bắt đầu trao đổi.
          </p>
        )}
        {data?.items.map((message, index) => {
          const own = message.sender_user_id === user;
          const previous = data.items[index - 1];
          const showDay = !previous || dayLabel(previous.created_at) !== dayLabel(message.created_at);
          const otherParticipants = data.participants.length - 1;
          const read = data.participants.filter(
            (p) => p.userId !== user && p.readId >= message.id,
          );
          return (
            <div key={message.id}>
              {showDay && (
                <div className="my-4 flex items-center gap-3" aria-label={dayLabel(message.created_at)}>
                  <span className="h-px flex-1 bg-line" />
                  <span className="rounded-full bg-surface px-3 py-1 text-[10px] font-medium text-muted shadow-sm">
                    {dayLabel(message.created_at)}
                  </span>
                  <span className="h-px flex-1 bg-line" />
                </div>
              )}
              <article
                className={
                  'w-fit max-w-[88%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[75%] ' +
                  (own
                    ? 'ml-auto rounded-br-md bg-accent text-on-accent'
                    : 'mr-auto rounded-bl-md border border-line bg-surface text-ink')
                }
              >
                {!own && (
                  <strong className="mb-1 block text-[11px] font-semibold text-accent">
                    {message.sender_name}
                  </strong>
                )}
                <p className="whitespace-pre-wrap break-words text-sm leading-6 [overflow-wrap:anywhere]">
                  {message.body}
                </p>
                <div className={'mt-1.5 flex items-center gap-2 text-[10px] ' + (own ? 'justify-end text-on-accent/75' : 'text-muted')}>
                  <time dateTime={message.created_at}>{time(message.created_at)}</time>
                  {own && !before && latestOwnMessage?.id === message.id && (
                    <span aria-live="polite" className="font-medium">
                      {read.length
                        ? data.kind === 'DIRECT'
                          ? '· Đã xem'
                          : read.length >= otherParticipants
                            ? '· Mọi người đã xem'
                            : '· ' + read.length + '/' + otherParticipants + ' đã xem'
                        : '· Đã gửi'}
                    </span>
                  )}
                </div>
              </article>
            </div>
          );
        })}
      </div>
      {!atBottom && !before && (
        <Button kind="ghost" size="sm" onClick={() => setAtBottom(true)}>
          Về tin nhắn mới nhất ↓
        </Button>
      )}
      {readError && (
        <p role="status" className="px-4 text-xs text-warning">
          Chưa cập nhật trạng thái đã đọc: {readError}
        </p>
      )}
      {error && (
        <p role="alert" className="px-4 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      {data?.canSend && !resource.error ? (
        <form
          className="shrink-0 border-t border-line bg-surface p-3 md:p-5"
          onSubmit={(event) => void send(event)}
        >
          <label className="sr-only" htmlFor={'chat-compose-' + id}>
            Tin nhắn
          </label>
          <div className="flex items-end gap-2 rounded-2xl border border-line bg-panel/40 p-2 focus-within:border-accent/50 focus-within:ring-2 focus-within:ring-accent/10">
            <textarea
              id={'chat-compose-' + id}
              className={inputClass + ' min-h-11 max-h-36 flex-1 resize-y border-0 bg-transparent px-3 py-2 shadow-none focus:border-transparent focus:ring-0'}
              rows={1}
              maxLength={4000}
              disabled={busy}
              value={body}
              onChange={(event) => {
                const value = event.target.value;
                setBody(value);
                clientId.current = crypto.randomUUID();
                onDraft({ body: value, clientId: clientId.current });
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  if (body.trim() && !busy) event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Soạn tin nhắn… (Enter để gửi, Shift + Enter xuống dòng)"
            />
            <Button
              type="submit"
              loading={busy}
              disabled={!body.trim()}
              className="size-11 min-h-11 rounded-xl px-0"
              aria-label="Gửi tin nhắn"
              title="Gửi tin nhắn"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="m4 4 17 8-17 8 3-8-3-8Z" />
                <path d="M7 12h14" />
              </svg>
            </Button>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 px-1">
            <p className="text-[10px] text-muted">
              Tin nhắn của bạn chỉ hiển thị với người có quyền trong cuộc trò chuyện.
            </p>
            <p className="shrink-0 text-[10px] text-muted">{body.length}/4000</p>
          </div>
        </form>
      ) : (
        data && (
          <p className="shrink-0 border-t border-line p-4 text-sm text-muted">
            {data.myBlocked
              ? 'Bạn đã chặn tin nhắn riêng từ tài khoản này.'
              : resource.error
                ? 'Tạm dừng gửi tin cho đến khi xác nhận lại quyền truy cập.'
                : 'Cuộc trò chuyện đang chỉ đọc hoặc không thể nhận tin nhắn mới.'}
          </p>
        )
      )}
    </section>
  );
}
