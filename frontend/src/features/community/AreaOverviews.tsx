import { useState } from 'react';
import { Button } from '../../shared/ui/Button';
import { PageHeader } from '../../shared/ui/PageHeader';
import { panelClass, useCommunityResource } from './community.api';

type Team = { id: number; name: string; accepting_work: boolean; active_projects: number; overdue: number; pending_proposals: number; accepted: number; on_time: number };
type Workload = { team_id: number; user_id: string; display_name: string; open_tasks: number };

export function TeamOverview() {
  const [selected, setSelected] = useState('');
  const resource = useCommunityResource<{teams: Team[]; workload: Workload[]}>('community/overview/teams');
  if (resource.error) return <div role="alert">{resource.error} <Button kind="ghost" onClick={() => void resource.reload()}>Thử lại</Button></div>;
  if (!resource.data) return <p role="status">Đang tải số liệu đội…</p>;
  if (!resource.data.teams.length) return null;
  const teams = resource.data.teams.filter(team => !selected || String(team.id) === selected);
  const total = (key: 'active_projects' | 'overdue' | 'pending_proposals' | 'accepted' | 'on_time') =>
    teams.reduce((sum, team) => sum + team[key], 0);
  const accepted = total('accepted');
  return (
    <section className={panelClass + ' space-y-4'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Hiệu suất đội tôi quản lý</h2>
        <label className="flex items-center gap-2 text-sm">
          Phạm vi
          <select className="max-w-44 rounded-xl border border-line bg-field p-2" value={selected} onChange={e => setSelected(e.target.value)}>
            <option value="">Tất cả đội</option>
            {resource.data.teams.map(team => <option key={team.id} value={team.id}>{team.name}</option>)}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['Dự án đang thực hiện', total('active_projects')],
          ['Mốc quá hạn', total('overdue')],
          ['Đề xuất đang chờ khách', total('pending_proposals')],
          ['Mốc nghiệm thu đúng hạn', accepted ? `${total('on_time')}/${accepted} (${Math.round(100 * total('on_time') / accepted)}%)` : 'Chưa có'],
        ].map(([label, value]) => <div key={label} className="rounded-xl bg-panel p-3"><p className="text-xs text-muted">{label}</p><strong className="text-lg">{value}</strong></div>)}
      </div>
      {selected && <a href={'/team-management/' + selected} className="inline-block text-sm font-semibold text-accent">Xem thành viên và dự án của đội →</a>}
      <details>
        <summary className="cursor-pointer font-semibold">Tải công việc theo thành viên</summary>
        <ul className="mt-2 divide-y divide-line">
          {resource.data.workload.filter(item => !selected || String(item.team_id) === selected).map(item => (
            <li className="flex justify-between gap-3 py-2 text-sm" key={item.team_id + '/' + item.user_id}>
              <a href={'/team-management/' + item.team_id + '#team-roster'} className="break-words text-accent">{item.display_name} · {teams.find(team => team.id === item.team_id)?.name}</a>
              <span className="shrink-0">{item.open_tasks} việc mở</span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

type CustomerOverviewData = {
  requests: {id:number; title:string; proposal_count:number}[];
  milestones: {id:number; project_id:number; title:string; project_name:string; status:string}[];
  projects: {id:number; name:string; team_name:string; milestones:number; accepted:number}[];
  discussions: {request_id:number; title:string; proposal_id:number; team_name:string; unread:number}[];
};

export function CustomerOverview() {
  const resource = useCommunityResource<CustomerOverviewData>('community/overview/customer');
  const requests = resource.data?.requests ?? [];
  const milestones = resource.data?.milestones ?? [];
  const projects = resource.data?.projects ?? [];
  const discussions = resource.data?.discussions ?? [];
  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <PageHeader title="Tổng quan khách hàng" description="Theo dõi đề xuất, các mốc cần xác nhận và dự án bạn đang thuê đội thực hiện." />
      <div className="flex flex-wrap gap-3">
        <a href="/requests?view=mine&compose=1" className="rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-on-accent">Đăng yêu cầu</a>
        <a href="/teams" className="rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold">Tìm đội</a>
        <a href="/messages?area=discovery" className="rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold">Tin nhắn từ các đội</a>
      </div>
      {resource.error ? <div role="alert">{resource.error} <Button kind="ghost" onClick={() => void resource.reload()}>Thử lại</Button></div> : !resource.data ? <p role="status">Đang tải hợp tác…</p> : <>
        <section className={panelClass + ' space-y-3'}>
          <h2 className="text-lg font-semibold">Cần bạn xử lý</h2>
          {milestones.length === 0 && discussions.length === 0 && !requests.some(item => item.proposal_count > 0) && <p className="text-sm text-muted">Chưa có đề xuất hoặc mốc bàn giao cần xử lý.</p>}
          {milestones.map(item => <a key={item.id} className="block rounded-xl bg-panel p-3 text-sm hover:text-accent" href={`/projects/${item.project_id}?tab=milestones&milestone=${item.id}`}>
            <strong>{item.title}</strong><span className="block text-muted">{item.project_name} · {item.status === 'DRAFT' ? 'Chờ xác nhận kế hoạch' : 'Chờ nghiệm thu'}</span>
          </a>)}
          {requests.filter(item => item.proposal_count > 0).map(item => <a key={item.id} href={'/requests/' + item.id} className="block rounded-xl bg-panel p-3 text-sm hover:text-accent"><strong>{item.title}</strong><span className="block text-muted">{item.proposal_count} đề xuất đang chờ</span></a>)}
          {discussions.map(item => <a key={item.proposal_id} className="block rounded-xl bg-panel p-3 text-sm hover:text-accent" href={`/requests/${item.request_id}?proposal=${item.proposal_id}&discussion=1`}>
            <strong>{item.title}</strong><span className="block text-muted">{item.team_name} · {item.unread} tin trao đổi chưa đọc</span>
          </a>)}
        </section>
        <section className={panelClass + ' space-y-3'}>
          <h2 className="text-lg font-semibold">Dự án đang hợp tác</h2>
          {projects.length === 0 && <p className="text-sm text-muted">Chưa có dự án đang thực hiện.</p>}
          {projects.map(item => <a key={item.id} href={`/projects/${item.id}?tab=overview`} className="block rounded-xl border border-line p-3 text-sm hover:text-accent">
            <strong>{item.name}</strong><span className="block text-muted">{item.team_name} · {item.milestones ? `${item.accepted}/${item.milestones} mốc đã nghiệm thu` : 'Chưa có mốc bàn giao'}</span>
          </a>)}
          <a href="/cooperations?area=discovery" className="text-sm font-semibold text-accent">Xem tất cả hợp tác →</a>
        </section>
      </>}
    </section>
  );
}
