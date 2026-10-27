import { ForgotPasswordPage, LoginPage, RegisterPage, WelcomePage } from '../features/auth';
import { previewRegistration } from '../features/auth/mocks/previewRegistration';
import { DashboardPage } from '../features/dashboard';
import { MyProjectsPage, PersonalInvitationsView } from '../features/projects';
import { MyTasksPage, ProjectTasksPage } from '../features/tasks';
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

  if (route.kind === 'welcome') return <WelcomePage />;
  if (route.kind === 'services') return <ServiceStatusPage />;
  if (route.kind === 'register') return <RegisterPage register={previewRegistration} />;
  if (route.kind === 'login') return <LoginPage />;
  if (route.kind === 'forgot-password') return <ForgotPasswordPage />;

  // Specific completed features
  if (pathname === '/invitations' || pathname === '/my-invitations') {
    return (
      <AppLayout title="Không gian cá nhân">
        <PersonalInvitationsView />
      </AppLayout>
    );
  }
  if (pathname === '/my-tasks') {
    return <MyTasksPage />;
  }
  if (pathname === '/my-projects' || pathname === '/projects') {
    return <MyProjectsPage />;
  }
  if (pathname.startsWith('/projects/') || pathname === '/tasks') {
    return <ProjectTasksPage />;
  }

  return <WorkspacePreview pathname={pathname} />;
}

function WorkspacePreview({ pathname }: { pathname: string }) {
  const route = resolveRoute(pathname);
  const { timer, stopTimer } = usePreviewTimer(createPreviewTimer);
  return (
    <AppLayout data={appPreview.shell} timer={timer && <TimerPill timer={timer} onStop={stopTimer} />}>
      <p className="mb-5 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
        Bản xem trước: dữ liệu và thao tác ghi giờ chỉ dùng minh họa; tải lại trang sẽ khôi phục dữ liệu mẫu.
      </p>
      {route.kind === 'dashboard' ? (
        <DashboardPage
          data={appPreview.dashboard}
          timer={timer}
          onStopTimer={stopTimer}
          onCreateTask={() => navigateTo('/tasks/new')}
        />
      ) : (
        <RouteNoticePage title={route.kind === 'placeholder' ? route.title : undefined} notFound={route.kind === 'not-found'} />
      )}
    </AppLayout>
  );
}
