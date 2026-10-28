import { useCallback } from 'react';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  WelcomePage,
  VerifyEmailPage,
  registerAccount,
  SessionPage,
  useSession,
  LogoutButton,
} from '../features/auth';
import { ProfilePage, useAvatarUrl } from '../features/profile';
import { DashboardPage } from '../features/dashboard';
import { ProtectedRoute } from './router/ProtectedRoute';
import {
  MyProjectsPage,
  MyInvitationsPage,
  ProjectDetailPage,
  useProjectCollection,
  loadProjects,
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
import { navigateTo, replaceTo } from './router/location';
import { resolveRoute, safeReturnTo } from './router/routes';
import { useClientNavigation } from './router/useClientNavigation';
import { usePathname } from './router/usePathname';

export default function App() {
  const pathname = usePathname();
  useClientNavigation();
  const route = resolveRoute(pathname);
  const finishVerification = useCallback(
    () => replaceTo('/login', { emailVerified: true }),
    [],
  );
  if (route.kind === 'welcome') return <WelcomePage />;
  if (route.kind === 'register')
    return (
      <RegisterPage
        register={registerAccount}
        onRegistered={(email) =>
          navigateTo('/verify-email', { verificationEmail: email })
        }
      />
    );
  if (route.kind === 'verify-email')
    return (
      <VerifyEmailPage
        key={window.location.search}
        onVerified={finishVerification}
      />
    );
  if (route.kind === 'login')
    return (
      <LoginPage
        emailVerified={window.history.state?.emailVerified === true}
        onVerificationRequired={(email) =>
          navigateTo('/verify-email', { verificationEmail: email })
        }
        onSuccess={() =>
          replaceTo(
            safeReturnTo(
              new URLSearchParams(window.location.search).get('returnTo'),
            ),
          )
        }
      />
    );
  if (route.kind === 'forgot-password') return <ForgotPasswordPage />;
  return (
    <ProtectedRoute pathname={pathname}>
      {route.kind === 'services' ? (
        <ServiceStatusPage />
      ) : route.kind === 'session' ? (
        <SessionPage />
      ) : (
        <WorkspacePreview pathname={pathname} />
      )}
    </ProtectedRoute>
  );
}

function WorkspacePreview({ pathname }: { pathname: string }) {
  const route = resolveRoute(pathname);
  const session = useSession();
  const sessionUser =
    session.status === 'authenticated' ? session.user : undefined;
  const avatarUrl = useAvatarUrl(
    sessionUser?.id,
    sessionUser?.hasAvatar,
    sessionUser?.version,
  );
  const collection = useProjectCollection(sessionUser?.id);
  const projects = collection.projects;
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
  const shell = {
    ...appPreview.shell,
    recentProjects: projects.filter(project => project.status === 'ACTIVE').slice(0, 5).map(project => ({
      id: project.id, name: project.name, initial: project.code, tone: 'accent' as const,
    })),
    myTaskCount: personalTasks.length,
    user: sessionUser
      ? {
          ...appPreview.shell.user,
          name: sessionUser.fullName,
          initials: sessionUser.fullName
            .trim()
            .split(/\s+/)
            .map((part) => part[0])
            .slice(-2)
            .join('')
            .toUpperCase(),
          specialty: sessionUser.jobTitle || sessionUser.email,
          avatarUrl,
        }
      : appPreview.shell.user,
  };

  const projectMatch = pathname.match(/^\/projects\/([^/]+)$/);
  const project = projectMatch
    ? findProject(projects, projectMatch[1])
    : undefined;
  const projectRoute = Boolean(projectMatch) || pathname === '/my-projects' || pathname === '/projects';
  const content = projectRoute && collection.status !== 'ready' ? (
    <div role="status" className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">
      {collection.status === 'error' ? collection.error : 'Đang tải dự án...'}
      {collection.status === 'error' && <button className="ml-3 text-accent" onClick={() => { if (sessionUser) void loadProjects(sessionUser.id); }}>Thử lại</button>}
    </div>
  ) :
    route.kind === 'profile' ? (
      <ProfilePage />
    ) : projectMatch ? (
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
      actions={route.kind === 'profile' ? undefined : <LogoutButton />}
      title={project?.name ?? 'Không gian cá nhân'}
      timer={timer && <TimerPill timer={timer} onStop={stopTimer} />}
    >
      {route.kind !== 'profile' && (
        <p className="mb-6 rounded-xl border border-line bg-panel/50 px-4 py-3 text-xs leading-5 text-muted">
          Dự án được lưu trên hệ thống. Các màn hình công việc, lời mời và thống kê hiện còn sử dụng dữ liệu mẫu.
        </p>
      )}
      {content}
    </AppLayout>
  );
}
