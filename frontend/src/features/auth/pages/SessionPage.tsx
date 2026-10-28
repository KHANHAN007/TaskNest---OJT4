import { useState } from 'react';
import { checkSession } from '../api/auth.api';
import { useSession } from '../hooks/useSession';
import { LogoutButton } from '../components/LogoutButton';

export function SessionPage() {
  const session = useSession();
  const [pending, setPending] = useState(false);
  async function recheck() { setPending(true); try { await checkSession(); } finally { setPending(false); } }
  return <main className="flex min-h-screen items-center justify-center bg-canvas px-6 text-ink"><section className="w-full max-w-lg space-y-5 rounded-2xl border border-line bg-surface p-8">
    <h1 className="text-2xl font-bold">Phiên đăng nhập</h1>
    {session.status === 'authenticated' && <p>{session.user.fullName} · {session.user.email}</p>}
    <button disabled={pending} onClick={() => void recheck()} className="rounded-xl bg-accent px-5 py-3 text-on-accent disabled:opacity-50">Kiểm tra phiên</button>
    <LogoutButton />
    <a href="/dashboard" className="block text-accent">Đến dashboard</a>
  </section></main>;
}
