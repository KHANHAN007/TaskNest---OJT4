import { AuthCardLayout } from '../components/AuthCardLayout';
import { LoginForm } from '../components/LoginForm';

export function LoginPage() {
  return (
    <AuthCardLayout>
      <div className="text-center">
        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-accent">Chào mừng trở lại</p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Đăng nhập vào TaskNest</h1>
        <p className="mt-3 text-sm leading-6 text-muted">Tiếp tục công việc cùng nhóm của bạn.</p>
      </div>
      <LoginForm />
    </AuthCardLayout>
  );
}
