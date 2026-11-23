import { useEffect, useState } from 'react';
import { authenticatedAccessToken } from '../auth';
import { requestBlob } from '../../shared/api/client';
import { Button } from '../../shared/ui/Button';

type Kind = 'REQUEST' | 'OPENING';
const maxImages = 4;

function imagePath(kind: Kind, post: number, position: number) {
  return `/api/work/community/post-images/${kind}/${post}/${position}`;
}

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(new Error('Không đọc được ảnh đã chọn.'));
    reader.readAsDataURL(file);
  });
}

export function PostImagePicker({ value, onChange, existing }: {
  value: string[];
  onChange: (value: string[]) => void;
  existing?: { positions: number[]; id: number; privateUser?: string; remove: (position: number) => void };
}) {
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const count = value.length + (existing?.positions.length ?? 0);
  async function add(files: File[]) {
    setError('');
    if (count + files.length > maxImages) {
      setError('Mỗi bài đăng được đính kèm tối đa 4 ảnh.');
      return;
    }
    if (files.some(file => !['image/png', 'image/jpeg'].includes(file.type) || file.size > 1024 * 1024)) {
      setError('Chọn ảnh PNG hoặc JPG tối đa 1 MB mỗi ảnh.');
      return;
    }
    setReading(true);
    try {
      onChange([...value, ...await Promise.all(files.map(readImage))]);
    } catch {
      setError('Không đọc được ảnh đã chọn.');
    } finally {
      setReading(false);
    }
  }
  return (
    <div className="space-y-2 rounded-xl border border-line p-3">
      <label className="block text-sm font-semibold">
        Ảnh đính kèm ({count}/{maxImages})
        <input type="file" multiple aria-label="Chọn ảnh đính kèm" accept="image/png,image/jpeg" disabled={reading || count === maxImages}
          className="mt-2 block max-w-full text-xs" onChange={event => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = '';
            if (files.length) void add(files);
          }} />
      </label>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {existing?.positions.map(position => (
          <div key={'existing-' + position}>
            <PostImage path={imagePath('REQUEST', existing.id, position)} position={position} privateUser={existing.privateUser} />
            <Button size="sm" kind="ghost" disabled={reading} onClick={() => existing.remove(position)}>Gỡ ảnh {position}</Button>
          </div>
        ))}
        {value.map((image, index) => (
          <div key={index}>
            <img src={'data:image/' + (image.startsWith('iVBOR') ? 'png' : 'jpeg') + ';base64,' + image}
              alt={'Xem trước ảnh đính kèm ' + (index + 1)} className="aspect-square w-full rounded-lg bg-panel object-cover" />
            <Button size="sm" kind="ghost" disabled={reading} onClick={() => onChange(value.filter((_, position) => position !== index))}>
              Gỡ ảnh mới {index + 1}
            </Button>
          </div>
        ))}
      </div>
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
    </div>
  );
}

function PostImage({ path, position, privateUser }: { path: string; position: number; privateUser?: string }) {
  const [privateImage, setPrivateImage] = useState<{ path: string; url: string }>();
  useEffect(() => {
    if (!privateUser) return;
    let active = true;
    let url: string | undefined;
    void authenticatedAccessToken(privateUser).then(token => requestBlob(path, token)).then(blob => {
      if (active) {
        url = URL.createObjectURL(blob);
        setPrivateImage({ path, url });
      }
    }).catch(() => {});
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [path, privateUser]);
  const image = privateUser ? (privateImage?.path === path ? privateImage.url : undefined) : path;
  if (!image) return null;
  return (
    <a href={image} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl bg-panel">
      <img src={image} loading="lazy" alt={'Ảnh đính kèm bài đăng ' + position} className="mx-auto max-h-96 w-full object-contain" />
    </a>
  );
}

export function PostMedia({ kind, id, imageCount = 0, reference, privateUser }: {
  kind: Kind;
  id: number;
  imageCount?: number;
  reference?: string | null;
  privateUser?: string;
}) {
  const count = Math.min(maxImages, Math.max(0, imageCount));
  if (count === 0 && !reference) return null;
  return (
    <div className="space-y-2">
      {count > 0 && <div className={'grid gap-2 ' + (count > 1 ? 'grid-cols-2' : '')}>
        {Array.from({ length: count }, (_, index) => (
          <PostImage key={index} path={imagePath(kind, id, index + 1)} position={index + 1} privateUser={privateUser} />
        ))}
      </div>}
      {reference && /^https?:\/\//i.test(reference) && (
        <a href={reference} className="inline-flex max-w-full break-all rounded-lg border border-line bg-panel px-3 py-2 text-sm font-semibold text-accent hover:underline" target="_blank" rel="noopener noreferrer">
          Xem liên kết đính kèm ↗
        </a>
      )}
    </div>
  );
}
