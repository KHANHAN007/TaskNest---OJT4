import { useEffect, useState } from 'react';
import { getElapsedSeconds, type ActiveTimer, type TimerSession } from '../model/timer';

// UI preview only. Replace with the server session/mutation when the API is integrated.
// No token or timer is persisted; a full reload starts a new preview.
export function usePreviewTimer(createInitialSession: () => TimerSession | null) {
  const [session, setSession] = useState(createInitialSession);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!session) return;
    const update = () => setNow(Date.now());
    const interval = window.setInterval(update, 1000);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', update);
    };
  }, [session]);

  const timer: ActiveTimer | null = session
    ? { ...session, elapsedSeconds: getElapsedSeconds(session.startedAt, now) }
    : null;

  return { timer, stopTimer: () => setSession(null) };
}
