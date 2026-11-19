import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '../auth';
import { areaHref } from '../../app/router/location';
import { Avatar } from '../../shared/ui/Avatar';
import { Icon } from '../../shared/ui/Icon';
import { communityRequest } from '../community/community.api';
import { ChatComposer } from './ChatComposer';
import { ChatMessageImage } from './ChatMessageImage';
import { ChatInboxTime, ChatTimeline } from './ChatTimeline';
import { chatReceipt } from './chat-receipts';
import {
  chatMessagePreview,
  kindLabel,
  useChatResource,
  type ChatHistory,
  type ChatList,
  type Conversation,
} from './messaging.api';

const launcherClass = 'fixed bottom-20 right-5 z-30 grid size-12 place-items-center rounded-full border border-accent/20 bg-accent text-on-accent shadow-lg hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent';
const headerActionClass = 'inline-flex min-h-9 items-center justify-center rounded-lg px-2 text-xs font-semibold text-accent hover:bg-tint focus-visible:outline-2 focus-visible:outline-accent';

export function ChatLauncher({
  guest = false,
  unreadCount = 0,
}: {
  guest?: boolean;
  unreadCount?: number;
}) {
  const session = useSession();
  if (session.status === 'authenticated' && session.user.emailVerified) {
    return <SignedInLauncher key={session.user.id} user={session.user.id} unreadCount={unreadCount} />;
  }
  return guest ? (
    <a
      href={'/login?returnTo=' + encodeURIComponent(areaHref('/messages'))}
      aria-label="Đăng nhập để nhắn tin"
      title="Đăng nhập để nhắn tin"
      className={launcherClass}
    >
      <Icon name="message" size={23} />
    </a>
  ) : null;
}

function SignedInLauncher({ user, unreadCount }: { user: string; unreadCount: number }) {
  const [open, setOpen] = useState(false);
  const [room, setRoom] = useState<Conversation>();
  const launcher = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const inbox = useChatResource<ChatList>(open && !room ? '?page=0' : null, user, 15000);
  const fullHref = areaHref(room ? '/messages?conversation=' + room.id : '/messages');
  const now = new Date();

  useEffect(() => {
    if (open) heading.current?.focus();
  }, [open, room?.id]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  return (
    <>
      <button
        ref={launcher}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={open ? 'Thu gọn tin nhắn' : unreadCount ? 'Tin nhắn · ' + unreadCount + ' chưa đọc' : 'Tin nhắn'}
        aria-expanded={open}
        aria-controls={open ? 'quick-chat' : undefined}
        title={open ? 'Thu gọn tin nhắn' : 'Tin nhắn'}
        className={launcherClass}
      >
        <Icon name={open ? 'close' : 'message'} size={23} />
        {unreadCount > 0 && (
          <span aria-hidden="true" className="absolute -right-1 -top-1 min-w-5 rounded-full border-2 border-surface bg-danger px-1 text-center text-[10px] font-bold leading-5 text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <section
          id="quick-chat"
          aria-label="Cửa sổ tin nhắn"
          onKeyDown={(event) => {
            if (
              event.key === 'Escape' &&
              !event.defaultPrevented &&
              !document.querySelector('dialog[open]')
            ) {
              event.stopPropagation();
              close();
            }
          }}
          className="fixed bottom-[8.5rem] right-5 z-[35] flex h-[min(31rem,calc(100dvh-9.5rem))] w-[min(24rem,calc(100vw-2.5rem))] min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        >
          <header className="flex shrink-0 items-center gap-2 border-b border-line bg-surface/95 px-3 py-2.5 shadow-sm backdrop-blur">
            {room && (
              <button
                type="button"
                title="Danh sách cuộc trò chuyện"
                aria-label="Danh sách cuộc trò chuyện"
                className={headerActionClass}
                onClick={() => setRoom(undefined)}
              >
                <span className="rotate-180"><Icon name="arrow" size={17} /></span>
              </button>
            )}
            {room && <Avatar name={room.title} />}
            <div className="min-w-0 flex-1">
              <h2 ref={heading} tabIndex={-1} className="truncate text-sm font-semibold focus:outline-none">
                {room?.title ?? 'Tin nhắn'}
              </h2>
              <p className="truncate text-xs text-muted">
                {room ? kindLabel[room.kind] : 'Cuộc trò chuyện gần đây'}
              </p>
            </div>
            <a href={fullHref} className={headerActionClass} onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setOpen(false);
            }}>
              Mở toàn trang
            </a>
            <button type="button" onClick={close} aria-label="Thu gọn cửa sổ tin nhắn" title="Thu gọn" className={headerActionClass}>
              <Icon name="close" size={17} />
            </button>
          </header>
          {room ? <QuickThread key={room.id} room={room} user={user} /> : (
            <div className="min-h-0 flex-1 overflow-y-auto p-2" aria-label="Cuộc trò chuyện gần đây">
              {inbox.error && (
                <div className="space-y-2 p-3 text-sm">
                  <p role="alert" className="text-danger">{inbox.error}</p>
                  <button type="button" className={headerActionClass} onClick={() => void inbox.reload()}>Thử lại</button>
                </div>
              )}
              {!inbox.data && !inbox.error && <p role="status" className="p-3 text-sm text-muted">Đang tải cuộc trò chuyện…</p>}
              {inbox.data?.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-panel focus-visible:outline-2 focus-visible:outline-accent"
                  onClick={() => setRoom(item)}
                >
                  <Avatar name={item.title} tone={item.kind === 'DIRECT' ? 'blue' : 'neutral'} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <strong className="truncate text-sm">{item.title}</strong>
                      <ChatInboxTime value={item.lastMessage?.created_at} now={now} />
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {item.lastMessage ? chatMessagePreview(item.lastMessage) : kindLabel[item.kind]}
                    </span>
                  </span>
                  {item.unread > 0 && (
                    <span aria-label={item.unread + ' tin chưa đọc'} className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">
                      {item.unread}
                    </span>
                  )}
                </button>
              ))}
              {inbox.data && !inbox.data.items.length && (
                <p className="p-4 text-sm text-muted">
                  Chưa có cuộc trò chuyện. Mở trang Tin nhắn để bắt đầu trao đổi với thành viên, đội hoặc dự án.
                </p>
              )}
            </div>
          )}
        </section>
      )}
    </>
  );
}

