import { useEffect, useState } from 'react';
import { authenticatedAccessToken } from '../auth';
import { requestBlob } from '../../shared/api/client';
import { Button } from '../../shared/ui/Button';

type Kind = 'REQUEST' | 'OPENING';

export function PostImagePicker({ value, onChange, existing }: {
  value: string;
  onChange: (value: string) => void;
  existing?: boolean;
}) {
  const [error, setError] = useState('');
  const preview = value ? 'data:image/' + (value.startsWith('iVBOR') ? 'png' : 'jpeg') + ';base64,' + value : '';
  return (
    <div className="space-y-2 rounded-xl border border-line p-3">
      <label className="block text-sm font-semibold">
        Ảnh đính kèm
        <input type="file" accept="image/png,image/jpeg" className="mt-2 block max-w-full text-xs" onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          setError('');
          if (!file) return;
          if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 1024 * 1024) {
            setError('Chọn ảnh PNG hoặc JPG tối đa 1 MB.');
            return;
          }
          const reader = new FileReader();
          reader.onload = () => onChange(String(reader.result).split(',')[1] ?? '');
          reader.onerror = () => setError('Không đọc được ảnh đã chọn.');
          reader.readAsDataURL(file);
        }} />
      </label>
      {preview && <img src={preview} alt="Xem trước ảnh đính kèm" className="max-h-32 rounded-lg object-contain" />}
      {existing && !preview && <p className="text-xs text-muted">Đang giữ ảnh đã đăng.</p>}
      {(preview || existing) && <Button size="sm" kind="ghost" onClick={() => onChange('')}>Gỡ ảnh</Button>}
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
    </div>
  );
}

export function PostMedia({ kind, id, hasImage, reference, privateUser }: {
  kind: Kind;
  id: number;
  hasImage?: boolean | number;
  reference?: string | null;
  privateUser?: string;
}) {
  const path = `/api/work/community/post-images/${kind}/${id}`;
  const [privateImage, setPrivateImage] = useState<{ path: string; url: string }>();
  useEffect(() => {
    if (!hasImage || !privateUser) return;
    let active = true;
    let url: string | undefined;
    void authenticatedAccessToken(privateUser).then(token => requestBlob(path, token)).then(blob => {
      if (active) {
        url = URL.createObjectURL(blob);
        setPrivateImage({ path, url });
      }
    }).catch(() => {});
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [hasImage, path, privateUser]);
  const image = hasImage ? privateUser ? (privateImage?.path === path ? privateImage.url : undefined) : path : undefined;
  if (!image && !reference) return null;
  return (
    <div className="space-y-2">
      {image && <a href={image} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl bg-panel">
        <img src={image} loading="lazy" alt="Ảnh đính kèm bài đăng" className="mx-auto max-h-96 w-full object-contain" />
      </a>}
      {reference && /^https?:\/\//i.test(reference) && (
        <a href={reference} className="inline-flex max-w-full break-all rounded-lg border border-line bg-panel px-3 py-2 text-sm font-semibold text-accent hover:underline" target="_blank" rel="noopener noreferrer">
          Xem liên kết đính kèm ↗
        </a>
      )}
    </div>
  );
}
