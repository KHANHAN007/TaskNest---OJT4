import { useEffect, useState, type ReactNode } from 'react';
import { authenticatedAccessToken } from '../../auth';
import { ApiError, requestBlob, requestJson } from '../../../shared/api/client';
import { Button } from '../../../shared/ui/Button';
import { UserAvatar } from './UserAvatar';

const coverPath = '/api/identity/profile/cover';

async function encodeCover(file: File) {
  if (file.size > 5 * 1024 * 1024 || !['image/png', 'image/jpeg'].includes(file.type))
    throw new Error('Chọn ảnh PNG hoặc JPG tối đa 5 MB.');
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('Không đọc được ảnh đã chọn.'));
    reader.readAsDataURL(file);
  });
}

export function ProfileHero({ userId, name, subtitle, own = false, children }: {
  userId: string;
  name: string;
  subtitle?: ReactNode;
  own?: boolean;
  children?: ReactNode;
}) {
  const [cover, setCover] = useState<{ key: string; url: string }>();
  const [loadingError, setLoadingError] = useState('');
  const [revision, refresh] = useState(0);
  const [photo, setPhoto] = useState<File>();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const coverKey = `${userId}/${own}/${revision}`;
  useEffect(() => {
    let active = true;
    let url: string | undefined;
    void (async () => {
      try {
        const token = own ? await authenticatedAccessToken(userId) : undefined;
        const blob = await requestBlob(own ? coverPath : '/api/identity/public/covers/' + encodeURIComponent(userId), token);
        if (active) {
          url = URL.createObjectURL(blob);
          setCover({ key: coverKey, url });
          setLoadingError('');
        }
      } catch (error) {
        if (active) {
          setCover(undefined);
          setLoadingError(own && !(error instanceof ApiError && error.status === 404) ? 'Không tải được ảnh bìa.' : '');
        }
      }
    })();
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [own, userId, coverKey]);
  const coverUrl = cover?.key === coverKey ? cover.url : undefined;

  async function save(remove = false) {
    if (busy || (!remove && !photo)) return;
    setBusy(true);
    setMessage('');
    try {
      await requestJson(coverPath, {
        method: remove ? 'DELETE' : 'PUT',
        body: remove ? undefined : { imageBase64: await encodeCover(photo!), visible },
        accessToken: await authenticatedAccessToken(userId),
        csrf: true,
      });
      setPhoto(undefined);
      refresh(previous => previous + 1);
      setMessage(remove ? 'Đã gỡ ảnh bìa.' : 'Đã lưu ảnh bìa.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Không cập nhật được ảnh bìa.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-panel">
      <div className="relative h-40 bg-gradient-to-br from-tint via-panel to-accent/30 sm:h-60">
        {coverUrl && <img src={coverUrl} alt="" className="size-full object-cover" />}
      </div>
      <div className="relative -mt-9 space-y-3 px-4 pb-5 sm:-mt-12 sm:px-6">
        <UserAvatar userId={userId} name={name} publicProfile={!own} className="!size-[4.5rem] border-4 border-surface !text-xl sm:!size-24" />
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">{name}</h1>
            {subtitle && <div className="mt-1 break-words text-sm text-muted">{subtitle}</div>}
          </div>
          {children}
        </div>
        {own && (
          <details>
            <summary className="w-fit cursor-pointer text-sm font-semibold text-accent">Chỉnh sửa ảnh bìa</summary>
            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl border border-line p-3">
              <input key={revision} type="file" aria-label="Chọn ảnh bìa" accept="image/png,image/jpeg" disabled={busy}
                className="max-w-full text-xs" onChange={event => setPhoto(event.target.files?.[0])} />
              {photo && <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={visible} disabled={busy} onChange={event => setVisible(event.target.checked)} />
                Hiện trên trang cá nhân công khai
              </label>}
              <Button size="sm" disabled={!photo || busy} onClick={() => void save()}>Lưu ảnh bìa</Button>
              {coverUrl && <Button size="sm" kind="secondary" disabled={busy} onClick={() => void save(true)}>Gỡ ảnh bìa</Button>}
            </div>
          </details>
        )}
        {(message || loadingError) && <p role="status" className="text-xs text-muted">{message || loadingError}</p>}
      </div>
    </section>
  );
}
