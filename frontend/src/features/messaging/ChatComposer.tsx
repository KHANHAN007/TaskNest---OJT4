import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { Button } from '../../shared/ui/Button';
import { Icon } from '../../shared/ui/Icon';
import { errorMessage } from '../community/community.api';
import {
  clearChatReplyTarget,
  getChatComposerState,
  updateChatComposerState,
  useChatComposerState,
} from './chat-drafts';
import { chatImageMaxBytes, sendChatMessage, type ChatDraft } from './messaging.api';

type ChatComposerProps = {
  conversationId: number;
  userId: string;
  onSent: () => void | Promise<void>;
  compact?: boolean;
  disabled?: boolean;
};

export function ChatComposer({
  conversationId,
  userId,
  onSent,
  compact = false,
  disabled = false,
}: ChatComposerProps) {
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const active = useRef(false);
  const { draft, sending = false, error } = useChatComposerState(userId, conversationId);
  const body = draft?.body ?? '';
  const image = draft?.image;
  const replyTo = draft?.replyTo;
  const [preview, setPreview] = useState<{ image: File; url: string }>();
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, [conversationId, userId]);
  useEffect(() => {
    if (!image) return;
    const url = URL.createObjectURL(image);
    // Initialize after commit; object URLs must not be created during render.
    const timer = window.setTimeout(() => setPreview({ image, url }), 0);
    return () => {
      window.clearTimeout(timer);
      URL.revokeObjectURL(url);
    };
  }, [image]);

  function edit(text: string, file?: File) {
    if (disabled || getChatComposerState(userId, conversationId).sending) return;
    const reply = getChatComposerState(userId, conversationId).draft?.replyTo;
    updateChatComposerState(
      userId,
      conversationId,
      text || file || reply
        ? { draft: { body: text, clientId: crypto.randomUUID(), image: file, replyTo: reply } }
        : {},
    );
  }

  function chooseImage(file: File) {
    if (disabled || getChatComposerState(userId, conversationId).sending) return;
    if (!file.size || file.size > chatImageMaxBytes) {
      updateChatComposerState(userId, conversationId, {
        draft,
        error: 'Chọn ảnh có dung lượng từ 1 byte đến 5 MB.',
      });
      return;
    }
    if (!/\.(png|jpe?g)$/i.test(file.name) ||
        (file.type && !['image/jpeg', 'image/png'].includes(file.type))) {
      updateChatComposerState(userId, conversationId, {
        draft,
        error: 'Chỉ hỗ trợ ảnh PNG hoặc JPG.',
      });
      return;
    }
    edit(body, file);
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const current = getChatComposerState(userId, conversationId);
    const payload: ChatDraft | undefined = current.draft;
    if (disabled || current.sending || !payload || (!payload.body.trim() && !payload.image)) return;

    updateChatComposerState(userId, conversationId, { draft: payload, sending: true });
    try {
      await sendChatMessage(conversationId, userId, payload);
    } catch (cause) {
      if (getChatComposerState(userId, conversationId).draft === payload) {
        updateChatComposerState(userId, conversationId, { draft: payload, error: errorMessage(cause) });
      }
      return;
    }
    if (getChatComposerState(userId, conversationId).draft === payload) {
      updateChatComposerState(userId, conversationId, {});
    }
    if (active.current) await onSent();
    window.dispatchEvent(new Event('tasknest:chat-sent'));
  }

  const locked = disabled || sending;
  return (
    <form
      ref={form}
      onSubmit={(event) => void send(event)}
      className={'shrink-0 border-t border-line/80 bg-gradient-to-t from-surface to-panel/25 ' + (compact ? 'p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]' : 'p-4')}
      aria-busy={sending || undefined}
    >
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
          {sending ? 'Đang gửi tin nhắn' : 'Trao đổi trong TaskNest'}
        </p>
        {!compact && <span className="text-[11px] text-muted">Tin nhắn riêng tư</span>}
      </div>
      {image && (
        <div className="mb-2 flex items-center gap-2 rounded-2xl border border-accent/20 bg-tint/60 p-2.5 shadow-sm">
          {preview && preview.image === image ? (
            <img src={preview.url} alt="Xem trước ảnh đính kèm" className="size-14 shrink-0 rounded-xl border border-line object-cover shadow-sm" />
          ) : <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-lg bg-panel text-muted"><Icon name="paperclip" size={18} /></span>}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink" title={image.name}>{image.name}</p>
            <p className="mt-0.5 text-[11px] text-muted">Sẵn sàng gửi ảnh đính kèm</p>
          </div>
          <Button kind="ghost" size="sm" icon="close" disabled={locked} aria-label="Bỏ ảnh trước khi gửi" title="Bỏ ảnh" onClick={() => edit(body)} />
        </div>
      )}
      {replyTo && (
        <div className="mb-2 flex items-center gap-2 rounded-2xl border border-accent/20 border-l-4 bg-tint/60 px-3 py-2.5 shadow-sm">
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold uppercase tracking-wide text-accent">Đang trả lời {replyTo.sender_user_id === userId ? 'tin nhắn của bạn' : replyTo.sender_name}</span>
            <span className="mt-0.5 block truncate text-xs text-muted">{replyTo.has_image && !replyTo.body ? 'Đã gửi ảnh' : replyTo.body}</span>
          </span>
          <Button
            kind="ghost"
            icon="close"
            size="sm"
            disabled={locked}
            aria-label="Bỏ trả lời tin nhắn"
            title="Bỏ trả lời"
            className="size-9 !min-h-9 !p-0"
            onClick={() => clearChatReplyTarget(userId, conversationId)}
          />
        </div>
      )}
      <div className="rounded-[1.25rem] border border-line bg-field p-1.5 shadow-sm transition focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/10">
        <label className="sr-only" htmlFor={inputId}>Tin nhắn</label>
        <textarea
          id={inputId}
          className={'block w-full border-0 bg-transparent px-2.5 py-1.5 text-sm leading-6 text-ink placeholder:text-muted/70 focus:outline-none ' + (compact ? 'max-h-24 min-h-11 resize-none' : 'max-h-36 min-h-16 resize-y')}
          rows={compact ? 1 : 2}
          maxLength={4000}
          disabled={locked}
          value={body}
          onChange={(event) => edit(event.target.value, image)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              form.current?.requestSubmit();
            }
          }}
          placeholder="Viết tin nhắn…"
        />
        <div className="flex items-center justify-between gap-2 px-1.5 pt-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <input
              ref={input}
              type="file"
              hidden
              disabled={locked}
              aria-label="Tệp ảnh tin nhắn"
              accept=".png,.jpg,.jpeg,image/png,image/jpeg"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) chooseImage(file);
              }}
            />
            <Button kind="ghost" icon="paperclip" size="sm" title="Đính kèm ảnh PNG/JPG tối đa 5 MB" aria-label="Đính kèm ảnh" disabled={locked} onClick={() => input.current?.click()} className="size-11 !min-h-11 !rounded-full !p-0" />
            {!compact && <span className="hidden text-[11px] text-muted sm:inline">PNG/JPG · tối đa 5 MB</span>}
          </div>
          <div className="flex items-center gap-2">
            {!compact && body.length > 0 && <span className="text-[10px] tabular-nums text-muted">{body.length}/4000</span>}
            <Button type="submit" size="sm" loading={sending} disabled={disabled || (!body.trim() && !image)} aria-label={sending ? 'Đang gửi tin nhắn' : 'Gửi tin nhắn'} className={compact ? 'size-11 !min-h-11 !rounded-full !p-0' : ''}>
              {compact && !sending ? <Icon name="arrow" size={16} /> : sending ? 'Đang gửi…' : 'Gửi tin nhắn'}
            </Button>
          </div>
        </div>
      </div>
      {error && <p role="alert" className="mt-2 break-words rounded-lg bg-danger/10 px-2.5 py-1.5 text-xs text-danger">{error}</p>}
      {!compact && !error && <p className="mt-1.5 px-1 text-[10px] text-muted">Enter để gửi · Shift + Enter để xuống dòng</p>}
    </form>
  );
}
