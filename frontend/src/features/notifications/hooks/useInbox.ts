import { useCallback, useEffect, useRef, useState } from 'react';
import { getInbox, markNotificationRead, type Inbox } from '../api/inbox.api';
export function useInbox(userId?: string) {
  const [state, setState] = useState<{
    userId?: string;
    data?: Inbox;
    error?: string;
  }>({});
  const [category, setCategory] = useState('all');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [size,setSize] = useState(20);
  const generation = useRef(0);
  const activeUser = useRef(userId);
  const busy = useRef(false);
  const refresh = useCallback(async () => {
    if (!userId || activeUser.current !== userId) return;
    const request = ++generation.current;
    try {
      const data = await getInbox(userId, page, size, category, unreadOnly);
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
  }, [userId, page, size, category, unreadOnly]);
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
    if (!userId || busy.current || activeUser.current !== userId) return false;
    busy.current = true;
    try {
      await markNotificationRead(userId, id);
      if (activeUser.current !== userId) return false;
      setState(previous => {
        if (previous.userId !== userId || !previous.data) return previous;
        const unread = previous.data.items.some(item => item.id === id && !item.readAt);
        return { ...previous, data: { ...previous.data,
          unreadCount: Math.max(0, previous.data.unreadCount - (unread ? 1 : 0)),
          items: previous.data.items.map(item => item.id === id && !item.readAt ? { ...item, readAt: new Date().toISOString() } : item),
        } };
      });
      await refresh();
      return true;
    } catch (error) {
      if (activeUser.current === userId)
        setState((previous) => ({
          ...previous,
          error:
            error instanceof Error
              ? error.message
              : 'Không thể đánh dấu đã đọc.',
        }));
      return false;
    } finally {
      busy.current = false;
    }
  };
  const readAll = async () => {
    if (!userId || busy.current) return;
    busy.current = true;
    try {
      const first = await getInbox(userId, 0, 50);
      const unread = first.items.filter(item => !item.readAt).map(item => item.id);
      for (let next = 1; next * 50 < first.total; next++) {
        if (activeUser.current !== userId) return;
        const batch = await getInbox(userId, next, 50);
        unread.push(...batch.items.filter(item => !item.readAt).map(item => item.id));
      }
      for (const id of unread) {
        if (activeUser.current !== userId) return;
        await markNotificationRead(userId, id);
      }
      await refresh();
    } catch (error) {
      if (activeUser.current === userId) setState(previous => ({ ...previous, error: error instanceof Error ? error.message : 'Không thể đánh dấu tất cả đã đọc.' }));
    } finally { busy.current = false; }
  };
  return {
    ...(state.userId === userId ? state : {}),
    page,
    setPage,
    category,
    setCategory: (value: string) => { setCategory(value); setPage(0); },
    unreadOnly,
    setUnreadOnly: (value: boolean) => { setUnreadOnly(value); setPage(0); },
    size,
    setSize: (value: number) => { setSize(value);setPage(0); },
    refresh,
    read,
    readAll,
  };
}
