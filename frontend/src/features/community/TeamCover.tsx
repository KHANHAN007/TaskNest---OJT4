import { useEffect, useState } from 'react';
import { requestBlob, requestForm, requestJson } from '../../shared/api/client';
import { Button } from '../../shared/ui/Button';
import { Icon } from '../../shared/ui/Icon';
import { Modal } from '../../shared/ui/Modal';
import { authenticatedAccessToken } from '../auth';
import { validateAvatar } from '../profile/model/profile.validation';
import { errorMessage } from './community.api';

export function CoverImage({ src, onAvailable }: { src: string; onAvailable?: () => void }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img src={src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover"
      onLoad={onAvailable} onError={() => setFailed(true)} />
  );
}

export function MemberCover({ userId, own }: { userId: string; own: boolean }) {
  const [privateUrl, setPrivateUrl] = useState<string>();
  useEffect(() => {
    if (!own) return;
    let active = true;
    let url: string | undefined;
    void authenticatedAccessToken(userId)
      .then(token => requestBlob('/api/identity/profile/cover', token))
      .then(blob => {
        if (!active) return;
        url = URL.createObjectURL(blob);
        setPrivateUrl(url);
      })
      .catch(() => {});
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [own, userId]);

  const src = own ? privateUrl : `/api/identity/public/covers/${encodeURIComponent(userId)}`;
  return src ? <CoverImage key={src} src={src} /> : null;
}

export function TeamCover({ id, editor }: { id: string; editor?: string }) {
  const [editing, setEditing] = useState(false);
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState('');
  const [revision, setRevision] = useState(0);
  const [hasCover, setHasCover] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const path = `/api/work/community/teams/${encodeURIComponent(id)}/cover`;
  const src = revision ? `${path}?revision=${revision}` : path;

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function selectFile(next?: File) {
    setFile(next);
    setPreview(next && next.size <= 5 * 1024 * 1024 ? URL.createObjectURL(next) : '');
    setError('');
  }

  async function save(remove = false) {
    if (!editor || busy || (!remove && !file)) return;
    setBusy(true);
    setError('');
    try {
      const token = await authenticatedAccessToken(editor);
      if (remove) {
        await requestJson(path, { method: 'DELETE', csrf: true, accessToken: token });
      } else if (file) {
        const validation = await validateAvatar(file);
        if (validation) throw new Error(validation);
        const body = new FormData();
        body.set('file', file);
        await requestForm(path, body, token);
      }
      setHasCover(false);
      setRevision(previous => previous + 1);
      selectFile();
      setEditing(false);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative h-36 bg-gradient-to-br from-tint via-panel to-accent/30 sm:h-56">
      <CoverImage key={src} src={src} onAvailable={() => setHasCover(true)} />
      {editor && (
        <>
          <Button kind="secondary" size="sm" className="absolute bottom-3 right-3 !bg-surface shadow-md"
            onClick={() => { selectFile(); setEditing(true); }}>
            <Icon name="camera" size={16} /> Chỉnh sửa ảnh bìa đội
          </Button>
          <Modal open={editing} onClose={() => { if (!busy) { selectFile(); setEditing(false); } }} title="Ảnh bìa đội"
            description="Ảnh xuất hiện trên hồ sơ công khai của đội. Chọn ảnh PNG hoặc JPG tối đa 5 MB.">
            <input type="file" accept="image/png,image/jpeg" aria-label="Chọn ảnh bìa đội" disabled={busy}
              className="max-w-full text-sm" onChange={event => selectFile(event.target.files?.[0])} />
            {file && preview && <img src={preview} alt="Xem trước ảnh bìa đội" className="mt-3 aspect-[4/1] w-full rounded-xl object-cover" />}
            {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              {hasCover && <Button kind="secondary" disabled={busy} onClick={() => void save(true)}>Gỡ ảnh</Button>}
              <Button loading={busy} disabled={!file} onClick={() => void save()}>Lưu ảnh bìa</Button>
            </div>
          </Modal>
        </>
      )}
    </div>
  );
}
