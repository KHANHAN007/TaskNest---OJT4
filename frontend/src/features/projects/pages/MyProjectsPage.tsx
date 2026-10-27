import { AppLayout } from '../../../app/layouts/AppLayout';
import { MyProjectsView } from '../components/MyProjectsView';

export function MyProjectsPage() {
  return (
    <AppLayout title="Không gian cá nhân">
      <MyProjectsView />
    </AppLayout>
  );
}
