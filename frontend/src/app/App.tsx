import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  WelcomePage,
} from '../features/auth';
import { previewRegistration } from '../features/auth/mocks/previewRegistration';
import { DashboardPage } from '../features/dashboard';
import {
  MyProjectsPage,
  MyInvitationsPage,
  ProjectDetailPage,
  useProjects,
  findProject,
} from '../features/projects';
import {
  MyTasksPage,
  useTasks,
  addTask,
  selectProjectTasks,
  summarizeTasks,
} from '../features/tasks';
import { TimerPill } from '../features/time-tracking';
import { createPreviewTimer } from '../features/time-tracking/mocks/createPreviewTimer';
import { usePreviewTimer } from '../features/time-tracking/mocks/usePreviewTimer';
import { AppLayout } from './layouts/AppLayout';
import { appPreview } from './mocks/appPreview';
import { RouteNoticePage } from './pages/RouteNoticePage';
import ServiceStatusPage from './pages/ServiceStatusPage';
import { navigateTo } from './router/location';
import { resolveRoute } from './router/routes';
import { useClientNavigation } from './router/useClientNavigation';
import { usePathname } from './router/usePathname';

export default function App() {
  const pathname = usePathname();
  useClientNavigation();
  const route = resolveRoute(pathname);
  const projects = useProjects();
  const tasks = useTasks();
  const { timer, stopTimer } = usePreviewTimer(createPreviewTimer);
  const progressByProject = Object.fromEntries(
    projects.map((project) => [
      project.id,
      summarizeTasks(selectProjectTasks(tasks, project.id)).progress,
    ]),
  );
  const personalTasks = tasks
    .filter((task) => task.assignee.isCurrentUser)
    .map((task) => {
      const project = projects.find((item) => item.id === task.projectId);
      return {
        ...task,
        projectName: project?.name ?? 'Dự án',
        projectCode: project?.code ?? 'PR',
        projectTone: 'bg-tint text-accent',
        deadline: task.deadline ?? 'Chưa đặt hạn',
      };
    });
  const shell = { ...appPreview.shell, myTaskCount: personalTasks.length };

  if (route.kind === 'welcome') return <WelcomePage />;
  if (route.kind === 'services') return <ServiceStatusPage />;
  if (route.kind === 'register')
    return <RegisterPage register={previewRegistration} />;
  if (route.kind === 'login') return <LoginPage />;
  if (route.kind === 'forgot-password') return <ForgotPasswordPage />;

  const projectMatch = pathname.match(/^\/projects\/([^/]+)$/);
  const project = projectMatch
    ? findProject(projects, projectMatch[1])
    : undefined;
  const content = projectMatch ? (
    project ? (
      <ProjectDetailPage
        key={project.id}
        project={project}
        tasks={selectProjectTasks(tasks, project.id)}
        onCreateTask={addTask}
      />
    ) : (
      <RouteNoticePage notFound />
    )
  ) : pathname === '/invitations' || pathname === '/my-invitations' ? (
    <MyInvitationsPage />
  ) : pathname === '/my-tasks' || pathname === '/tasks' ? (
    <MyTasksPage tasks={personalTasks} />
  ) : pathname === '/my-projects' || pathname === '/projects' ? (
    <MyProjectsPage progressByProject={progressByProject} />
  ) : route.kind === 'dashboard' ? (
    <DashboardPage
      data={appPreview.dashboard}
      timer={timer}
      onStopTimer={stopTimer}
      onCreateTask={() => navigateTo('/tasks/new')}
    />
  ) : (
    <RouteNoticePage
      title={route.kind === 'placeholder' ? route.title : undefined}
      notFound={route.kind === 'not-found'}
    />
  );

  return (
    <AppLayout
      data={shell}
      title={project?.name ?? 'Không gian cá nhân'}
      timer={timer && <TimerPill timer={timer} onStop={stopTimer} />}
    >
      <p className="mb-6 rounded-xl border border-line bg-panel/50 px-4 py-3 text-xs leading-5 text-muted">
        Bản xem trước giao diện · Dữ liệu mẫu được giữ khi chuyển trang và đặt
        lại khi tải lại trình duyệt.
      </p>
      {content}
    </AppLayout>
  );
}
