import { AppLayout } from '../../../app/layouts/AppLayout';
import { PersonalInvitationsView } from '../components/PersonalInvitationsView';

export function MyInvitationsPage() {
  return (
    <AppLayout title="Không gian cá nhân">
      <PersonalInvitationsView />
    </AppLayout>
  );
}
