import { ForgotPasswordPage, LoginPage, RegisterPage, WelcomePage } from '../features/auth';
import { previewRegistration } from '../features/auth/mocks/previewRegistration';
import { MyInvitationsPage } from '../features/projects';
import ServiceStatusPage from './pages/ServiceStatusPage';
import { usePathname } from './router/usePathname';

export default function App() {
  const pathname = usePathname();
  // Temporary entry points until the team integrates the application router.
  if (pathname === '/dev/services') return <ServiceStatusPage />;
  if (pathname === '/register') return <RegisterPage register={previewRegistration} />;
  if (pathname === '/login') return <LoginPage />;
  if (pathname === '/forgot-password') return <ForgotPasswordPage />;
  if (pathname === '/invitations' || pathname === '/my-invitations') return <MyInvitationsPage />;
  return <WelcomePage />;
}
