import { authenticatedAccessToken } from '../../auth';
import { requestJson } from '../../../shared/api/client';
import type { CreateProjectInput, ProjectRole, ProjectStatus } from '../model/project.types';
import { normalizeProjectName } from '../model/project.validation';

export interface ProjectApiResponse {
  id: number;
  name: string;
  description: string;
  ownerUserId: string;
  managerUserId: string | null;
  status: ProjectStatus;
  role: 'OWNER' | 'MANAGER' | 'MEMBER' | ProjectRole;
  startsOn: string;
  endsOn: string;
  hasAvatar: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectPageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface ProjectListQueryParams {
  q?: string;
  status?: ProjectStatus;
  role?: ProjectRole;
  page?: number;
  size?: number;
  sort?: 'UPDATED_DESC' | 'NAME_ASC' | 'NAME_DESC';
}

export interface UpdateProjectRequestPayload {
  name: string;
  description: string;
  startsOn: string;
  endsOn: string;
  version: number;
}

export async function updateProject(
  userId: string,
  projectId: string | number,
  payload: UpdateProjectRequestPayload,
): Promise<ProjectApiResponse> {
  requireProjectId(projectId);
  const accessToken = await authenticatedAccessToken(userId);
  const response = await requestJson<{ data: ProjectApiResponse }>(
    `/api/work/projects/${encodeURIComponent(String(projectId))}`,
    {
      method: 'PUT',
      accessToken,
      body: {
        name: normalizeProjectName(payload.name),
        description: payload.description.trim(),
        startsOn: payload.startsOn,
        endsOn: payload.endsOn,
        version: payload.version,
      },
    },
  );
  return response.data;
}

export function requireProjectId(id: string | number) {
  if (!/^[1-9][0-9]*$/.test(String(id))) {
    throw new Error('ID dự án không hợp lệ. Vui lòng tải lại danh sách dự án.');
  }
}

export type ProjectListResult = ProjectApiResponse[] & {
  pageResponse?: ProjectPageResponse<ProjectApiResponse>;
};

export async function listProjects(
  userId: string,
  params?: ProjectListQueryParams,
): Promise<ProjectListResult> {
  const accessToken = await authenticatedAccessToken(userId);
  const query = new URLSearchParams();
  if (params?.q) query.set('q', params.q);
  if (params?.status) query.set('status', params.status);
  if (params?.role) query.set('role', params.role);
  if (params?.page !== undefined) query.set('page', String(params.page));
  if (params?.size !== undefined) query.set('size', String(params.size));
  if (params?.sort) query.set('sort', params.sort);

  const qs = query.toString();
  const url = qs ? `/api/work/projects?${qs}` : '/api/work/projects';

  const response = await requestJson<{
    data: ProjectPageResponse<ProjectApiResponse> | ProjectApiResponse[];
  }>(url, { accessToken });

  if (Array.isArray(response.data)) {
    const list = [...response.data] as ProjectListResult;
    list.pageResponse = {
      content: response.data,
      page: 0,
      size: response.data.length,
      totalElements: response.data.length,
      totalPages: response.data.length > 0 ? 1 : 0,
    };
    return list;
  }

  const pageData = response.data;
  const list = [...pageData.content] as ProjectListResult;
  list.pageResponse = pageData;
  return list;
}

export async function createProject(
  userId: string,
  input: CreateProjectInput,
): Promise<ProjectApiResponse> {
  const accessToken = await authenticatedAccessToken(userId);
  const response = await requestJson<{ data: ProjectApiResponse }>('/api/work/projects', {
    method: 'POST',
    accessToken,
    body: {
      name: normalizeProjectName(input.name),
      description: input.description.trim(),
      startsOn: input.startDate,
      endsOn: input.endDate,
    },
  });
  return response.data;
}

export async function getProject(
  userId: string,
  projectId: string,
): Promise<ProjectApiResponse> {
  requireProjectId(projectId);
  const accessToken = await authenticatedAccessToken(userId);
  const response = await requestJson<{ data: ProjectApiResponse }>(
    `/api/work/projects/${projectId}`,
    { accessToken },
  );
  return response.data;
}
