import { Button } from '../../../shared/ui/Button';
import { ActiveProjectList } from '../components/ActiveProjectList';
import { ActiveTimerCard, type ActiveTimer } from '../../time-tracking';
import { AttentionTaskList } from '../components/AttentionTaskList';
import { TaskStatCards } from '../components/TaskStatCards';
import type { DashboardData } from '../model/dashboard.types';

function formatToday(date: Date) {
  const text = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Ho_Chi_Minh' }).format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

type DashboardPageProps = {
  data: DashboardData;
  timer: ActiveTimer | null;
  onCreateTask: () => void;
  onStopTimer: () => void;
};

export function DashboardPage({ data, timer, onCreateTask, onStopTimer }: DashboardPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-accent">{formatToday(new Date())}</p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight">Chào {data.userName},</h1>
          <p className="mt-1.5 text-sm text-muted">Đây là những việc cần bạn tập trung hôm nay.</p>
        </div>
        <Button size="sm" onClick={onCreateTask}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          Tạo nhiệm vụ
        </Button>
      </header>

      <TaskStatCards stats={data.stats} />

      {timer && <ActiveTimerCard timer={timer} onStop={onStopTimer} />}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <AttentionTaskList tasks={data.attentionTasks} />
        <ActiveProjectList projects={data.activeProjects} />
      </div>
    </div>
  );
}
