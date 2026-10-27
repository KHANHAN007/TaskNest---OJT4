import { ForgotPasswordPage, LoginPage, RegisterPage, WelcomePage } from '../features/auth';
import { previewRegistration } from '../features/auth/mocks/previewRegistration';
import { DashboardPage } from '../features/dashboard';
import { dashboardPreview } from '../features/dashboard/mocks/dashboardPreview';
import { AppLayout } from './layouts/AppLayout';
import ServiceStatusPage from './pages/ServiceStatusPage';
import { usePathname } from './router/usePathname';

export default function App() {
  const pathname = usePathname();
  // Temporary entry points until the team integrates the application router.
  if (pathname === '/dev/services') return <ServiceStatusPage />;
  if (pathname === '/dashboard') return <AppLayout><DashboardPage data={dashboardPreview} /></AppLayout>;
  if (pathname === '/register') return <RegisterPage register={previewRegistration} />;
  if (pathname === '/login') return <LoginPage />;
  if (pathname === '/forgot-password') return <ForgotPasswordPage />;
  return <WelcomePage />;
}
