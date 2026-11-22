import { InlineAiHint, useDashboardAiBrief } from '../../ai';
import { Button } from '../../../shared/ui/Button';
import { ActiveProjectList } from '../components/ActiveProjectList';
import { ActiveTimerCard, type ActiveTimer } from '../../time-tracking';
import { AttentionTaskList } from '../components/AttentionTaskList';
import { TaskStatCards } from '../components/TaskStatCards';
import type { DashboardData } from '../model/dashboard.types';
import { PageHeader } from '../../../shared/ui/PageHeader';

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
  const ai = useDashboardAiBrief();
  const insights = ai.brief?.insights;
  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-5">
      <section className="dashboard-summary rounded-2xl border border-line bg-surface p-4 shadow-panel sm:p-6">
        <PageHeader
          eyebrow={formatToday(new Date())}
          title={`Chào ${data.userName}`}
          description="Đây là những việc cần bạn tập trung hôm nay."
          actions={<Button icon="plus" onClick={onCreateTask}>Tạo nhiệm vụ</Button>}
        />
        <div className="mt-4 sm:mt-5">
          <TaskStatCards stats={data.stats} />
        </div>
      </section>

      {timer && <ActiveTimerCard timer={timer} onStop={onStopTimer} />}

      <div className="overview-columns">
        {[
          { id: 'dashboard-awaiting', title: 'Chờ duyệt', description: 'Nhiệm vụ của bạn đã gửi và đang chờ duyệt.', tasks: data.awaitingTasks, label: 'Chờ duyệt', href: '/my-tasks?scope=active&status=awaiting_review' },
          { id: 'dashboard-review', title: 'Cần duyệt', description: 'Nhiệm vụ của người khác trong dự án bạn làm Owner/Manager.', tasks: data.reviewTasks, label: 'Cần bạn duyệt', href: '/tasks-needing-review' },
        ].map(section => <section key={section.id} id={section.id} className="panel scroll-mt-20 p-5">
          <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">{section.title}</h2><a className="text-sm font-medium text-accent" href={section.href}>Xem tất cả →</a></div>
          <p className="mt-1 text-sm text-muted">{section.description}</p>
          {section.tasks?.length ? <ul className="mt-4 divide-y divide-line">{section.tasks.map(task => <li key={task.id}><a className="flex items-center justify-between gap-4 py-4 hover:text-accent" href={`/tasks/${task.id}`}><span className="min-w-0"><strong className="block">{task.title}</strong><small className="text-muted">{task.projectName} · {task.assigneeName}</small><InlineAiHint text={insights?.taskHints[task.id]} /></span><span className="shrink-0 rounded-md bg-review-soft px-2 py-1 text-xs font-semibold text-review">{section.label} →</span></a></li>)}</ul> : <p className="py-6 text-sm text-muted">Không có nhiệm vụ {section.title.toLowerCase()}.</p>}
        </section>)}
      </div>
      <div className="overview-columns">
        <AttentionTaskList tasks={data.attentionTasks} taskHints={insights?.taskHints} />
        <ActiveProjectList projects={data.activeProjects} />
      </div>
    </div>
  );
}
