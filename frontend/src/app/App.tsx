import { useEffect, useState } from 'react';
import { getJson } from '../shared/api/client';
import { useTheme } from '../shared/theme/useTheme';
import type { Theme } from '../shared/theme/useTheme';
type Probe = { service: string; stage: string };
const services = [
  { name: 'API Gateway', path: '/api/status' },
  { name: 'Identity', path: '/api/identity/status' },
  { name: 'Work Management', path: '/api/work/status' },
  { name: 'Notification', path: '/api/notifications/status' },
];
export default function App() {
  const { theme, setTheme } = useTheme();
  const [checks, setChecks] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    services.forEach(({ path }) => {
      getJson<Probe>(path, controller.signal).then(
        (data) => { if (!controller.signal.aborted) setChecks((old) => ({ ...old, [path]: data.stage === 'scaffold' ? 'Đã kết nối' : 'Phản hồi không hợp lệ' })); },
        () => { if (!controller.signal.aborted) setChecks((old) => ({ ...old, [path]: 'Chưa kết nối được' })); },
      );
    });
    return () => controller.abort();
  }, [attempt]);
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <a href="/" className="text-xl font-bold tracking-tight">TaskNest<span className="text-indigo-500">.</span></a>
          <label className="flex items-center gap-3 text-sm">Giao diện
            <select className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900" value={theme} onChange={(event) => setTheme(event.target.value as Theme)}>
              <option value="system">Theo hệ thống</option><option value="light">Sáng</option><option value="dark">Tối</option>
            </select>
          </label>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-14">
        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Môi trường phát triển</p>
        <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight">Không gian làm việc của nhóm bắt đầu từ đây.</h1>
        <p className="mt-5 max-w-2xl leading-7 text-slate-600 dark:text-slate-400">Bộ khung TaskNest đã sẵn sàng để phát triển. Các màn hình tài khoản, dự án và công việc sẽ được bổ sung theo SRS.</p>
        <section aria-labelledby="connection-title" className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="connection-title" className="text-lg font-semibold">Kết nối dịch vụ</h2>
            <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500" onClick={() => { setChecks({}); setAttempt((value) => value + 1); }}>Kiểm tra lại</button>
          </div>
          <ul aria-live="polite" className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {services.map(({ name, path }) => <li key={path} className="flex flex-wrap justify-between gap-2 py-4"><span>{name}</span><span className="text-sm text-slate-600 dark:text-slate-400">{checks[path] ?? 'Đang kiểm tra…'}</span></li>)}
          </ul>
          <p className="mt-4 text-sm leading-6 text-slate-500 dark:text-slate-400">Kiểm tra này chỉ xác nhận endpoint trạng thái qua Gateway. Chức năng nghiệp vụ và xác thực chưa được triển khai.</p>
        </section>
      </main>
    </div>
  );
}
