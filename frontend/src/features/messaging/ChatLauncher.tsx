import { useState, type FormEvent } from 'react';
import { useSession } from '../auth';
import { usePathname } from '../../app/router/usePathname';
import { areaHref } from '../../app/router/location';
import { Icon } from '../../shared/ui/Icon';
import { Button } from '../../shared/ui/Button';
import { communityRequest, errorMessage, inputClass } from '../community/community.api';
import { kindLabel, useChatResource, type ChatHistory, type ChatList } from './messaging.api';

export function ChatLauncher({ guest = false, unreadCount = 0 }: { guest?: boolean; unreadCount?: number }) {
  const session = useSession();
  const pathname = usePathname();
  const user = session.status === 'authenticated' && session.user.emailVerified ? session.user.id : undefined;
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const inbox = useChatResource<ChatList>(user ? '?page=0' : null, user, 15000);
  if (pathname === '/messages' || pathname === '/setup' || (!user && !guest)) return null;
  const label = user ? unreadCount ? `Tin nhắn · ${unreadCount} chưa đọc` : 'Tin nhắn' : 'Đăng nhập để nhắn tin';
  if (!user) return (
    <a href={'/login?returnTo=' + encodeURIComponent(areaHref('/messages'))} aria-label={label} title="Tin nhắn" className="fixed bottom-20 right-5 z-30 flex size-12 items-center justify-center rounded-full border border-accent/20 bg-accent text-white shadow-lg transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
      <Icon name="message" size={23} />
    </a>
  );
  return (
    <>
      {open && <ChatPopover user={user} inbox={inbox.data} inboxError={inbox.error} selected={selected ?? inbox.data?.items[0]?.id ?? null} onSelect={setSelected} onRefresh={inbox.reload} onClose={() => setOpen(false)} />}
      <button type="button" onClick={() => setOpen((value) => !value)} aria-label={label} aria-expanded={open} title="Tin nhắn" className="fixed bottom-20 right-5 z-30 flex size-12 items-center justify-center rounded-full border border-accent/20 bg-accent text-white shadow-lg transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
        <Icon name={open ? 'close' : 'message'} size={23} />
        {!!unreadCount && <span className="absolute -right-1 -top-1 min-w-5 rounded-full border-2 border-surface bg-danger px-1 text-center text-[10px] font-bold leading-5 text-white">{unreadCount > 99 ? '99+' : unreadCount}</span>}
      </button>
    </>
  );
}

