import type { SubmissionHistoryPage } from './submission-history';

export interface SubmissionHistoryState {
  page: number;
  loading: boolean;
  data?: SubmissionHistoryPage;
  error?: string;
}

/** One store per account/project/task; replace pages instead of appending event results. */
export function createSubmissionHistoryStore(load: (page: number) => Promise<SubmissionHistoryPage>) {
  let state: SubmissionHistoryState = { page: 0, loading: false };
  let generation = 0;
  const listeners = new Set<() => void>();
  function publish(next: SubmissionHistoryState) {
    state = next;
    listeners.forEach(listener => listener());
  }
  async function refresh() {
    const request = ++generation;
    const page = state.page;
    publish({ ...state, error: undefined, loading: true });
    try {
      const data = await load(page);
      if (request !== generation) return;
      const lastPage = Math.max(0, data.totalPages - 1);
      if (page > lastPage) {
        publish({ page: lastPage, loading: true });
        await refresh();
      } else publish({ page, data, loading: false });
    } catch (error) {
      if (request === generation) publish({ page, loading: false, error: error instanceof Error ? error.message : 'Không thể tải lịch sử kết quả.' });
    }
  }
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    refresh,
    setPage(page: number) {
      if (!Number.isSafeInteger(page) || page < 0 || page === state.page) return;
      publish({ page, loading: true });
      void refresh();
    },
    cancel() { generation++; },
  };
}
