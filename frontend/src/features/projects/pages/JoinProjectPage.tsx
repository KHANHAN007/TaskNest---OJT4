import { useEffect, useRef, useState } from 'react';
import {
  previewJoinLink,
  submitJoinRequest,
  type JoinLinkPreview,
} from '../api/invitation.api';
import { navigateTo } from '../../../app/router/location';
import { useWorkspace } from '../../workspace';
export function JoinProjectPage({
  code,
  userId,
}: {
  code: string;
  userId: string;
}) {
  const workspace = useWorkspace();
  const [link, setLink] = useState<JoinLinkPreview>();
  const [error, setError] = useState('');
  const [reason, setReason] = useState('');
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const busy = useRef(false);
  useEffect(() => {
    let active = true;
    previewJoinLink(userId, code)
      .then((value) => {
        if (active) {
          if (value.member) navigateTo(`/projects/${value.projectId}`);
          else setLink(value);
        }
      })
      .catch((cause) => {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : 'Liên kết không còn hiệu lực.',
          );
      });
    return () => {
      active = false;
    };
  }, [code, userId]);
  return (
    <section className="mx-auto max-w-lg space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">
        Tham gia dự án
      </p>
      <h1 className="break-words text-2xl font-bold">
        {link?.projectName ?? 'Yêu cầu tham gia dự án'}
      </h1>
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      {!link && !error && (
        <p role="status" className="text-sm text-muted">
          Đang kiểm tra liên kết…
        </p>
      )}
      {link &&
        (sent ? (
          <>
            <p role="status" className="text-sm leading-6 text-muted">
              Yêu cầu đã được gửi. Bạn sẽ trở thành thành viên sau khi Owner
              hoặc Manager duyệt.
            </p>
            <a
              href="/invitations"
              className="inline-block text-sm font-semibold text-accent"
            >
              Xem lời mời và yêu cầu →
            </a>
          </>
        ) : (
          <form
            className="space-y-5"
            onSubmit={async (event) => {
              event.preventDefault();
              if (busy.current) return;
              busy.current = true;
              setPending(true);
              setError('');
              try {
                await submitJoinRequest(userId, code, reason);
                setSent(true);
                await workspace.refresh();
              } catch (cause) {
                setError(
                  cause instanceof Error
                    ? cause.message
                    : 'Không thể gửi yêu cầu.',
                );
              } finally {
                busy.current = false;
                setPending(false);
              }
            }}
          >
            <p className="text-sm leading-6 text-muted">
              Người tạo liên kết: {link.creatorName}. Gửi yêu cầu để Owner hoặc
              Manager xét duyệt.
            </p>
            <label className="block text-sm font-semibold">
              Lý do muốn tham gia{' '}
              <span className="font-normal text-muted">(không bắt buộc)</span>
              <textarea
                disabled={pending}
                maxLength={500}
                rows={4}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="mt-2 w-full rounded-xl border border-line bg-field p-3 font-normal text-ink"
              />
            </label>
            <button
              disabled={pending}
              className="w-full rounded-xl bg-accent p-3 text-sm font-semibold text-on-accent disabled:opacity-50"
            >
              {pending ? 'Đang gửi…' : 'Yêu cầu tham gia'}
            </button>
          </form>
        ))}
    </section>
  );
}
