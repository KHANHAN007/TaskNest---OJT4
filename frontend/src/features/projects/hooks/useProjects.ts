import { useSyncExternalStore, type SetStateAction } from 'react';
import { MY_PROJECTS_MOCK_DATA } from '../mocks/projects.mock';
import type { MyProjectItem } from '../model/project.types';

let projects = MY_PROJECTS_MOCK_DATA;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const getSnapshot = () => projects;
export function setProjects(update: SetStateAction<MyProjectItem[]>) {
  projects = typeof update === 'function' ? update(projects) : update;
  listeners.forEach((listener) => listener());
}
export function useProjects() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
