import type { ReactNode } from 'react';
import { usePathname } from '../../router/usePathname';

type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  badge?: number;
  dot?: boolean;
};

type RecentProject = {
  href: string;
  name: string;
  members: number;
  initial: string;
  tone: string;
};

const personalNav: NavItem[] = [
  {
    href: '/dashboard',
    label: 'Tổng quan',
    icon: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5Z" />,
  },
  {
    href: '/my-tasks',
    label: 'Công việc của tôi',
    badge: 7,
    icon: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>,
  },
  {
    href: '/my-projects',
    label: 'Dự án của tôi',
    icon: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />,
  },
  {
    href: '/my-time',
    label: 'Giờ làm của tôi',
    icon: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  },
  {
    href: '/invitations',
    label: 'Lời mời và yêu cầu',
    dot: true,
    icon: <><path d="M3 13h5l1.5 2.5h5L16 13h5" /><path d="M5 5h14l2 8v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5l2-8Z" /></>,
  },
];

const recentProjects: RecentProject[] = [
  { href: '/projects/website-tasknest', name: 'Website TaskNest', members: 12, initial: 'W', tone: 'bg-tint text-accent' },
  { href: '/projects/brand-refresh', name: 'Brand refresh', members: 8, initial: 'B', tone: 'bg-danger-soft text-danger' },
];

function NavIcon({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      {children}
    </svg>
  );
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

type SideBarProps = {
  open?: boolean;
  onClose?: () => void;
};

export function SideBar({ open = false, onClose }: SideBarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/40 backdrop-blur-sm transition-opacity lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />

      <aside
        id="app-sidebar"
        aria-label="Điều hướng chính"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-panel text-ink transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-16 shrink-0 items-center gap-3 px-5">
          <a href="/dashboard" className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-accent">
            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-accent text-base font-bold text-on-accent">T</span>
            <span className="text-lg font-bold tracking-tight">TaskNest</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng menu"
            className="ml-auto inline-flex size-8 items-center justify-center rounded-lg text-muted hover:bg-field hover:text-ink lg:hidden"
          >
            <NavIcon><path d="M6 6l12 12M18 6 6 18" /></NavIcon>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-6">
          <p className="px-3 pt-4 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Không gian cá nhân</p>
          <ul className="space-y-1">
            {personalNav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent ${active ? 'bg-tint font-semibold text-accent' : 'text-muted hover:bg-field hover:text-ink'}`}
                  >
                    <NavIcon>{item.icon}</NavIcon>
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="min-w-5 rounded-md bg-field px-1.5 text-center text-[11px] font-semibold text-muted">{item.badge}</span>
                    )}
                    {item.dot && <span aria-label="Có mục mới" className="size-1.5 rounded-full bg-accent" />}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="mx-3 my-4 border-t border-line" />

          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Dự án gần đây</p>
          <ul className="space-y-1">
            {recentProjects.map((project) => {
              const active = isActive(pathname, project.href);
              return (
                <li key={project.href}>
                  <a
                    href={project.href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent ${active ? 'bg-tint' : 'hover:bg-field'}`}
                  >
                    <span className={`inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${project.tone}`}>{project.initial}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{project.name}</span>
                      <span className="block text-xs text-muted">{project.members} thành viên</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
