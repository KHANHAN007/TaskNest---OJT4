import { authenticatedAccessToken } from '../../auth';
import { requestJson } from '../../../shared/api/client';
import { updateProjectDetails } from '../hooks/useProjects';
import type { ProjectRole, ProjectStatus } from '../model/project.types';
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
  updateProjectDetails(
    {
      id: String(projectId),
      name: response.data.name,
      description: response.data.description,
      startDate: response.data.startsOn,
      endDate: response.data.endsOn,
      version: payload.version,
    },
    response.data.version,
  );
  return response.data;
}

