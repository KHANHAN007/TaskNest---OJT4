import { describe, expect, it } from 'vitest';
import { findProject } from './project.navigation';
import { MY_PROJECTS_MOCK_DATA } from '../mocks/projects.mock';

describe('project navigation', () => {
  it('resolves existing sidebar links and canonical IDs to the same project', () => {
    expect(findProject(MY_PROJECTS_MOCK_DATA, 'p1')).toBe(
      findProject(MY_PROJECTS_MOCK_DATA, 'p-1'),
    );
    expect(findProject(MY_PROJECTS_MOCK_DATA, 'brand-refresh')?.id).toBe('p-2');
  });
  it('uses IDs even when two projects have identical names containing TaskNest', () => {
    const projects = [
      { ...MY_PROJECTS_MOCK_DATA[0], id: 'mobile', name: 'TaskNest Mobile' },
      { ...MY_PROJECTS_MOCK_DATA[0], id: 'desktop', name: 'TaskNest Mobile' },
    ];
    expect(findProject(projects, 'mobile')?.id).toBe('mobile');
    expect(findProject(projects, 'desktop')?.id).toBe('desktop');
    expect(findProject(projects, 'tasknest-mobile')).toBeUndefined();
  });
});
