export class ApiError extends Error {
  constructor(public readonly status: number) { super(`Yêu cầu thất bại (HTTP ${status}).`); }
}
// Same-origin only. Auth/CSRF and coordinated refresh will be added with Identity.
// Access Tokens must stay in memory; never put them in localStorage.
export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  if (!path.startsWith('/api/') || path.includes('..')) throw new Error('Đường dẫn API không hợp lệ.');
  const response = await fetch(path, {
    credentials: 'same-origin', headers: { Accept: 'application/json' },
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(8000)]) : AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new ApiError(response.status);
  return response.json() as Promise<T>;
}
