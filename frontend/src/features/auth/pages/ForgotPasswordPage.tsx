import { AuthCardLayout } from '../components/AuthCardLayout';
import { ForgotPasswordForm } from '../components/ForgotPasswordForm';

export function ForgotPasswordPage() {
  return (
    <AuthCardLayout>
      <div className="text-center">
        <span aria-hidden="true" className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-tint text-accent">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
        </span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-accent">Khôi phục tài khoản</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Quên mật khẩu?</h1>
        <p className="mt-3 text-sm leading-6 text-muted">Nhập email của bạn để nhận hướng dẫn đặt lại mật khẩu.</p>
      </div>
      <ForgotPasswordForm />
    </AuthCardLayout>
  );
}
