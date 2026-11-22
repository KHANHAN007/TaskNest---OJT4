import { AccountSecurityPanel, LogoutButton, useSession } from '../../auth';
import { BrowserPushSettings } from '../../notifications/pages/BrowserPushSettings';
import { ProfileForm } from '../components/ProfileForm';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { AppearanceCard } from '../components/AppearanceCard';
import { useState } from 'react';
import { Tabs } from '../../../shared/ui/Tabs';
import { purposeLabels } from '../../../shared/account-purpose';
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
      <section className="my-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
        <div>
          <h2 className="text-sm font-semibold">
            Nhu cầu sử dụng ·{' '}
            {purposeLabels[session.user.accountPurpose ?? 'UNDECIDED']}
          </h2>
          <p className="mt-1 text-xs text-muted">
            {session.user.onboardingStatus === 'COMPLETED'
              ? 'Bạn có thể thay đổi lựa chọn và thông tin hợp tác bất cứ lúc nào.'
              : 'Thiết lập đang để sau. Tiếp tục từ phần đã lưu khi bạn sẵn sàng.'}
          </p>
        </div>
        <a
          className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-accent"
          href="/setup?returnTo=%2Fprofile"
        >
          {session.user.onboardingStatus === 'COMPLETED'
            ? 'Cập nhật nhu cầu sử dụng'
            : 'Tiếp tục thiết lập'}
        </a>
      </section>
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: 'professional', label: 'Hồ sơ nghề nghiệp' },
          { value: 'account', label: 'Tài khoản & bảo mật' },
        ]}
      />
      {tab === 'professional' ? (
        <div className="mt-5 min-w-0 w-full">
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
            <BrowserPushSettings key={session.user.id} userId={session.user.id} />
          </div>
          <AppearanceCard />
        </div>
      )}
    </div>
  );
}