function ChatPopover({ user, inbox, inboxError, selected, onSelect, onRefresh, onClose }: { user: string; inbox?: ChatList; inboxError?: string; selected: number | null; onSelect: (id: number) => void; onRefresh: () => Promise<void>; onClose: () => void }) {
  const selectedRoom = inbox?.items.find((item) => item.id === selected);
  const fullHref = selected ? areaHref('/messages?conversation=' + selected) : areaHref('/messages');
  return (
    <section aria-label="Cửa sổ tin nhắn" className="fixed bottom-36 right-5 z-30 flex h-[min(560px,calc(100dvh-10rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-panel px-4 py-3">
        <div className="min-w-0"><h2 className="truncate font-semibold">Tin nhắn</h2><p className="text-xs text-muted">Trao đổi nhanh trong TaskNest</p></div>
        <div className="flex shrink-0 items-center gap-1"><a href={fullHref} className="rounded-lg px-2 py-1 text-xs font-semibold text-accent hover:bg-tint">Mở toàn trang</a><button type="button" onClick={onClose} aria-label="Đóng cửa sổ tin nhắn" className="rounded-lg p-2 text-muted hover:bg-tint hover:text-ink"><Icon name="close" size={17} /></button></div>
      </header>
      {inboxError && <p role="alert" className="border-b border-line p-3 text-xs text-danger">{inboxError}</p>}
      <div className="grid min-h-0 flex-1 grid-cols-[132px_minmax(0,1fr)]">
        <aside className="min-h-0 overflow-y-auto border-r border-line bg-field/50" aria-label="Cuộc trò chuyện gần đây">
          {inbox?.items.map((room) => <button type="button" key={room.id} onClick={() => onSelect(room.id)} className={'block w-full border-b border-line p-3 text-left hover:bg-tint ' + (selected === room.id ? 'bg-tint' : '')}><strong className="block truncate text-xs">{room.title}</strong><span className="mt-1 block truncate text-[10px] text-accent">{kindLabel[room.kind]}</span><span className="mt-1 block truncate text-[10px] text-muted">{room.lastMessage?.body ?? 'Chưa có tin nhắn'}</span>{room.unread > 0 && <span className="mt-1 inline-flex rounded-full bg-danger px-1.5 text-[10px] font-bold text-white">{room.unread}</span>}</button>)}
          {inbox && !inbox.items.length && <p className="p-3 text-xs text-muted">Chưa có cuộc trò chuyện.</p>}
          {!inbox && !inboxError && <p role="status" className="p-3 text-xs text-muted">Đang tải…</p>}
          <button type="button" onClick={() => void onRefresh()} className="m-2 text-[11px] font-semibold text-accent">Cập nhật</button>
        </aside>
        {selectedRoom ? <PopoverThread key={selectedRoom.id} id={selectedRoom.id} user={user} title={selectedRoom.title} onChanged={onRefresh} /> : <div className="flex items-center justify-center p-5 text-center text-xs text-muted">Chọn một cuộc trò chuyện để xem nhanh.</div>}
      </div>
    </section>
  );
}

function PopoverThread({ id, user, title, onChanged }: { id: number; user: string; title: string; onChanged: () => Promise<void> }) {
  const resource = useChatResource<ChatHistory>('/' + id, user, 8000);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function send(event: FormEvent) {
    event.preventDefault();
    if (busy || !body.trim() || !resource.data?.canSend) return;
    setBusy(true); setError('');
    try {
      await communityRequest('community/chat/' + id + '/messages', user, { body, clientId: crypto.randomUUID() }, 'POST');
      setBody(''); await resource.reload(); await onChanged();
    } catch (cause) { setError(errorMessage(cause)); } finally { setBusy(false); }
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b border-line px-3 py-2"><strong className="block truncate text-sm">{title}</strong><span className="text-[10px] text-muted">{resource.data ? kindLabel[resource.data.kind] : 'Đang tải…'}</span></div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-panel/30 p-3">
        {resource.error && <p role="alert" className="text-xs text-danger">{resource.error}</p>}
        {resource.data?.items.map((message) => <p key={message.id} className={'max-w-[90%] whitespace-pre-wrap break-words rounded-xl px-3 py-2 text-xs ' + (message.sender_user_id === user ? 'ml-auto bg-tint' : 'bg-field')}>{message.body}</p>)}
        {!resource.data && !resource.error && <p role="status" className="text-xs text-muted">Đang tải tin nhắn…</p>}
        {resource.data && !resource.data.items.length && <p className="py-5 text-center text-xs text-muted">Chưa có tin nhắn.</p>}
      </div>
      {error && <p role="alert" className="px-3 text-[11px] text-danger">{error}</p>}
      {resource.data?.canSend ? <form onSubmit={(event) => void send(event)} className="flex shrink-0 gap-2 border-t border-line p-3"><label className="sr-only" htmlFor={'popover-chat-' + id}>Tin nhắn</label><input id={'popover-chat-' + id} value={body} onChange={(event) => setBody(event.target.value)} maxLength={4000} disabled={busy} className={inputClass + ' min-w-0 flex-1'} placeholder="Nhập tin nhắn…" /><Button type="submit" icon="arrow" loading={busy} disabled={!body.trim()} aria-label="Gửi tin nhắn" /></form> : <p className="border-t border-line p-3 text-xs text-muted">Cuộc trò chuyện này đang chỉ đọc.</p>}
    </div>
  );
}
