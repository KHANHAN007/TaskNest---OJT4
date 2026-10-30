import { useCallback, useEffect, useRef, useState } from 'react';
import { getInbox, markNotificationRead, type Inbox } from '../api/inbox.api';
export function useInbox(userId?: string) {
  const [state, setState] = useState<{
    userId?: string;
    data?: Inbox;
    error?: string;
  }>({});
  const [page, setPage] = useState(0);
  const [size,setSize] = useState(20);
  const generation = useRef(0);
  const activeUser = useRef(userId);
  const busy = useRef(false);
  const refresh = useCallback(async () => {
    if (!userId || activeUser.current !== userId) return;
    const request = ++generation.current;
    try {
      const data = await getInbox(userId, page, size);
      if (generation.current === request && activeUser.current === userId)
        setState({ userId, data });
    } catch (error) {
      if (generation.current === request && activeUser.current === userId)
        setState({
          userId,
          error:
            error instanceof Error ? error.message : 'Không thể tải thông báo.',
        });
    }
  }, [userId, page, size]);
  useEffect(() => {
    activeUser.current = userId;
    void refresh();
    const focus = () => {
      void refresh();
    };
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 30000);
    window.addEventListener('focus', focus);
    window.addEventListener('tasknest:sync', focus);
    const cancelPending = () => {
      generation.current++;
      activeUser.current = undefined;
    };
    return () => {
      cancelPending();
      window.clearInterval(timer);
      window.removeEventListener('focus', focus);
      window.removeEventListener('tasknest:sync', focus);
    };
  }, [refresh, userId]);
  const read = async (id: number) => {
    if (!userId || busy.current) return;
    busy.current = true;
    try {
      await markNotificationRead(userId, id);
      await refresh();
    } catch (error) {
      if (activeUser.current === userId)
        setState((previous) => ({
          ...previous,
          error:
            error instanceof Error
              ? error.message
              : 'Không thể đánh dấu đã đọc.',
        }));
    } finally {
      busy.current = false;
    }
  };
  return {
    ...(state.userId === userId ? state : {}),
    page,
    setPage,
    size,
    setSize: (value: number) => { setSize(value);setPage(0); },
    refresh,
    read,
  };
}
