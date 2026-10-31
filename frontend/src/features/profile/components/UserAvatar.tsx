import { useEffect, useState, type ComponentProps } from 'react';
import { authenticatedAccessToken, useSession } from '../../auth';
import { requestBlob } from '../../../shared/api/client';
import { Avatar } from '../../../shared/ui/Avatar';

export function UserAvatar({ userId, projectId, ...props }: ComponentProps<typeof Avatar> & { userId?: string; projectId?: string }) {
  const session = useSession();
  const self = session.status === 'authenticated' && session.user.id === userId;
  const version = self && session.status === 'authenticated' ? session.user.version : undefined;
  const [image, setImage] = useState<{ key: string; url: string }>();
  const key = `${projectId}/${userId}/${version}`;
  useEffect(() => {
    if (!userId || !projectId) return;
    let active = true;
    let url: string | undefined;
    void authenticatedAccessToken().then(token => requestBlob(self ? '/api/identity/profile/avatar' : `/api/work/projects/${encodeURIComponent(projectId)}/members/${encodeURIComponent(userId)}/avatar`, token))
      .then(blob => { if (active) { url = URL.createObjectURL(blob); setImage({ key, url }); } })
      .catch(() => { if (active) setImage(undefined); });
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [userId, projectId, key, self]);
  return <Avatar {...props} src={image?.key === key ? image.url : undefined} />;
}
