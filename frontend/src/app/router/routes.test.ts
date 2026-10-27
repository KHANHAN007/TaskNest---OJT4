import { describe, expect, it } from 'vitest';
import { resolveRoute } from './routes';

describe('route resolution', () => {
  it('keeps welcome separate from unknown URLs', () => {
    expect(resolveRoute('/').kind).toBe('welcome');
    for (const path of ['/unknown', '/dashboard/unknown', '/projects/a/unknown', '/toString']) {
      expect(resolveRoute(path).kind).toBe('not-found');
    }
  });

  it('resolves unfinished menu and detail URLs explicitly', () => {
    for (const path of ['/my-tasks', '/my-projects', '/my-time', '/invitations', '/notifications', '/profile', '/tasks/new', '/tasks/t1', '/projects/p1']) {
      expect(resolveRoute(path).kind).toBe('placeholder');
    }
    expect(resolveRoute('/tasks/new')).toEqual({ kind: 'placeholder', title: 'Tạo nhiệm vụ' });
  });

  it('resolves completed screens independently', () => {
    expect(resolveRoute('/dashboard').kind).toBe('dashboard');
    expect(resolveRoute('/login').kind).toBe('login');
    expect(resolveRoute('/register').kind).toBe('register');
    expect(resolveRoute('/forgot-password').kind).toBe('forgot-password');
  });
});
