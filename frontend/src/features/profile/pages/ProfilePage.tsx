import { AccountSecurityPanel, LogoutButton, useSession } from '../../auth';
import { ProfileForm } from '../components/ProfileForm';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { AppearanceCard } from '../components/AppearanceCard';

export function ProfilePage() {
  const session = useSession();
  if (session.status !== 'authenticated') return null;
  return <div className="profile-page mx-auto w-full" aria-labelledby="profile-title">
    <PageHeader titleId="profile-title" eyebrow="TÀI KHOẢN" title="Hồ sơ cá nhân" description="Thông tin hiển thị với những người cùng dự án." actions={<LogoutButton />} />
    <div className="profile-layout">
      <div className="min-w-0">
      <ProfileForm key={session.user.id} user={session.user} />
      <AccountSecurityPanel />
      </div>
      <AppearanceCard />
    </div>
  </div>;
}
