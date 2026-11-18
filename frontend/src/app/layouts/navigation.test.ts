import { describe, expect, it } from 'vitest';
import {
  discoveryNavigation,
  connectionNavigation,
  selectedNavigation,
  navigationArea,
  navigationTitle,
} from './navigation';

describe('shared platform navigation', () => {
  it('keeps public discovery and project execution in their corresponding areas', () => {
    for (const path of [
      '/requests',
      '/requests/12',
      '/teams',
      '/teams/3',
      '/members/00000000-0000-4000-8000-000000000001',
    ])
      expect(navigationArea(path)).toBe('discovery');
    for (const path of ['/dashboard', '/projects/12', '/my-tasks', '/profile'])
      expect(navigationArea(path)).toBe('work');
  });
  it('selects exactly one query-based discovery destination, retaining detail parents', () => {
    const items = [...discoveryNavigation, ...connectionNavigation];
    for (const item of items) {
      const url = new URL(item.href, 'https://tasknest.test');
      const selected = selectedNavigation(url.pathname, url.search);
      expect(items.filter((candidate) => candidate.href === selected)).toEqual([
        item,
      ]);
    }
    expect(selectedNavigation('/teams', '?view=unknown')).toBe('/teams');
    expect(selectedNavigation('/teams/7', '')).toBe('/teams');
    expect(selectedNavigation('/requests/12', '')).toBe('/requests');
  });
  it('uses page-specific breadcrumbs rather than describing all pages as projects', () => {
    expect(navigationTitle('/my-time', '')).toBe('Giờ làm của tôi');
    expect(navigationTitle('/teams', '?view=applications')).toBe(
      'Đơn ứng tuyển',
    );
    expect(navigationTitle('/requests', '?view=mine')).toBe('Yêu cầu đã đăng');
    expect(navigationTitle('/profile', '')).toBe('Hồ sơ cá nhân');
  });
});
