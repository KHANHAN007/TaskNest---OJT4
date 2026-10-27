const placeholders: Record<string, string> = {
  '/my-tasks': 'Công việc của tôi',
  '/my-projects': 'Dự án của tôi',
  '/my-time': 'Giờ làm của tôi',
  '/invitations': 'Lời mời và yêu cầu',
  '/notifications': 'Thông báo',
  '/profile': 'Hồ sơ cá nhân',
  '/tasks/new': 'Tạo nhiệm vụ',
};

type Route =
  | { kind: 'welcome' | 'login' | 'register' | 'forgot-password' | 'services' | 'dashboard' | 'not-found' }
  | { kind: 'placeholder'; title: string };

export function resolveRoute(pathname: string): Route {
  if (pathname === '/') return { kind: 'welcome' };
  if (pathname === '/login') return { kind: 'login' };
  if (pathname === '/register') return { kind: 'register' };
  if (pathname === '/forgot-password') return { kind: 'forgot-password' };
  if (pathname === '/dev/services') return { kind: 'services' };
  if (pathname === '/dashboard') return { kind: 'dashboard' };
  const title = Object.hasOwn(placeholders, pathname) ? placeholders[pathname] : undefined;
  if (title) return { kind: 'placeholder', title };
  if (/^\/projects\/[^/]+$/.test(pathname)) return { kind: 'placeholder', title: 'Chi tiết dự án' };
  if (/^\/tasks\/[^/]+$/.test(pathname)) return { kind: 'placeholder', title: 'Chi tiết nhiệm vụ' };
  return { kind: 'not-found' };
}
