import { AuthCardLayout } from '../components/AuthCardLayout';
import { RegisterForm } from '../components/RegisterForm';
import type { RegisterHandler } from '../model/register.types';

export function RegisterPage({ register, onRegistered }: { register: RegisterHandler; onRegistered: (email: string) => void }) {
  return (
    <AuthCardLayout>
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Bắt đầu cùng TaskNest</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Tạo tài khoản</h1>
        <p className="mb-7 mt-3 text-sm leading-6 text-muted">Thiết lập hồ sơ để tham gia nhóm của bạn.</p>
      </div>
      <RegisterForm register={register} onRegistered={onRegistered} />
      <p className="mt-6 text-center text-sm text-muted">Đã có tài khoản? <a href="/login" className="font-semibold text-accent hover:underline">Đăng nhập</a></p>
      <p className="mt-5 text-center text-xs leading-5 text-muted">
        Cùng TaskNest tổ chức công việc và cộng tác hiệu quả hơn.
      </p>
    </AuthCardLayout>
  );
}
