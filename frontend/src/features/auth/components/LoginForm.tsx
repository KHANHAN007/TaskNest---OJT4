import { useState, type FormEvent } from 'react';
import { Button } from '../../../shared/ui/Button';
import { PasswordField } from '../../../shared/ui/PasswordField';
import { TextField } from '../../../shared/ui/TextField';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('Đây là bản mẫu giao diện. Chức năng đăng nhập chưa được kết nối với hệ thống.');
    setPassword('');
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7 space-y-5">
      <TextField label="Email" name="email" type="email" placeholder="ban@example.com" autoComplete="username" required value={email} onChange={(event) => { setEmail(event.target.value); setMessage(''); }} />
      <PasswordField label="Mật khẩu" name="password" placeholder="Nhập mật khẩu" autoComplete="current-password" required value={password} onChange={(event) => { setPassword(event.target.value); setMessage(''); }} />
      <div className="text-right"><a href="/forgot-password" className="text-xs font-medium text-accent hover:underline">Quên mật khẩu?</a></div>
      <Button type="submit" className="w-full">Đăng nhập</Button>
      <p className="text-center text-sm text-muted">Chưa có tài khoản? <a href="/register" className="font-semibold text-accent hover:underline">Đăng ký miễn phí</a></p>
      <p role="status" aria-live="polite" className="text-center text-xs leading-5 text-muted"><p className="text-center text-xs leading-5 text-muted">
        Đăng nhập để bắt đầu một ngày làm việc hiệu quả.
      </p>

        <div role="status" aria-live="polite" aria-atomic="true">
          {message && (
            <p className="text-center text-sm leading-6 text-muted">
              {message}
            </p>
          )}
        </div></p>
    </form>
  );
}
