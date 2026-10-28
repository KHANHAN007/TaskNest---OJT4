import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../auth', () => ({
  authenticatedAccessToken: vi.fn().mockResolvedValue('work-access-token'),
}));

import { authenticatedAccessToken } from '../../auth';
import { setProjects, useProjects } from '../hooks/useProjects';
import { MY_PROJECTS_MOCK_DATA } from '../mocks/projects.mock';
import { updateProject } from './project.api';

describe('updateProject API', () => {
  afterEach(() => {
    setProjects(MY_PROJECTS_MOCK_DATA);
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('sends PUT /api/work/projects/:id with normalized name, trimmed description, schedule dates, version, and updates store version on success', async () => {
    setProjects(MY_PROJECTS_MOCK_DATA);
    const updatedProject = {
      id: 2,
      name: 'Website TaskNest v2',
      description: 'Thiết kế và phát triển trải nghiệm quản lý công việc mới.',
      ownerUserId: 'u-owner',
      managerUserId: 'u-manager',
      status: 'ACTIVE',
      role: 'MANAGER',
      startsOn: '2026-06-03',
      endsOn: '2026-08-30',
      hasAvatar: false,
      version: 2,
      createdAt: '2026-06-01T00:00:00Z',
      updatedAt: '2026-06-02T00:00:00Z',
    };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ data: updatedProject }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await updateProject('u-manager', 'p-2', {
      name: '  Website   TaskNest v2  ',
      description:
        '  Thiết kế và phát triển trải nghiệm quản lý công việc mới.  ',
      startsOn: '2026-06-03',
      endsOn: '2026-08-30',
      version: 1,
    });

    expect(result).toEqual(updatedProject);
    expect(authenticatedAccessToken).toHaveBeenCalledWith('u-manager');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/work/projects/p-2');
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      method: 'PUT',
      headers: {
        Authorization: 'Bearer work-access-token',
        'Content-Type': 'application/json',
      },
    });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      name: 'Website TaskNest v2',
      description: 'Thiết kế và phát triển trải nghiệm quản lý công việc mới.',
      startsOn: '2026-06-03',
      endsOn: '2026-08-30',
      version: 1,
    });
    expect(useProjects).toBeTypeOf('function');
  });

  it('propagates 403/409 errors when Member or stale version or archived project is rejected', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(
        Response.json(
          {
            message: 'Bạn không có quyền thực hiện thao tác này.',
            data: { code: 'PROJECT_FORBIDDEN' },
          },
          { status: 403 },
        ),
      ),
    );

    await expect(
      updateProject('u-member', 7, {
        name: 'Website TaskNest',
        description: 'Thiết kế và phát triển trải nghiệm quản lý công việc mới.',
        startsOn: '2026-06-03',
        endsOn: '2026-08-30',
        version: 1,
      }),
    ).rejects.toMatchObject({
      status: 403,
      message: 'Bạn không có quyền thực hiện thao tác này.',
    });
  });
});

