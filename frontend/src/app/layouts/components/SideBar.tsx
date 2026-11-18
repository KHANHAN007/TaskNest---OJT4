import { BrandLogo } from '../../../shared/ui/BrandLogo';
import { useEffect, useRef, type ReactNode } from 'react';
import type { ShellData } from '../layout.types';
import { usePathname } from '../../router/usePathname';

type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  badge?: 'myTasks';
  dot?: 'pendingInvitations';
};

const personalNav: NavItem[] = [
  {
    href: '/requests',
    label: 'Tìm dự án',
    icon: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 5V3h8v2M3 11h18M10 11v3h4v-3" /></>,
  },
  {
    href: '/teams',
    label: 'Đội dev & Cộng đồng',
    icon: <><circle cx="9" cy="8" r="3" /><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M21 21v-3a6 6 0 0 0-3-5" /></>,
  },
  {
    href: '/dashboard',
    label: 'Tổng quan',
    icon: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5Z" />,
  },
  {
    href: '/my-tasks',
    label: 'Công việc của tôi',
    badge: 'myTasks',
    icon: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>,
  },
  {
    href: '/tasks-needing-review',
    label: 'Nhiệm vụ cần duyệt',
    icon: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="m8 12 3 3 5-6" /></>,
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
    dot: 'pendingInvitations',
    icon: <><path d="M3 13h5l1.5 2.5h5L16 13h5" /><path d="M5 5h14l2 8v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5l2-8Z" /></>,
  },
];

const projectTones = {
  accent: 'bg-tint text-accent', danger: 'bg-danger-soft text-danger',
  success: 'bg-success-soft text-success', warning: 'bg-warning-soft text-warning',
  review: 'bg-review-soft text-review',
};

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

type SidebarContentProps = Pick<ShellData, 'myTaskCount' | 'hasPendingInvitations' | 'recentProjects'> & {
  pathname: string;
  mobile?: boolean;
  onClose: () => void;
};

function SidebarContent({ pathname, mobile = false, onClose, myTaskCount, hasPendingInvitations, recentProjects }: SidebarContentProps) {
  return (
    <div className="flex h-full min-h-0 flex-col" onClick={(event) => {
      if (mobile && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.target instanceof Element && event.target.closest('a')) onClose();
    }}>
      <div className="flex h-[68px] shrink-0 items-center gap-3 px-5">
        <a href="/dashboard" className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-accent">
          <BrandLogo />
        </a>
        {mobile && <button
          type="button"
          onClick={onClose}
          aria-label="Đóng menu"
          data-close-menu
          className="ml-auto inline-flex size-8 items-center justify-center rounded-lg text-muted hover:bg-field hover:text-ink lg:hidden"
        >
          <NavIcon><path d="M6 6l12 12M18 6 6 18" /></NavIcon>
        </button>}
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
                  <span className="min-w-0 flex-1 whitespace-normal leading-5">{item.label}</span>
                  {item.badge !== undefined && myTaskCount !== undefined && (
                    <span className="min-w-5 rounded-md bg-field px-1.5 text-center text-[11px] font-semibold text-muted">{myTaskCount}</span>
                  )}
                  {item.dot && hasPendingInvitations && <span aria-label="Có mục mới" className="size-1.5 rounded-full bg-accent" />}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mx-3 my-4 border-t border-line" />

        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Dự án gần đây</p>
        <ul className="space-y-1">
          {recentProjects.map((project) => {
            const active = isActive(pathname, `/projects/${project.id}`);
            return (
              <li key={project.id}>
                <a
                  href={`/projects/${project.id}`}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent ${active ? 'bg-tint' : 'hover:bg-field'}`}
                >
                  <span className={`inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${projectTones[project.tone]}`}>{project.initial}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{project.name}</span>
                    {project.members !== undefined && <span className="block text-xs text-muted">{project.members} thành viên</span>}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      <footer className="shrink-0 px-5 py-4 text-center">
        <a href="/dashboard" aria-label="TaskNest · Trang tổng quan" className="mx-auto block w-[120px] rounded-md focus-visible:outline-2 focus-visible:outline-accent">
          <BrandLogo wordmark />
        </a>
        <p className="m-0 text-[10px] text-muted">© 2026 TaskNest</p>
      </footer>
    </div>
  );
}

type SideBarProps = Pick<SidebarContentProps, 'myTaskCount' | 'hasPendingInvitations' | 'recentProjects' | 'onClose'> & {
  open: boolean;
};

export function SideBar({ open, onClose, ...data }: SideBarProps) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    if (!open || desktop.matches) return;

    // Native modal dialog makes the background inert and traps/restores focus.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>('[data-close-menu]')?.focus();
    const handleDesktop = () => { if (desktop.matches) onClose(); };
    desktop.addEventListener('change', handleDesktop);
    return () => {
      desktop.removeEventListener('change', handleDesktop);
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  return (
    <>
      <aside aria-label="Điều hướng chính" className="sticky top-0 hidden h-screen w-[228px] shrink-0 border-r border-line bg-surface text-ink lg:block">
        <SidebarContent {...data} pathname={pathname} onClose={onClose} />
      </aside>
      <dialog
        ref={dialogRef}
        id="app-sidebar"
        aria-label="Điều hướng chính"
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[228px] max-w-none border-0 bg-surface p-0 text-ink backdrop:bg-black/40 lg:hidden"
        onCancel={(event) => { event.preventDefault(); onClose(); }}
        onClick={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.target === event.currentTarget && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) onClose();
        }}
      >
        <SidebarContent {...data} pathname={pathname} mobile onClose={onClose} />
      </dialog>
    </>
  );
}
