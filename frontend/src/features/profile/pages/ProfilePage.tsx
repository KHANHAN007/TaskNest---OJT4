import { AccountSecurityPanel, LogoutButton, useSession } from '../../auth';
import { ProfileForm } from '../components/ProfileForm';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { AppearanceCard } from '../components/AppearanceCard';
import { useState } from 'react';
import { Tabs } from '../../../shared/ui/Tabs';
import { ProfessionalProfileSection } from '../components/ProfessionalProfileForm';

export function ProfilePage() {
  const session = useSession();
  const [tab, setTab] = useState<'professional' | 'account'>('professional');
  if (session.status !== 'authenticated') return null;
  return (
    <div
      className="profile-page mx-auto w-full"
      aria-labelledby="profile-title"
    >
      <PageHeader
        titleId="profile-title"
        eyebrow="HỒ SƠ"
        title="Hồ sơ cá nhân"
        description="Giới thiệu năng lực, tìm cơ hội hợp tác và quản lý tài khoản."
        actions={<LogoutButton />}
      />
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: 'professional', label: 'Hồ sơ nghề nghiệp' },
          { value: 'account', label: 'Tài khoản & bảo mật' },
        ]}
      />
      {tab === 'professional' ? (
        <div className="mt-5 max-w-4xl">
          <ProfessionalProfileSection
            user={session.user}
            onAccount={() => setTab('account')}
          />
        </div>
      ) : (
        <div className="profile-layout">
          <div className="min-w-0">
            <ProfileForm key={session.user.id} user={session.user} />
            <AccountSecurityPanel />
          </div>
          <AppearanceCard />
        </div>
      )}
    </div>
  );
}
