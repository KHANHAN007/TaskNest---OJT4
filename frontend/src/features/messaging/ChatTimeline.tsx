import { useState, type ReactNode } from 'react';
import { Icon } from '../../shared/ui/Icon';
import { incomingUnread } from './chat-unread';
import { getChatTimestamp, startsChatTimeGroup } from './chat-time';
import type { ChatMessage } from './messaging.api';

export function ChatInboxTime({ value, now }: { value?: string; now: Date }) {
  const timestamp = value ? getChatTimestamp(value, now) : undefined;
  if (!timestamp) return null;
  return (
    <time dateTime={timestamp.dateTime} title={timestamp.exact} className="shrink-0 whitespace-nowrap text-[11px] tabular-nums text-muted">
      {timestamp.inbox}
    </time>
  );
}

export function ChatTimeline({
  messages,
  userId,
  unreadAfterId,
  highlightMessageId,
  onReply,
  renderMessage,
}: {
  messages: ChatMessage[];
  userId: string;
  unreadAfterId?: number;
  highlightMessageId?: number;
  onReply?: (message: ChatMessage) => void;
  renderMessage: (message: ChatMessage, own: boolean) => ReactNode;
}) {
  const [expandedId, setExpandedId] = useState<number>();
  const now = new Date();
  const unread = unreadAfterId === undefined
    ? { count: 0, firstMessageId: null }
    : incomingUnread(messages, userId, unreadAfterId);

  return messages.map((message, index) => {
    const own = message.sender_user_id === userId;
    const timestamp = getChatTimestamp(message.created_at, now);
    const startsGroup = timestamp && startsChatTimeGroup(messages[index - 1]?.created_at, message.created_at);
    const expanded = expandedId === message.id;

    return (
      <div
        key={message.id}
        id={'chat-message-' + message.id}
        className={highlightMessageId === message.id ? 'rounded-xl ring-2 ring-accent ring-offset-2 ring-offset-surface' : ''}
      >
        {message.id === unread.firstMessageId && (
          <div className="mb-3 flex items-center gap-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-accent">
            <span aria-hidden="true" className="h-px flex-1 bg-accent/25" />
            Tin nhắn mới{unread.count > 1 ? ` · ${unread.count}` : ''}
            <span aria-hidden="true" className="h-px flex-1 bg-accent/25" />
          </div>
        )}
        {startsGroup && (
          <div className="mb-2 flex items-center gap-2 px-1 py-1 text-[11px] font-medium text-muted">
            <span aria-hidden="true" className="h-px flex-1 bg-line" />
            <time dateTime={timestamp.dateTime} title={timestamp.exact} className="tabular-nums">
              {timestamp.timeline}
            </time>
            <span aria-hidden="true" className="h-px flex-1 bg-line" />
          </div>
        )}
        <div className={'group/message flex items-center gap-0.5 ' + (own ? 'flex-row-reverse' : '')}>
          <div className="min-w-0 max-w-[calc(100%-2.25rem)]" title={timestamp?.exact}>
            {message.reply_to && (
              <div className={'mb-1.5 block max-w-full rounded-xl border-l-2 px-2.5 py-1.5 text-[11px] leading-4 opacity-80 ' + (own ? 'border-on-accent/50 bg-on-accent/10 text-on-accent' : 'border-accent/50 bg-tint/70 text-muted')}>
                <span className="block truncate font-semibold">{message.reply_to.sender_user_id === userId ? 'Bạn' : message.reply_to.sender_name}</span>
                <span className="block truncate">{message.reply_to.has_image && !message.reply_to.body ? 'Đã gửi ảnh' : message.reply_to.body}</span>
              </div>
            )}
            {renderMessage(message, own)}
          </div>
          {onReply && (
            <button
              type="button"
              aria-label={'Trả lời ' + (own ? 'tin nhắn của bạn' : 'tin nhắn của ' + message.sender_name)}
              title="Trả lời"
              onClick={() => onReply(message)}
              className="grid size-9 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-tint hover:text-accent focus-visible:outline-2 focus-visible:outline-accent [@media(hover:none)]:bg-panel/50 [@media(hover:none)]:text-accent [@media(hover:hover)]:opacity-0 group-hover/message:opacity-100 focus-visible:opacity-100"
            >
              <span aria-hidden="true" className="-scale-x-100"><Icon name="arrow" size={15} /></span>
            </button>
          )}
          {timestamp && (
            <button
              type="button"
              aria-label="Xem giờ gửi"
              aria-expanded={expanded}
              title={timestamp.exact}
              onClick={() => setExpandedId(expanded ? undefined : message.id)}
              className={'grid size-9 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-field hover:text-ink focus-visible:outline-2 focus-visible:outline-accent [@media(hover:none)]:bg-panel/50 ' +
                (expanded ? 'bg-field' : '[@media(hover:hover)]:opacity-0 group-hover/message:opacity-100 focus-visible:opacity-100')}
            >
              <Icon name="clock" size={15} />
            </button>
          )}
        </div>
        {timestamp && expanded && (
          <time dateTime={timestamp.dateTime} className={'mt-1 block px-2 text-[11px] tabular-nums text-muted ' + (own ? 'text-right' : '')}>
            {timestamp.exact}
          </time>
        )}
      </div>
    );
  });
}
