import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, getJson } from './client';
afterEach(() => vi.unstubAllGlobals());
describe('Gateway client', () => {
  it('reports HTTP errors instead of treating them as successful data', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 503 })));
    await expect(getJson('/api/work/status')).rejects.toBeInstanceOf(ApiError);
  });
  it('rejects external URLs before sending credentials', async () => {
    const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
    await expect(getJson('https://example.com/api/work')).rejects.toThrow('không hợp lệ');
    expect(fetch).not.toHaveBeenCalled();
  });
  it('uses the Gateway and propagates a caller cancellation signal', async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ stage: 'scaffold' })); vi.stubGlobal('fetch', fetch);
    const controller = new AbortController();
    await expect(getJson('/api/status', controller.signal)).resolves.toEqual({ stage: 'scaffold' });
    expect(fetch.mock.calls[0][0]).toBe('/api/status');
    controller.abort();
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  });
});
