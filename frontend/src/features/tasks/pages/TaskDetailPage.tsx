import { Panel } from '../../../shared/ui/Panel';
import { Avatar } from '../../../shared/ui/Avatar';
import { TaskTransitionModal } from '../components/modals/TaskTransitionModal';
import { availableTransitions, statusLabels } from '../model/task-board';
import type { TaskStatus } from '../model/task.types';
import { TaskComments } from '../../collaboration';
import { TaskManagement } from '../components/TaskManagement';
import { startTask } from '../api/task.api';
import { startTimer } from '../../time-tracking';
import { useRef, useState } from 'react';
import { useProjects } from '../../projects';
import { useWorkspace } from '../../workspace';
import type { Task } from '../model/task.types';
import {
  TaskStatusBadge,
  TaskPriorityBadge,
} from '../components/TaskStatusBadge';
export function TaskDetailPage({ task }: { task: Task }) {
  const workspace = useWorkspace();
<<<<<<< HEAD
  const project = useProjects().find(
    (project) => project.id === task.projectId,
  );
  const active = project?.status === 'ACTIVE';
  const archived = project?.status === 'ARCHIVED';
=======
  const project = useProjects().find(project=>project.id===task.projectId);
  const active=project?.status==='ACTIVE';
  const [tab,setTab]=useState<'comments'|'history'>('comments');
  const [target,setTarget]=useState<TaskStatus>();
>>>>>>> origin/main
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const action = async (kind: 'start' | 'timer') => {
    if (!workspace.userId || busy.current) return;
    if (!active) {
      setError(
        'Dự án đã lưu trữ chỉ được xem lại; không thể bắt đầu thực hiện hoặc ghi giờ.',
      );
      return;
    }
    busy.current = true;
    setSaving(true);
    setError(undefined);
    try {
      if (kind === 'start')
        await startTask(
          workspace.userId,
          task.projectId,
          task.id,
          task.version,
        );
      else await startTimer(workspace.userId, task.projectId, task.id);
      await workspace.refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Không thể lưu thao tác.',
      );
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };
<<<<<<< HEAD
  return (
    <main className="space-y-5">
      <a href={`/projects/${task.projectId}`} className="text-sm text-accent">
        ← Về dự án
      </a>
      <header>
        <p className="text-xs text-muted">{task.code}</p>
        <h1 className="mt-2 text-3xl font-bold">{task.title}</h1>
      </header>
      {archived && (
        <p
          role="status"
          className="rounded-xl border border-line bg-panel p-3.5 text-sm text-muted"
        >
          Dự án đã được lưu trữ. Nhiệm vụ đang ở chế độ chỉ xem; không thể bắt
          đầu thực hiện hoặc ghi giờ.
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-danger p-3 text-sm text-danger"
        >
          {error}
        </p>
      )}
      <section className="space-y-5 rounded-2xl border border-line bg-surface p-6">
        <div className="flex gap-3">
          <TaskStatusBadge status={task.status} />
          <TaskPriorityBadge priority={task.priority} />
          {task.isBlocked && (
            <span className="text-sm text-danger">
              Đang bị chặn: {task.blockedReason}
            </span>
          )}
        </div>
        <p className="whitespace-pre-wrap text-sm text-muted">
          {task.description || 'Chưa có mô tả.'}
        </p>
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted">Người phụ trách</dt>
            <dd>{task.assignee.name}</dd>
          </div>
          <div>
            <dt className="text-muted">Lịch thực hiện</dt>
            <dd>
              {task.startDate} → {task.deadline}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Ước tính</dt>
            <dd>{task.estimatedHours} giờ</dd>
          </div>
          <div>
            <dt className="text-muted">Giờ làm được phép xem</dt>
            <dd>
              {task.spentHours === undefined
                ? 'Không có quyền xem'
                : `${task.spentHours.toFixed(2)} giờ`}
            </dd>
          </div>
        </dl>
        {active && task.assignee.isCurrentUser && task.status === 'TODO' && (
          <button
            disabled={saving}
            onClick={() => {
              void action('start');
            }}
            className="rounded-xl bg-accent px-4 py-2 text-on-accent disabled:opacity-50"
          >
            Bắt đầu thực hiện
          </button>
        )}
        {active &&
          task.assignee.isCurrentUser &&
          task.status === 'IN_PROGRESS' && (
            <button
              disabled={saving}
              onClick={() => {
                void action('timer');
              }}
              className="rounded-xl bg-accent px-4 py-2 text-on-accent disabled:opacity-50"
            >
              Bắt đầu ghi giờ
            </button>
          )}
      </section>
    </main>
  );
=======
  const ratio=task.spentHours===undefined?0:task.spentHours/task.estimatedHours;
  const transitions=availableTransitions(task,workspace.userId,project?.role??'Member',!active);
  return <main className="mx-auto max-w-[1500px] space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-4 py-2"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-tint text-sm font-bold text-accent">{project?.name.slice(0,2).toUpperCase()}</span><div><p className="text-[11px] font-bold uppercase tracking-widest text-accent">Dự án</p><a href={`/projects/${task.projectId}`} className="text-xl font-semibold">{project?.name??'Chi tiết nhiệm vụ'}</a></div></div><a href={`/projects/${task.projectId}?tab=members`} className="rounded-xl border border-line px-4 py-2 text-sm text-muted">Thành viên dự án</a></header>
    <nav className="flex gap-6 overflow-x-auto border-b border-line text-sm text-muted" aria-label="Điều hướng dự án">
      {([{key:'overview',label:'Tổng quan'},{key:'tasks',label:'Nhiệm vụ'},{key:'members',label:'Thành viên'},{key:'resources',label:'Tài liệu & Liên kết'},{key:'settings',label:'Cài đặt'}] as const).map(item=><a key={item.key} href={`/projects/${task.projectId}?tab=${item.key}`} aria-current={item.key==='tasks'?'page':undefined} className={`whitespace-nowrap border-b-2 pb-3 ${item.key==='tasks'?'border-accent font-semibold text-accent':'border-transparent hover:text-ink'}`}>{item.label}</a>)}
    </nav>
    <a href={`/projects/${task.projectId}?tab=tasks`} className="inline-block text-xs text-muted">← Quay lại danh sách nhiệm vụ</a>
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_310px]">
      <div className="min-w-0 space-y-4">
        <Panel><div className="mb-3 flex items-center gap-3"><span className="text-xs text-muted">{task.code}</span><TaskStatusBadge status={task.status}/></div><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{task.title}</h1><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-muted">{task.description||'Chưa có mô tả.'}</p>
        {task.isBlocked&&<p className="mt-5 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger">Đang bị chặn · {task.blockedReason}</p>}
        {ratio>=.8&&!['DONE','CANCELLED'].includes(task.status)&&<div className="mt-5 rounded-xl border border-warning/30 bg-warning/15 p-4 text-warning"><strong className="text-sm">⚠ {ratio>1?'Đã vượt thời gian ước tính':'Rủi ro vượt ước tính'}</strong><p className="mt-1 text-xs leading-5">Đã ghi {task.spentHours?.toFixed(2)} trên {task.estimatedHours} giờ ước tính ({Math.round(ratio*100)}%). Đây là cảnh báo thời gian, không phải tiến độ hoàn thành.</p></div>}
        </Panel>
        <Panel><div className="mb-5 flex gap-5 border-b border-line" role="tablist" aria-label="Trao đổi nhiệm vụ">{(['comments','history'] as const).map(value=><button key={value} role="tab" aria-selected={tab===value} onClick={()=>setTab(value)} className={`border-b-2 pb-3 text-sm ${tab===value?'border-accent font-semibold text-accent':'border-transparent text-muted'}`}>{value==='comments'?'Bình luận':'Lịch sử hoạt động'}</button>)}</div><div hidden={tab!=='comments'}><TaskComments project={task.projectId} task={task.id}/></div><div hidden={tab!=='history'}><TaskManagement task={task} mode="history"/></div></Panel>
      </div>
      <aside className="space-y-4">
        <Panel className="space-y-3"><h2 className="text-xs font-bold uppercase tracking-wider text-accent">Thao tác của bạn</h2><p className="rounded-lg bg-field p-3 text-xs leading-5 text-muted">{!active?'Dự án đang lưu trữ, chỉ cho phép xem.':task.assignee.isCurrentUser?'Bạn là người phụ trách nhiệm vụ này.':project?.role==='Member'?'Bạn đang xem nhiệm vụ của thành viên khác.':'Bạn có quyền quản lý nhiệm vụ.'}</p>{error&&<p role="alert" className="text-sm text-danger">{error}</p>}
        {active&&task.assignee.isCurrentUser&&task.status==='IN_PROGRESS'&&<button disabled={saving||!!workspace.data?.timeEntries.some(entry=>!entry.endedAt)} onClick={()=>void action('timer')} className="w-full rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-on-accent disabled:opacity-50">Bắt đầu ghi giờ</button>}
        {transitions.map(status=><button key={status} onClick={()=>setTarget(status)} className="w-full rounded-xl border border-line px-4 py-3 text-sm font-medium hover:bg-field">{status==='IN_PROGRESS'&&task.status==='TODO'?'Bắt đầu thực hiện':status==='REVIEW'?'Gửi chờ duyệt':status==='DONE'?'Duyệt hoàn thành':status==='IN_PROGRESS'&&task.status!=='TODO'?'Yêu cầu thực hiện lại':status==='CANCELLED'?'Hủy nhiệm vụ':statusLabels[status]}</button>)}
        <TaskManagement task={task} mode="actions"/>
        {task.status==='IN_PROGRESS'&&task.assignee.isCurrentUser&&<p className="text-[11px] leading-5 text-muted">Gửi chờ duyệt cần ghi chú kết quả và sẽ kết thúc phiên ghi giờ đang chạy.</p>}
        </Panel>
        <Panel><h2 className="mb-4 font-medium">Thông tin nhiệm vụ</h2><dl className="divide-y divide-line text-xs">{[['Người phụ trách',task.assignee.name],['Ngày bắt đầu',task.startDate??'Chưa có'],['Deadline',task.deadline??'Chưa có'],['Ước tính',`${task.estimatedHours} giờ`],['Đã ghi',task.spentHours===undefined?'Không có quyền xem':`${task.spentHours.toFixed(2)} giờ`]].map(([label,value])=><div key={label} className="grid grid-cols-2 gap-3 py-4"><dt className="text-muted">{label}</dt><dd className="flex items-center gap-2 break-words font-medium">{label==='Người phụ trách'&&<Avatar name={value} className="size-6"/>}{value}</dd></div>)}<div className="flex items-center justify-between py-4"><dt className="text-muted">Ưu tiên</dt><dd><TaskPriorityBadge priority={task.priority}/></dd></div></dl></Panel>
        <Panel><div className="flex items-center justify-between"><h2 className="font-medium">Phiên ghi giờ</h2><a href="/my-time" className="text-xs text-accent">Xem tất cả</a></div><p className="mt-2 text-xs text-muted">Chỉ hiển thị giờ của bạn</p><p className="mt-4 rounded-lg bg-field p-3 text-xs leading-5 text-muted">Xem và quản lý các phiên ghi giờ trong mục Giờ làm của tôi. Đăng xuất không tự dừng timer.</p></Panel>
      </aside>
    </div>{target&&<TaskTransitionModal task={task} target={target} onClose={()=>setTarget(undefined)}/>}
  </main>;
>>>>>>> origin/main
}
