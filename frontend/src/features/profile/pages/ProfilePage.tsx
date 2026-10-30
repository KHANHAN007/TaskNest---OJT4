import { AccountSecurityPanel, LogoutButton, useSession } from '../../auth';
import { ProfileForm } from '../components/ProfileForm';

export function ProfilePage() {
  const session = useSession();
  if (session.status !== 'authenticated') return null;
  return <div className="mx-auto w-full max-w-4xl" aria-labelledby="profile-title">
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-bold tracking-wider text-accent">TÀI KHOẢN</p><h1 id="profile-title" className="mt-2 text-3xl font-semibold tracking-tight">Hồ sơ cá nhân</h1><p className="mt-2 text-sm text-muted">Thông tin hiển thị với những người cùng dự án.</p></div>
      <LogoutButton />
    </header>
    <div>
      <ProfileForm key={session.user.id} user={session.user} />
      <AccountSecurityPanel />
    </div>
  </div>;
}
