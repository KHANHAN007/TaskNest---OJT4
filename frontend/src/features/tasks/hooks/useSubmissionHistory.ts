import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { listSubmissionHistory } from '../api/submission-history.api';
import { createSubmissionHistoryStore } from '../model/submission-history.store';

export function useSubmissionHistory(userId: string | undefined, project: string, task: string, active: boolean) {
  const store = useMemo(() => createSubmissionHistoryStore(page => {
    if (!userId) return Promise.reject(new Error('Phiên đăng nhập không còn hiệu lực.'));
    return listSubmissionHistory(userId, project, task, page);
  }), [userId, project, task]);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  useEffect(() => {
    if (!active || !userId) return;
    void store.refresh();
    return store.cancel;
  }, [store, active, userId]);
  return { ...state, refresh: store.refresh, setPage: store.setPage };
}
