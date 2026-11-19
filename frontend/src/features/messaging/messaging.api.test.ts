import { describe, expect, it } from 'vitest';
import { chatLaunch, chatQuery } from './messaging.api';
import {
  requiresSession,
  resolveRoute,
  safeReturnTo,
} from '../../app/router/routes';
describe('messaging destinations', () => {
  it('keeps conversations private and allows returning to the selected thread', () => {
    expect(requiresSession('/messages')).toBe(true);
    expect(resolveRoute('/messages').kind).toBe('workspace');
    expect(safeReturnTo('/messages?conversation=12')).toBe(
      '/messages?conversation=12',
    );
    expect(chatQuery('?conversation=12')).toBe(12);
    for (const value of ['0', '-1', '1abc', '9007199254740992', '../2'])
      expect(chatQuery('?conversation=' + value)).toBeNull();
  });
  it('accepts only canonical account IDs and positive room scopes', () => {
    expect(chatLaunch('?user=00000000-0000-4000-8000-000000000001')).toEqual({
      kind: 'DIRECT',
      target: '00000000-0000-4000-8000-000000000001',
    });
    expect(chatLaunch('?team=2')).toEqual({ kind: 'TEAM', target: '2' });
    expect(chatLaunch('?project=3')).toEqual({ kind: 'PROJECT', target: '3' });
    for (const search of [
      '?team=-1',
      '?project=0',
      '?user=bad',
      '?project=NaN',
    ])
      expect(chatLaunch(search)).toBeNull();
  });
});
