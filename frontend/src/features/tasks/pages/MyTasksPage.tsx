import { MyTasksView } from '../components/MyTasksView';
import type { MyTaskItem } from '../model/task.types';

export function MyTasksPage({ tasks }: { tasks: MyTaskItem[] }) {
  return <MyTasksView tasks={tasks} />;
}
