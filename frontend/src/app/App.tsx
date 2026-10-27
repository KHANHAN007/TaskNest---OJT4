import { ForgotPasswordPage, LoginPage, RegisterPage, WelcomePage } from '../features/auth';
import { previewRegistration } from '../features/auth/mocks/previewRegistration';
import { DashboardPage } from '../features/dashboard';
import { dashboardPreview } from '../features/dashboard/mocks/dashboardPreview';
import { MyProjectsPage, PersonalInvitationsView } from '../features/projects';
import { MyTasksPage, ProjectTasksPage } from '../features/tasks';
import { AppLayout } from './layouts/AppLayout';
import ServiceStatusPage from './pages/ServiceStatusPage';
import { usePathname } from './router/usePathname';

export default function App() {
  const pathname = usePathname();
  // Temporary entry points until the team integrates the application router.
  if (pathname === '/dev/services') return <ServiceStatusPage />;
  if (pathname === '/dashboard') return <AppLayout><DashboardPage data={dashboardPreview} /></AppLayout>;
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
  if (pathname === '/projects/website-tasknest' || pathname === '/tasks') {
    return <ProjectTasksPage />;
  }
  if (pathname === '/register') return <RegisterPage register={previewRegistration} />;
  if (pathname === '/login') return <LoginPage />;
  if (pathname === '/forgot-password') return <ForgotPasswordPage />;
  return <WelcomePage />;
}