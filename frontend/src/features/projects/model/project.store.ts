import {
  createProject,
  listProjects,
  type ProjectApiResponse,
  type ProjectListQueryParams,
} from '../api/project.api';
import { mapProject } from './project.mapping';
import type { CreateProjectInput, MyProjectItem } from './project.types';

type Snapshot = {
  userId?: string;
  projects: MyProjectItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  status: 'idle' | 'loading' | 'ready' | 'error';
  error?: string;
};

const empty: MyProjectItem[] = [];
let snapshot: Snapshot = {
  projects: empty,
  page: 0,
  size: 20,
  totalElements: 0,
  totalPages: 0,
  status: 'idle',
};
let generation = 0;
const listeners = new Set<() => void>();

export const subscribeProjects = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getProjectSnapshot = () => snapshot;

function publish(next: Snapshot) {
  snapshot = next;
  listeners.forEach((listener) => listener());
}

export function clearProjects() {
  generation++;
  publish({
    projects: empty,
    page: 0,
    size: 20,
    totalElements: 0,
    totalPages: 0,
    status: 'idle',
  });
}

export async function loadProjects(
  userId: string,
  params?: ProjectListQueryParams,
) {
  const request = ++generation;
  publish({
    ...snapshot,
    userId,
    projects: snapshot.userId === userId ? snapshot.projects : empty,
    status: 'loading',
  });
  try {
    const data = await listProjects(userId, params);
    if (request !== generation) return;
    const pageResp = data.pageResponse;
    publish({
      userId,
      projects: data.map(mapProject),
      page: pageResp?.page ?? 0,
      size: pageResp?.size ?? data.length,
      totalElements: pageResp?.totalElements ?? data.length,
      totalPages: pageResp?.totalPages ?? (data.length > 0 ? 1 : 0),
      status: 'ready',
    });
  } catch (error) {
    if (request !== generation) return;
    publish({
      userId,
      projects: empty,
      page: 0,
      size: 20,
      totalElements: 0,
      totalPages: 0,
      status: 'error',
      error: error instanceof Error ? error.message : 'Không thể tải dự án.',
    });
  }
}

export function acceptProject(userId: string, data: ProjectApiResponse) {
  if (snapshot.userId !== userId) return;
  // A list request started before this write must not replace its result.
  generation++;
  const project = mapProject(data);
  const updatedProjects = [
    project,
    ...snapshot.projects.filter((item) => item.id !== project.id),
  ];
  publish({
    ...snapshot,
    userId,
    status: 'ready',
    projects: updatedProjects,
    totalElements: Math.max(snapshot.totalElements, updatedProjects.length),
  });
}

export async function createStoredProject(
  userId: string,
  input: CreateProjectInput,
) {
  const result = await createProject(userId, input);
  acceptProject(userId, result);
  return result;
}