function QuickThread({ room, user }: { room: Conversation; user: string }) {
  const resource = useChatResource<ChatHistory>('/' + room.id, user, 8000);
  const data = resource.data;
  const unreadAfterId = resource.initialData?.myReadId ?? data?.myReadId;
  const scroll = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const lastRead = useRef(0);
  const [visible, setVisible] = useState(!document.hidden);
  const latest = data?.items.at(-1)?.id;

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  const markRead = useCallback(() => {
    if (!latest || resource.error || document.hidden || !stick.current || latest <= Math.max(data?.myReadId ?? 0, lastRead.current)) return;
    lastRead.current = latest;
    void communityRequest('community/chat/' + room.id + '/read', user, { messageId: latest }, 'PUT')
      .then(() => window.dispatchEvent(new Event('tasknest:chat-read')))
      .catch(() => { if (lastRead.current === latest) lastRead.current = 0; });
  }, [latest, resource.error, data?.myReadId, room.id, user]);

  useEffect(() => {
    if (stick.current && scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [data, latest]);
  useEffect(() => {
    if (visible) markRead();
  }, [data, visible, markRead]);

  return (
    <>
      <div
        ref={scroll}
        onScroll={(event) => {
          const box = event.currentTarget;
          stick.current = box.scrollHeight - box.scrollTop - box.clientHeight < 24;
          markRead();
        }}
        className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain bg-gradient-to-b from-panel/50 to-surface p-3"
        aria-label="Lịch sử tin nhắn"
      >
        {resource.error && (
          <div className="space-y-2 text-sm">
            <p role="alert" className="text-danger">{resource.error}</p>
            <button type="button" className={headerActionClass} onClick={() => void resource.reload()}>Thử lại</button>
          </div>
        )}
        {!data && !resource.error && <p role="status" className="text-sm text-muted">Đang tải tin nhắn…</p>}
        {data && data.items.length === 0 && <p className="p-4 text-center text-sm text-muted">Chưa có tin nhắn.</p>}
        {data && (
          <ChatTimeline messages={data.items} userId={user} unreadAfterId={unreadAfterId ?? data.myReadId} renderMessage={(message, own) => (
            <article className={'w-fit max-w-full space-y-1 rounded-2xl px-3 py-2.5 text-sm shadow-sm ' + (own ? 'rounded-br-md bg-accent text-on-accent' : 'rounded-bl-md border border-line bg-surface text-ink')}>
              {!own && data.kind !== 'DIRECT' && <p className="break-words text-xs font-semibold text-muted">{message.sender_name}</p>}
              {message.body && <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{message.body}</p>}
              {!!message.has_image && <ChatMessageImage compact conversationId={room.id} messageId={message.id} userId={user} />}
              {own && <ChatReceiptStatus messageId={message.id} user={user} participants={data.participants} compact={true} />}
            </article>
          )} />
        )}
      </div>
      {data?.canSend && !resource.error ? (
        <ChatComposer
          compact
          conversationId={room.id}
          userId={user}
          onSent={async () => {
            stick.current = true;
            await resource.reload();
          }}
        />
      ) : data && (
        <p className="border-t border-line p-3 text-xs text-muted">
          Cuộc trò chuyện này đang chỉ đọc.
        </p>
      )}
    </>
  );
}

function ChatReceiptStatus({
  messageId,
  user,
  participants,
  compact = false,
}: {
  messageId: number;
  user: string;
  participants: ChatHistory['participants'];
  compact?: boolean;
}) {
  const receipt = chatReceipt(messageId, user, participants);
  if (!receipt) return null;
  return (
    <p className="text-right text-[10px] font-medium text-on-accent/80">
      {receipt.status === 'seen'
        ? compact && receipt.recipients > 1
          ? `Đã xem · ${receipt.seenBy}`
          : 'Đã xem'
        : 'Đã gửi'}
    </p>
  );
}
