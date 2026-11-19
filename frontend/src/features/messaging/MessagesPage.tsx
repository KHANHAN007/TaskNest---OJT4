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
import { Avatar } from '../../shared/ui/Avatar';
import { Icon } from '../../shared/ui/Icon';
import {
  communityRequest,
  errorMessage,
  inputClass,
} from '../community/community.api';
import {
  chatLaunch,
  chatMessagePreview,
  chatSearchPath,
  chatQuery,
  filterConversations,
  kindLabel,
  useChatResource,
  type ChatHistory,
  type ChatList,
  type ChatMessage,
  type ChatSpaces,
  type ChatKind,
} from './messaging.api';
import { ChatComposer } from './ChatComposer';
import { ChatMessageImage } from './ChatMessageImage';
import { ChatInboxTime, ChatTimeline } from './ChatTimeline';
import { chatReceipt } from './chat-receipts';
import { useChatComposerState } from './chat-drafts';
const path = (id: number) => areaHref('/messages?conversation=' + id);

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
  const [conversationFilter, setConversationFilter] = useState('');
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
  const conversations = filterConversations(
    inbox.data?.items ?? [],
    conversationFilter,
  );
  const now = new Date();
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        eyebrow="TRAO ĐỔI"
        title="Tin nhắn"
        description="Giữ liên lạc với đội ngũ và khách hàng trong từng cuộc trò chuyện."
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
      <div className="grid min-h-[min(720px,calc(100dvh-15rem))] min-w-0 overflow-hidden rounded-[1.5rem] border border-line bg-surface shadow-sm md:grid-cols-[320px_minmax(0,1fr)]">
        <aside
          aria-label="Danh sách cuộc trò chuyện"
          className={
            'min-w-0 border-line bg-panel/35 md:border-r ' +
            (selected ? 'hidden md:block' : '')
          }
        >
          <div className="border-b border-line bg-surface p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold tracking-tight">Tin nhắn gần đây</h2>
                <p className="mt-1 text-xs text-muted">
                  Chọn một cuộc trò chuyện để tiếp tục.
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-accent/15 bg-tint px-2.5 py-1 text-[11px] font-semibold text-accent">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                {inbox.data?.unreadCount ?? 0} chưa đọc
              </span>
            </div>
            <label className="sr-only" htmlFor="conversation-filter">
              Lọc cuộc trò chuyện đang tải
            </label>
            <div className="relative mt-4">
              <input
                id="conversation-filter"
                type="search"
                value={conversationFilter}
                onChange={(event) => setConversationFilter(event.target.value)}
                placeholder="Tìm cuộc trò chuyện…"
                className={inputClass + ' pl-10'}
              />
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                <Icon name="search" size={16} />
              </span>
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
          <div className="max-h-[58dvh] overflow-y-auto p-2 md:max-h-[calc(min(720px,100dvh-15rem)-112px)]">
            {conversations.map((room) => (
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
                  'group relative mb-1 flex items-center gap-3 rounded-2xl border border-transparent p-3 transition hover:bg-surface hover:shadow-sm focus-visible:outline-2 focus-visible:outline-accent ' +
                  (selected === room.id ? 'border-accent/15 bg-surface shadow-sm before:absolute before:bottom-3 before:left-0 before:top-3 before:w-1 before:rounded-full before:bg-accent' : '')
                }
              >
                <Avatar name={room.title} tone={room.kind === 'DIRECT' ? 'blue' : room.kind === 'PROJECT' ? 'purple' : 'neutral'} className="size-10 text-xs" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <strong className="truncate text-sm">{room.title}</strong>
                    <ChatInboxTime value={room.lastMessage?.created_at} now={now} />
                  </span>
                  <span className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate text-[10px] font-medium uppercase tracking-wide text-accent/80">
                      {kindLabel[room.kind]}
                    </span>
                    {room.unread > 0 && (
                      <span
                        aria-label={room.unread + ' tin chưa đọc'}
                        className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-[10px] font-bold text-on-accent shadow-sm"
                      >
                        {room.unread > 9 ? '9+' : room.unread}
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block truncate text-xs text-muted">
                    {room.lastMessage
                      ? (room.lastMessage.sender_user_id === user.id
                          ? 'Bạn: '
                          : room.lastMessage.sender_name + ': ') +
                        chatMessagePreview(room.lastMessage)
                      : 'Bắt đầu cuộc trò chuyện'}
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
            {inbox.data?.items.length && !conversations.length ? (
              <div className="p-5 text-sm text-muted">
                Không tìm thấy cuộc trò chuyện phù hợp.
              </div>
            ) : null}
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
            onChanged={inbox.reload}
          />
        ) : (
          <div className="relative hidden min-h-[550px] items-center justify-center overflow-hidden bg-gradient-to-br from-surface via-surface to-tint/70 p-8 text-center md:flex">
            <span aria-hidden="true" className="absolute -right-16 -top-20 size-72 rounded-full bg-accent/5 blur-3xl" />
            <span aria-hidden="true" className="absolute -bottom-24 -left-12 size-64 rounded-full bg-review/10 blur-3xl" />
            <div className="relative max-w-md">
              <span className="mx-auto grid size-20 place-items-center rounded-[1.75rem] border border-accent/15 bg-surface text-accent shadow-lg shadow-accent/10">
                <Icon name="message" size={34} />
              </span>
              <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-accent">TaskNest Chat</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                Công việc bắt đầu từ một cuộc trò chuyện
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted">
                Trao đổi với thành viên, phối hợp cùng đội ngũ và thống nhất
                công việc với khách hàng ngay trong TaskNest.
              </p>
              <Button className="mt-6" icon="plus" onClick={() => setCreating(true)}>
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
  onChanged,
}: {
  id: number;
  user: string;
  onChanged: () => Promise<void>;
}) {
  const [before, setBefore] = useState<number | null>(null);
  const [around, setAround] = useState<number | null>(null);
  const resource = useChatResource<ChatHistory>(
    '/' + id + (around ? '?around=' + around : before ? '?before=' + before : ''),
    user,
    8000,
  );
  const data = resource.data;
  const unreadAfterId = resource.initialData?.myReadId ?? data?.myReadId;
  const { sending } = useChatComposerState(user, id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [readError, setReadError] = useState('');
  const [atBottom, setAtBottom] = useState(true);
  const [visible, setVisible] = useState(!document.hidden);
  const [participants, setParticipants] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [highlightMessageId, setHighlightMessageId] = useState<number>();
  const search = useChatResource<ChatMessage[]>(
    searchOpen && debouncedSearch.length >= 2
      ? chatSearchPath(id, debouncedSearch)
      : null,
    user,
    60000,
  );
  const scroll = useRef<HTMLDivElement>(null);
  const reading = useRef(0);
  const lastRead = useRef(0);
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
    const timer = window.setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);
  useEffect(() => {
    if (!highlightMessageId || !data?.items.some((message) => message.id === highlightMessageId)) return;
    scroll.current?.querySelector('#chat-message-' + highlightMessageId)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [data, highlightMessageId]);
  useEffect(() => {
    const latest = data?.items.at(-1)?.id;
    if (
      !latest ||
      !visible ||
      !atBottom ||
      before ||
      around ||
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
  }, [data, visible, atBottom, before, around, id, user, onChanged]);
  async function block() {
    if (!data || busy || sending) return;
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
      className="flex h-[74dvh] min-h-[500px] min-w-0 flex-col md:h-[min(720px,calc(100dvh-15rem))]"
    >
      <header className="shrink-0 border-b border-line bg-surface p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={data?.title ?? 'Cuộc trò chuyện'} tone={data?.kind === 'PROJECT' ? 'purple' : 'blue'} className="hidden size-11 text-sm sm:inline-flex" />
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
            <h2 className="break-words text-base font-semibold tracking-tight">
              {data?.title ?? 'Cuộc trò chuyện'}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
              {data ? kindLabel[data.kind] : 'Đang tải…'}
            </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button kind={searchOpen ? 'secondary' : 'ghost'} size="sm" icon="search" aria-label="Tìm trong cuộc trò chuyện" title="Tìm tin nhắn" onClick={() => setSearchOpen((open) => !open)} />
            <Button kind="ghost" size="sm" onClick={() => void resource.reload()}>
              Cập nhật
            </Button>
          </div>
        </div>
        {data && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3 text-xs">
            <button
              className="rounded-full border border-line bg-panel px-3 py-1.5 font-medium text-muted transition hover:border-accent/30 hover:text-accent"
              onClick={() => setParticipants((v) => !v)}
            >
              {data.participants.length} người tham gia
            </button>
            {data.projectId && (
              <a href={'/projects/' + data.projectId} className="rounded-full border border-line bg-panel px-3 py-1.5 font-medium text-accent transition hover:border-accent/30">
                Mở dự án ↗
              </a>
            )}
            {data.teamId && (
              <a href={'/teams/' + data.teamId} className="rounded-full border border-line bg-panel px-3 py-1.5 font-medium text-accent transition hover:border-accent/30">
                Hồ sơ đội ↗
              </a>
            )}
            {data.peerId && (
              <a href={'/members/' + data.peerId} className="rounded-full border border-line bg-panel px-3 py-1.5 font-medium text-accent transition hover:border-accent/30">
                Hồ sơ thành viên ↗
              </a>
            )}
            {data.kind === 'DIRECT' && (
              <button
                disabled={busy || sending}
                onClick={() => void block()}
                className="ml-auto rounded-full px-3 py-1.5 font-medium text-muted transition hover:bg-danger-soft hover:text-danger"
              >
                {data.myBlocked ? 'Bỏ chặn' : 'Chặn tin nhắn'}
              </button>
            )}
          </div>
        )}
        {participants && data && (
          <ul className="mt-3 max-h-28 overflow-y-auto rounded-xl border border-line bg-panel p-3 text-xs text-muted">
            {data.participants.map((p) => (
              <li key={p.userId} className="py-1">
                {p.name}
                {p.userId === user ? ' (Bạn)' : ''}
              </li>
            ))}
          </ul>
        )}
        {data && (
          <p className="mt-3 rounded-lg bg-panel/60 px-3 py-2 text-[11px] leading-5 text-muted">
            {data.kind === 'TEAM'
              ? 'Chỉ thành viên hiện tại của đội được xem.'
              : data.kind === 'PROJECT'
                ? 'Thành viên dự án và khách hàng đã xác nhận hợp tác được xem.'
                : 'Chỉ hai tài khoản trong cuộc trò chuyện được xem.'}
          </p>
        )}
      </header>
      {searchOpen && (
        <section aria-label="Tìm tin nhắn trong cuộc trò chuyện" className="shrink-0 border-b border-line bg-panel/50 p-3 sm:px-5">
          <label htmlFor="chat-message-search" className="sr-only">Tìm tin nhắn</label>
          <input
            id="chat-message-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Tìm nội dung tin nhắn…"
            className={inputClass + ' w-full'}
            autoFocus
          />
          {searchQuery.trim().length < 2 ? (
            <p className="mt-2 text-xs text-muted">Nhập ít nhất 2 ký tự để tìm trong cuộc trò chuyện này.</p>
          ) : search.error ? (
            <p role="alert" className="mt-2 text-xs text-danger">{search.error}</p>
          ) : !search.data ? (
            <p role="status" className="mt-2 text-xs text-muted">Đang tìm…</p>
          ) : search.data.length === 0 ? (
            <p role="status" className="mt-2 text-xs text-muted">Không tìm thấy tin nhắn phù hợp.</p>
          ) : (
            <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto" aria-label="Kết quả tìm kiếm">
              {search.data.map((message) => (
                <li key={message.id}>
                  <button
                    type="button"
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-left transition hover:border-accent/30 hover:bg-tint focus-visible:outline-2 focus-visible:outline-accent"
                    onClick={() => {
                      setHighlightMessageId(message.id);
                      setAround(message.id);
                      setBefore(null);
                      setAtBottom(false);
                      setSearchOpen(false);
                    }}
                  >
                    <span className="flex items-center justify-between gap-2 text-[11px] font-semibold text-muted">
                      <span className="truncate">{message.sender_name}</span>
                      <ChatInboxTime value={message.created_at} now={new Date()} />
                    </span>
                    <span className="mt-1 block line-clamp-2 whitespace-pre-wrap break-words text-sm text-ink">{message.body || 'Đã gửi ảnh'}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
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
        className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-gradient-to-b from-panel/50 to-surface p-3 sm:p-5"
        aria-label="Lịch sử tin nhắn"
      >
        {(before || around) && (
          <Button
            kind="secondary"
            size="sm"
            onClick={() => {
              setAround(null);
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
              setAround(null);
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
        {data && (
          <ChatTimeline
            messages={data.items}
            userId={user}
            unreadAfterId={!before && !around ? unreadAfterId : undefined}
            highlightMessageId={highlightMessageId}
            renderMessage={(message, own) => {
              const receipt = own ? chatReceipt(message.id, user, data.participants) : undefined;
              return (
                <article className={'w-fit max-w-full space-y-1 rounded-2xl px-3.5 py-2.5 shadow-sm ' + (own ? 'rounded-br-md bg-accent text-on-accent' : 'rounded-bl-md border border-line bg-surface text-ink')}>
                  <strong className={'block break-words text-[11px] ' + (own ? 'text-on-accent/80' : 'text-muted')}>
                    {own ? 'Bạn' : message.sender_name}
                  </strong>
                  {message.body && (
                    <p className="whitespace-pre-wrap text-sm leading-6 [overflow-wrap:anywhere]">
                      {message.body}
                    </p>
                  )}
                  {!!message.has_image && (
                    <ChatMessageImage conversationId={id} messageId={message.id} userId={user} />
                  )}
                  {receipt && (
                    <p className={'flex items-center justify-end gap-1 text-right text-[10px] font-medium ' + (own ? 'text-on-accent/80' : 'text-muted')}>
                      {receipt.status === 'seen' && <Icon name="check" size={12} />}
                      {receipt.status === 'seen'
                        ? data.kind === 'DIRECT' || receipt.recipients <= 1
                          ? 'Đã xem'
                          : `Đã xem · ${receipt.seenBy}/${receipt.recipients}`
                        : 'Đã gửi'}
                    </p>
                  )}
                </article>
              );
            }}
          />
        )}
      </div>
      {!atBottom && !before && !around && (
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
        <ChatComposer
          conversationId={id}
          userId={user}
          disabled={busy}
          onSent={() => {
            setAround(null);
            setBefore(null);
            setAtBottom(true);
          }}
        />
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
