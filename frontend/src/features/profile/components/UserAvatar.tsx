import { useEffect, useState, type ComponentProps } from 'react';
import { authenticatedAccessToken, useSession } from '../../auth';
import { requestBlob } from '../../../shared/api/client';
import { Avatar } from '../../../shared/ui/Avatar';

export function UserAvatar({
  userId,
  projectId,
  publicProfile = false,
  ...props
}: ComponentProps<typeof Avatar> & {
  userId?: string;
  projectId?: string;
  publicProfile?: boolean;
}) {
  const session = useSession();
  const self = session.status === 'authenticated' && session.user.id === userId;
  const version =
    self && session.status === 'authenticated'
      ? session.user.version
      : undefined;
  const selfHasAvatar =
    self && session.status === 'authenticated'
      ? session.user.hasAvatar
      : undefined;
  const [image, setImage] = useState<{ key: string; url: string }>();
  const key = `${projectId}/${userId}/${version}/${publicProfile}`;
  useEffect(() => {
    if (!userId || (!self && !projectId && !publicProfile)) return;
    if (self && !selfHasAvatar) return;
    let active = true;
    let url: string | undefined;
    const memberId = encodeURIComponent(userId);
    const publicPath = `/api/identity/public/avatars/${memberId}`;
    async function load() {
      if (self)
        return requestBlob('/api/identity/profile/avatar', await authenticatedAccessToken());
      if (projectId) {
        try {
          const token = await authenticatedAccessToken();
          return await requestBlob(
            `/api/work/projects/${encodeURIComponent(projectId)}/members/${memberId}/avatar`,
            token,
          );
        } catch (error) {
          if (!publicProfile) throw error;
        }
      }
      return requestBlob(publicPath);
    }
    void load()
      .then((blob) => {
        if (active) {
          url = URL.createObjectURL(blob);
          setImage({ key, url });
        }
      })
      .catch(() => {
        if (active) setImage(undefined);
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [
    userId,
    projectId,
    key,
    self,
    publicProfile,
    session.status,
    selfHasAvatar,
  ]);
  return <Avatar {...props} src={image?.key === key ? image.url : undefined} />;
}
