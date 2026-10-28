import { useEffect, useState } from 'react';
import { loadAvatar } from '../api/profile.api';

/** Loads the current user's avatar as an object URL; re-fetches whenever the profile version changes (e.g. after upload). */
export function useAvatarUrl(userId?: string, hasAvatar?: boolean, version?: number) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!userId || !hasAvatar) { setUrl(undefined); return; }
    let active = true;
    let objectUrl = '';
    void loadAvatar(userId).then((blob) => {
      if (!active) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    }).catch(() => { if (active) setUrl(undefined); });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [userId, hasAvatar, version]);
  return url;
}
