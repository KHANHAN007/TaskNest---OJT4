import { AppLayout } from '../../../app/layouts/AppLayout';
import { MyTasksView } from '../components/MyTasksView';

export function MyTasksPage() {
  return (
    <AppLayout title="Không gian cá nhân">
      <MyTasksView />
    </AppLayout>
  );
}
