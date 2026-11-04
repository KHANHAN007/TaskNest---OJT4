import { afterEach, expect, it, vi } from 'vitest';
vi.mock('../../auth', () => ({ authenticatedAccessToken: vi.fn().mockResolvedValue('session-token') }));
import { askAi } from './ai.api';
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
it('uses Gateway and current identity, sending no client business context', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ data: { text: 'Gợi ý', model: 'model', sources: [{ label: 'TSK-2', href: '/tasks/2' }] } }));
  vi.stubGlobal('fetch', fetch);
  await expect(askAi('user', 'Phân tích', 2)).resolves.toMatchObject({ text: 'Gợi ý' });
  expect(fetch.mock.calls[0][0]).toBe('/api/ai/chat');
  expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer session-token');
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ message: 'Phân tích', taskId: 2 });
});
it('does not retry provider quota errors', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ message: 'Hết hạn mức' }, { status: 429 }));
  vi.stubGlobal('fetch', fetch);
  await expect(askAi('user', 'hello')).rejects.toMatchObject({ status: 429, message: 'Hết hạn mức' });
  expect(fetch).toHaveBeenCalledTimes(1);
});
