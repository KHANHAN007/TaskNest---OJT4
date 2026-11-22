import { useState } from 'react';
import { PageHeader } from '../../shared/ui/PageHeader';
import { Tabs } from '../../shared/ui/Tabs';
import { Button } from '../../shared/ui/Button';
import { areaHref } from '../../app/router/location';
import { useCommunityResource, panelClass } from './community.api';
import { Pagination } from './CommunityPagination';
import { proposalStatuses, requestStatuses } from './marketplace.api';
type Item = {
  id: number;
  title: string;
  status: string;
  project_id: number | null;
  request_id: number | null;
  proposal_id: number | null;
  team_name?: string;
  update_required?: boolean;
  kickoff_pending?: boolean;
  request_status?: string;
};
const views = {
  projects: 'Dự án hợp tác',
  requests: 'Tôi thuê đội',
  proposals: 'Đề xuất đội tôi',
};
export function CooperationsPage() {
  const [view, setView] = useState<keyof typeof views>(() => {
    const value = new URLSearchParams(location.search).get('view');
    return value && value in views ? (value as keyof typeof views) : 'projects';
  });
  const [status, setStatus] = useState('ALL');
  const [page, setPage] = useState(0);
  const resource = useCommunityResource<{ items: Item[]; total: number }>(
    `community/cooperations?view=${view}&status=${status}&page=${page}`,
  );
  function select(value: keyof typeof views) {
    setView(value);
    setStatus('ALL');
    setPage(0);
    const url = new URL(location.href);
    url.searchParams.set('view', value);
    url.searchParams.delete('status');
    history.replaceState(null, '', url);
  }
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        title="Hợp tác của tôi"
        description="Theo dõi yêu cầu, đề xuất và dự án từ lúc kết nối đến nghiệm thu."
      />
      <Tabs
        value={view}
        onChange={select}
        items={Object.entries(views).map(([value, label]) => ({
          value: value as keyof typeof views,
          label,
        }))}
      />
      <label className="block text-sm">
        Trạng thái
        <select
          className="ml-3 rounded-xl border border-line bg-surface px-3 py-2"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(0);
          }}
        >
          <option value="ALL">Tất cả</option>
          {Object.entries(
            view === 'requests'
              ? requestStatuses
              : view === 'proposals'
                ? proposalStatuses
                : {
                    ACTIVE: 'Đang thực hiện',
                    COMPLETED: 'Đã nghiệm thu',
                    PROPOSED: 'Chờ xác nhận',
                  },
          ).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {resource.error ? (
        <div role="alert" className={panelClass}>
          {resource.error}
          <Button kind="ghost" onClick={() => void resource.reload()}>
            Thử lại
          </Button>
        </div>
      ) : !resource.data ? (
        <p role="status">Đang tải thông tin hợp tác…</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {resource.data.items.map((item) => (
              <article key={item.id} className={panelClass + ' space-y-3'}>
                <p className="text-xs text-muted">
                  {item.team_name ?? views[view]}
                </p>
                <h2 className="break-words text-lg font-semibold">
                  {item.title}
                </h2>
                <p className="text-sm text-accent">
                  {view === 'requests'
                    ? requestStatuses[item.status]
                    : view === 'proposals'
                      ? proposalStatuses[item.status]
                      : item.status === 'COMPLETED'
                        ? 'Đã nghiệm thu'
                        : item.status === 'PROPOSED'
                          ? 'Chờ xác nhận hợp tác'
                          : 'Đang hợp tác'}
                </p>
                {item.update_required && (
                  <p className="text-sm text-warning">
                    Khách hàng đã thay đổi yêu cầu. Cần gửi lại đề xuất theo
                    phạm vi mới.
                  </p>
                )}
                {item.kickoff_pending && (
                  <p className="text-sm text-warning">
                    Đang chờ chủ đội chọn nhân sự và khởi động dự án.
                  </p>
                )}
                <div className="flex flex-wrap gap-3">
                  {item.request_id && (
                    <a
                      className="text-sm font-semibold text-accent"
                      href={
                        '/requests/' +
                        item.request_id +
                        (item.proposal_id
                          ? '?proposal=' + item.proposal_id + '&discussion=1'
                          : '')
                      }
                    >
                      {view === 'proposals'
                        ? 'Mở đề xuất & trao đổi'
                        : 'Xem yêu cầu'}
                    </a>
                  )}
                  {item.project_id && (
                    <a
                      className="text-sm font-semibold text-accent"
                      href={'/projects/' + item.project_id + '?tab=overview'}
                    >
                      Mở dự án trong Làm việc →
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
          {!resource.data.items.length && (
            <p className={panelClass + ' text-muted'}>
              Chưa có thông tin ở trạng thái này.{' '}
              <a
                className="text-accent"
                href={areaHref(view === 'requests' ? '/requests' : '/teams')}
              >
                Khám phá cơ hội hợp tác
              </a>
            </p>
          )}
          <Pagination
            page={page}
            total={resource.data.total}
            size={12}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
}
