import { useSyncExternalStore } from 'react';
import { INITIAL_PROJECT_TASKS } from '../mocks/tasks.mock';
import type { Task } from '../model/task.types';

let tasks = INITIAL_PROJECT_TASKS.map((task) => ({
  ...task,
  projectId: 'p-1',
}));
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const getSnapshot = () => tasks;
export function addTask(task: Task) {
  const nextNumber =
    Math.max(
      0,
      ...tasks.map((item) => Number(item.code.replace(/^TSK-/, '')) || 0),
    ) + 1;
  tasks = [{ ...task, code: `TSK-${nextNumber}` }, ...tasks];
  listeners.forEach((listener) => listener());
}
export function useTasks() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
