import { AuthCardLayout } from '../components/AuthCardLayout';
import { LoginForm } from '../components/LoginForm';

export function LoginPage({ onSuccess, onVerificationRequired, emailVerified = false }: { emailVerified?: boolean; onSuccess: () => void; onVerificationRequired: (email: string) => void }) {
  return (
    <AuthCardLayout>
      <div className="text-center">
        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-accent">Chào mừng trở lại</p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Đăng nhập vào TaskNest</h1>
        <p className="mt-3 text-sm leading-6 text-muted">Tiếp tục công việc cùng nhóm của bạn.</p>
      </div>
      {emailVerified && <p role="status" className="mt-6 rounded-xl bg-tint p-4 text-center text-sm text-accent">Email đã được xác minh. Bạn có thể đăng nhập.</p>}
      <LoginForm onSuccess={onSuccess} onVerificationRequired={onVerificationRequired} />
    </AuthCardLayout>
  );
}
