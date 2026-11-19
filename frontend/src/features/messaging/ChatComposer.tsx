import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { Button } from '../../shared/ui/Button';
import { Icon } from '../../shared/ui/Icon';
import { errorMessage, inputClass } from '../community/community.api';
import {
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
  const active = useRef(false);
  const { draft, sending = false, error } = useChatComposerState(userId, conversationId);
  const body = draft?.body ?? '';
  const image = draft?.image;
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
    updateChatComposerState(
      userId,
      conversationId,
      text || file ? { draft: { body: text, clientId: crypto.randomUUID(), image: file } } : {},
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
      onSubmit={(event) => void send(event)}
      className={'shrink-0 space-y-2 border-t border-line ' + (compact ? 'p-3' : 'p-4')}
      aria-busy={sending || undefined}
    >
      {image && (
        <div className="flex items-center gap-2 rounded-xl border border-line bg-panel p-2">
          {preview && preview.image === image && (
            <img src={preview.url} alt="Xem trước ảnh đính kèm" className="size-12 shrink-0 rounded-lg object-cover" />
          )}
          <span className="min-w-0 flex-1 truncate text-xs text-muted" title={image.name}>
            {image.name}
          </span>
          <Button
            kind="ghost"
            size="sm"
            icon="close"
            disabled={locked}
            aria-label="Bỏ ảnh trước khi gửi"
            title="Bỏ ảnh"
            onClick={() => edit(body)}
          />
        </div>
      )}
      <label className="sr-only" htmlFor={inputId}>
        Tin nhắn
      </label>
      <textarea
        id={inputId}
        className={inputClass + (compact ? ' max-h-24 resize-none' : ' max-h-36 resize-y')}
        rows={compact ? 1 : 2}
        maxLength={4000}
        disabled={locked}
        value={body}
        onChange={(event) => edit(event.target.value, image)}
        placeholder="Nhập tin nhắn…"
      />
      {error && <p role="alert" className="break-words text-xs text-danger">{error}</p>}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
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
          <Button
            kind="ghost"
            icon="paperclip"
            size="sm"
            title="Đính kèm ảnh PNG/JPG tối đa 5 MB"
            aria-label="Đính kèm ảnh"
            disabled={locked}
            onClick={() => input.current?.click()}
          />
          {!compact && <span className="text-[11px] text-muted">PNG hoặc JPG · Tối đa 5 MB</span>}
        </div>
        <Button
          type="submit"
          size="sm"
          loading={sending}
          disabled={disabled || (!body.trim() && !image)}
          aria-label={sending ? 'Đang gửi tin nhắn' : 'Gửi tin nhắn'}
        >
          {compact && !sending ? <Icon name="arrow" size={16} /> : sending ? 'Đang gửi…' : 'Gửi tin nhắn'}
        </Button>
      </div>
    </form>
  );
}
