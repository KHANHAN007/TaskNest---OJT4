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
import { navigateTo, replaceTo } from './router/location';
import { resolveRoute, safeReturnTo } from './router/routes';
import { useClientNavigation } from './router/useClientNavigation';
import { usePathname } from './router/usePathname';

export default function App() {
  const pathname = usePathname();
  const finishVerification = useCallback(() => replaceTo('/login', { emailVerified: true }), []);
  useClientNavigation();
  const route = resolveRoute(pathname);
  if (route.kind === 'welcome') return <WelcomePage />;
  if (route.kind === 'services') return <ProtectedRoute pathname={pathname}><ServiceStatusPage /></ProtectedRoute>;
  if (route.kind === 'register') return <RegisterPage register={registerAccount} onRegistered={(email) => navigateTo('/verify-email', { verificationEmail: email })} />;
  if (route.kind === 'verify-email') return <VerifyEmailPage key={window.location.search} onVerified={finishVerification} />;
  if (route.kind === 'login') return <LoginPage emailVerified={window.history.state?.emailVerified === true} onVerificationRequired={(email) => navigateTo('/verify-email', { verificationEmail: email })} onSuccess={() => replaceTo(safeReturnTo(new URLSearchParams(window.location.search).get('returnTo')))} />;
  if (route.kind === 'forgot-password') return <ForgotPasswordPage />;
  return <ProtectedRoute pathname={pathname}>
    {route.kind === 'session' ? <SessionPage /> : <WorkspacePreview pathname={pathname} />}
  </ProtectedRoute>;
}

function WorkspacePreview({ pathname }: { pathname: string }) {
  const route = resolveRoute(pathname);
  const session = useSession();
  const sessionUser = session.status === 'authenticated' ? session.user : undefined;
  const avatarUrl = useAvatarUrl(sessionUser?.id, sessionUser?.hasAvatar, sessionUser?.version);
  const shell = sessionUser ? { ...appPreview.shell, user: { ...appPreview.shell.user, name: sessionUser.fullName, initials: sessionUser.fullName.split(/\s+/).map((part) => part[0]).slice(-2).join('').toUpperCase(), specialty: sessionUser.email, avatarUrl } } : appPreview.shell;
  const { timer, stopTimer } = usePreviewTimer(createPreviewTimer);
  return (
    <AppLayout data={shell} actions={route.kind === 'profile' ? undefined : <LogoutButton />} timer={timer && <TimerPill timer={timer} onStop={stopTimer} />}>
      {route.kind !== 'profile' && <p className="mb-5 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">Bản xem trước: dữ liệu và thao tác ghi giờ chỉ dùng minh họa; tải lại trang sẽ khôi phục dữ liệu mẫu.</p>}
      {route.kind === 'profile' ? <ProfilePage /> : route.kind === 'dashboard'
        ? <DashboardPage data={appPreview.dashboard} timer={timer} onStopTimer={stopTimer} onCreateTask={() => navigateTo('/tasks/new')} />
        : <RouteNoticePage title={route.kind === 'placeholder' ? route.title : undefined} notFound={route.kind === 'not-found'} />}
    </AppLayout>
  );
}
