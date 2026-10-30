import { useEffect, useState } from 'react';
import { Button } from '../../../shared/ui/Button';
import { businessToday } from '../../../shared/utils/business-date';
import { useWorkspace } from '../../workspace';
import {
  availableTransitions,
  filterBoardTasks,
  statusLabels,
  taskColumns,
  type BoardFilters,
} from '../model/task-board';
import type { Task, TaskStatus } from '../model/task.types';
import { TaskPriorityBadge } from './TaskStatusBadge';
import { TaskTable } from './TaskTable';
import { TaskTransitionModal } from './modals/TaskTransitionModal';

export interface TaskBoardProps {
  tasks: Task[];
  role: 'Owner' | 'Manager' | 'Member';
  archived: boolean;
  initialStatus?: TaskStatus | 'ALL';
  onOpenCreateModal?: () => void;
}
export function TaskBoard({
  tasks,
  role,
  archived,
  initialStatus = 'ALL',
  onOpenCreateModal,
}: TaskBoardProps) {
  const { userId } = useWorkspace();
  const [view, setView] = useState<'kanban' | 'list'>(
    initialStatus === 'CANCELLED' ? 'list' : 'kanban',
  );
  const [filters, setFilters] = useState<BoardFilters>({
    search: '',
    assignee: 'ALL',
    status: initialStatus,
    priority: 'ALL',
    todayOnly: false,
    fromDate: '', toDate: '', alert: 'ALL', sort: 'DEADLINE',
  });
  const [dragged, setDragged] = useState<string>();
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState<{ task: Task; target: TaskStatus }>();
  const [today, setToday] = useState(() => businessToday(Date.now()));
  useEffect(() => {
    const timer = window.setInterval(
      () => setToday(businessToday(Date.now())),
      60000,
    );
    return () => window.clearInterval(timer);
  }, []);
  const filtered = filterBoardTasks(tasks, filters, today);
  const assignees = [
    ...new Map(tasks.map((task) => [task.assignee.id, task.assignee])).values(),
  ];
  const choices = (task: Task) =>
    availableTransitions(task, userId, role, archived);
  const requestTransition = (task: Task, target: TaskStatus) => {
    if (!choices(task).includes(target)) {
      setMessage(
        'Không thể chuyển sang cột này. Hãy kiểm tra quyền và luồng trạng thái của nhiệm vụ.',
      );
      return;
    }
    setMessage('');
    setPending({ task, target });
  };
  const changeFilter = (patch: Partial<BoardFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    if (patch.status === 'CANCELLED') setView('list');
    setMessage('');
  };
  const actions = (task: Task) => {
    const targets = choices(task);
    return (
      targets.length > 0 && (
        <select
          aria-label={`Đổi trạng thái ${task.code}`}
          value=""
          disabled={!!pending}
          onChange={(event) =>
            requestTransition(task, event.target.value as TaskStatus)
          }
          className="max-w-full rounded-lg border border-line bg-field p-2 text-xs text-ink"
        >
          <option value="" disabled>
            Chuyển trạng thái...
          </option>
          {targets.map((status) => (
            <option key={status} value={status}>
              {statusLabels[status]}
            </option>
          ))}
        </select>
      )
    );
  };
  const control =
    'min-w-0 rounded-xl border border-line bg-field px-3 py-2 text-sm text-ink';
  return (
    <section className="space-y-4" aria-label="Bảng nhiệm vụ">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex rounded-xl border border-line bg-surface p-1"
          aria-label="Chế độ xem"
        >
          {(['kanban', 'list'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={view === mode}
              onClick={() => {
                if (mode === 'kanban' && filters.status === 'CANCELLED') {
                  setMessage(
                    'Nhiệm vụ đã hủy chỉ hiển thị trong Danh sách. Xóa bộ lọc Đã hủy để mở Kanban.',
                  );
                  return;
                }
                setView(mode);
                setMessage('');
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${view === mode ? 'bg-tint text-accent' : 'text-muted hover:text-ink'}`}
            >
              {mode === 'kanban' ? 'Kanban' : 'Danh sách'}
            </button>
          ))}
        </div>
        {onOpenCreateModal && !archived && (
          <Button size="sm" onClick={onOpenCreateModal}>
            + Tạo nhiệm vụ
          </Button>
        )}
      </div>
      <div className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 xl:grid-cols-5">
        <input
          aria-label="Tìm nhiệm vụ"
          placeholder="Tìm tên hoặc mã nhiệm vụ"
          value={filters.search}
          onChange={(event) => changeFilter({ search: event.target.value })}
          className={control}
        />
        <select
          aria-label="Lọc người phụ trách"
          value={filters.assignee}
          onChange={(event) => changeFilter({ assignee: event.target.value })}
          className={control}
        >
          <option value="ALL">Tất cả người phụ trách</option>
          {assignees.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Lọc trạng thái nhiệm vụ"
          value={filters.status}
          onChange={(event) =>
            changeFilter({
              status: event.target.value as BoardFilters['status'],
            })
          }
          className={control}
        >
          <option value="ALL">Tất cả trạng thái</option>
          {[
            ...taskColumns.map((column) => column.status),
            'BLOCKED',
            'CANCELLED',
          ].map((status) => (
            <option key={status} value={status}>
              {statusLabels[status as TaskStatus]}
            </option>
          ))}
        </select>
        <select
          aria-label="Lọc độ ưu tiên"
          value={filters.priority}
          onChange={(event) =>
            changeFilter({
              priority: event.target.value as BoardFilters['priority'],
            })
          }
          className={control}
        >
          <option value="ALL">Tất cả độ ưu tiên</option>
          <option value="LOW">Thấp</option>
          <option value="MEDIUM">Trung bình</option>
          <option value="HIGH">Cao</option>
        </select>
        <select
          aria-label="Lọc hạn hoàn thành"
          value={filters.todayOnly ? 'TODAY' : 'ALL'}
          onChange={(event) =>
            changeFilter({ todayOnly: event.target.value === 'TODAY' })
          }
          className={control}
        >
          <option value="ALL">Tất cả hạn hoàn thành</option>
          <option value="TODAY">Đến hạn hôm nay</option>
        </select>
      </div>
      {message && (
        <div
          role="status"
          className="rounded-xl border border-line bg-panel p-3 text-sm"
        >
          {message}
          {filters.status === 'CANCELLED' && (
            <button
              type="button"
              onClick={() => {
                changeFilter({ status: 'ALL' });
                setView('kanban');
              }}
              className="ml-3 font-semibold text-accent"
            >
              Xóa bộ lọc Đã hủy và mở Kanban
            </button>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-xs text-muted">Deadline từ<input type="date" value={filters.fromDate??''} onChange={e=>changeFilter({fromDate:e.target.value})} className={control}/></label>
        <label className="grid gap-1 text-xs text-muted">Deadline đến<input type="date" value={filters.toDate??''} onChange={e=>changeFilter({toDate:e.target.value})} className={control}/></label>
        <select aria-label="Lọc cảnh báo" className={control} value={filters.alert??'ALL'} onChange={e=>changeFilter({alert:e.target.value})}><option value="ALL">Tất cả cảnh báo</option><option value="OVERDUE">Quá hạn thực hiện</option><option value="REVIEW_OVERDUE">Chờ duyệt sau deadline</option><option value="RISK">Có rủi ro vượt ước tính</option><option value="OVERRUN">Vượt ước tính</option></select>
        <select aria-label="Sắp xếp nhiệm vụ" className={control} value={filters.sort??'DEADLINE'} onChange={e=>changeFilter({sort:e.target.value})}><option value="DEADLINE">Deadline</option><option value="PRIORITY">Ưu tiên</option><option value="CREATED">Ngày tạo mới nhất</option><option value="NAME">Tên A–Z</option></select>
        <button type="button" className="rounded-xl border border-line px-3 py-2 text-sm" onClick={()=>setFilters({search:'',assignee:'ALL',status:'ALL',priority:'ALL',todayOnly:false,fromDate:'',toDate:'',alert:'ALL',sort:'DEADLINE'})}>Xóa tất cả bộ lọc</button>
      </div>
      {!!filters.fromDate && !!filters.toDate && filters.fromDate>filters.toDate && <p role="alert" className="text-sm text-danger">Ngày kết thúc bộ lọc không được trước ngày bắt đầu.</p>}
      <p className="text-xs text-muted">
        {view === 'kanban'
          ? filtered.filter((task) => task.status !== 'CANCELLED').length
          : filtered.length}{' '}
        / {tasks.length} nhiệm vụ
        {view === 'kanban' ? ' · Nhiệm vụ đã hủy xem trong Danh sách.' : ''}
        {archived ? ' · Dự án chỉ được xem.' : ''}
      </p>
      {view === 'list' ? (
        <TaskTable tasks={filtered} hideToolbar renderActions={actions} />
      ) : (
        <div className="overflow-x-auto pb-3">
          <div className="grid min-w-[960px] grid-cols-4 items-start gap-4">
            {taskColumns.map((column) => {
              const items = filtered.filter(
                (task) => task.status === column.status,
              );
              const source = tasks.find((task) => task.id === dragged);
              const canDrop =
                !!source && !pending && choices(source).includes(column.status);
              return (
                <section
                  key={column.status}
                  aria-label={column.label}
                  onDragOver={(event) => {
                    if (canDrop) {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = 'move';
                    }
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    if (
                      source &&
                      event.dataTransfer.getData('text/plain') === source.id &&
                      !pending
                    )
                      requestTransition(source, column.status);
                    setDragged(undefined);
                  }}
                  className={`min-h-48 rounded-2xl border p-3 ${canDrop ? 'border-accent bg-tint' : 'border-line bg-panel/50'}`}
                >
                  <header className="mb-4 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">{column.label}</h3>
                    <span className="rounded-lg bg-surface px-2 py-1 text-xs text-muted">
                      {items.length}
                    </span>
                  </header>
                  <div className="space-y-3">
                    {items.map((task) => (
                      <article
                        key={task.id}
                        draggable={
                          !pending &&
                          choices(task).some((status) => status !== 'CANCELLED')
                        }
                        onDragStart={(event) => {
                          event.dataTransfer.setData('text/plain', task.id);
                          event.dataTransfer.effectAllowed = 'move';
                          setDragged(task.id);
                        }}
                        onDragEnd={() => setDragged(undefined)}
                        className={`space-y-3 rounded-xl border border-line bg-surface p-4 shadow-sm ${dragged === task.id ? 'opacity-50' : ''}`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-muted">
                            {task.code}
                          </span>
                          <TaskPriorityBadge priority={task.priority} />
                        </div>
                        <a
                          draggable={false}
                          href={`/tasks/${task.id}`}
                          className="block break-words text-sm font-semibold leading-6 hover:text-accent"
                        >
                          {task.title}
                        </a>
                        {task.isBlocked && (
                          <p
                            title={task.blockedReason}
                            className="text-xs text-danger"
                          >
                            Đang bị chặn
                            {task.blockedReason
                              ? `: ${task.blockedReason}`
                              : ''}
                          </p>
                        )}
                        <div className="space-y-1 border-t border-line pt-3 text-xs text-muted">
                          <p className="break-words">{task.assignee.name}</p>
                          <p>Hạn: {task.deadline || 'Chưa đặt'}</p>
                        </div>
                        {actions(task)}
                      </article>
                    ))}
                    {!items.length && (
                      <p className="rounded-xl border border-dashed border-line p-5 text-center text-xs text-muted">
                        Không có nhiệm vụ
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}
      {pending && (
        <TaskTransitionModal
          key={`${pending.task.id}-${pending.task.version}-${pending.target}`}
          task={pending.task}
          target={pending.target}
          onClose={() => setPending(undefined)}
        />
      )}
    </section>
  );
}
