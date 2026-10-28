import { useSyncExternalStore, type SetStateAction } from 'react';
import { MY_PROJECTS_MOCK_DATA } from '../mocks/projects.mock';
import type { MyProjectItem, UpdateProjectInput } from '../model/project.types';
import {
  canEditProject,
  formatProjectDateRange,
  generateProjectCode,
  normalizeProjectName,
} from '../model/project.validation';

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
export function updateProjectDetails(
  updated: UpdateProjectInput,
  nextVersion?: number,
): boolean {
  const target = projects.find((item) => item.id === updated.id);
  if (!target || !canEditProject(target)) {
    return false;
  }
  if (
    typeof updated.version !== 'number' ||
    target.version === undefined ||
    target.version !== updated.version
  ) {
    return false;
  }
  const resolvedVersion = nextVersion ?? updated.version + 1;
  const normalizedName = normalizeProjectName(updated.name);
  const trimmedDescription = updated.description.trim();
  setProjects((previous) =>
    previous.map((item) =>
      item.id === updated.id
        ? {
            ...item,
            name: normalizedName,
            code: generateProjectCode(normalizedName),
            description: trimmedDescription,
            startDate: updated.startDate,
            endDate: updated.endDate,
            dateRange: formatProjectDateRange(updated.startDate, updated.endDate),
            updatedAt: 'Vừa cập nhật xong',
            updatedAtMs: Date.now(),
            version: resolvedVersion,
          }
        : item,
    ),
  );
  return true;
}
export function useProjects() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
