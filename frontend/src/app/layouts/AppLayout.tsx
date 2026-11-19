import { useSession } from '../../features/auth';
import { useChatResource } from '../../features/messaging/messaging.api';
import { Icon } from '../../shared/ui/Icon';
import { usePathname } from '../router/usePathname';
import { useCallback, useState, type ReactNode } from 'react';
import { AiAssistant } from '../../features/ai';
import { Navbar } from './components/Navbar';
import { SideBar } from './components/SideBar';
import type { ShellData } from './layout.types';

type AppLayoutProps = {
  title?: string;
  guest?: boolean;
  assistant?: boolean;
  data: ShellData;
  timer?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
};

export function AppLayout({
  title,
  guest = false,
  assistant = true,
  data,
  timer,
  actions,
  children,
}: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  const session = useSession();
  const pathname = usePathname();
  const userId = !guest && session.status === 'authenticated' && session.user.emailVerified
    ? session.user.id : undefined;
  const unread = useChatResource<number>(userId ? '/unread' : null, userId, 30000);
  const unreadCount = unread.data ?? 0;
  const showMessagesShortcut = !!userId && pathname !== '/messages' && pathname !== '/setup';

  return (
    <div className="app-shell flex min-h-screen bg-canvas text-ink">
      <SideBar
        unreadMessages={unreadCount}
        guest={guest}
        open={sidebarOpen}
        onClose={closeSidebar}
        myTaskCount={data.myTaskCount}
        hasPendingInvitations={data.hasPendingInvitations}
        recentProjects={data.recentProjects}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          guest={guest}
          title={title}
          user={data.user}
          unreadCount={data.unreadCount}
          timer={timer}
          actions={actions}
          menuOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="page min-w-0 w-full flex-1">
          <div className="mx-auto w-full max-w-[1500px]">{children}</div>
        </main>
      </div>
      {(!guest && assistant || showMessagesShortcut) && (
        <div className="fixed bottom-5 right-5 z-30 flex items-center gap-2">
          {!guest && assistant && <AiAssistant />}
          {showMessagesShortcut && (
            <a
              href="/messages"
              title="Tin nhắn"
              aria-label={unreadCount ? `Tin nhắn · ${unreadCount} chưa đọc` : 'Tin nhắn'}
              className="relative grid size-12 place-items-center rounded-full bg-accent text-white shadow-lg hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Icon name="message" size={22} />
              {unreadCount > 0 && (
                <span aria-hidden="true" className="absolute -right-1 -top-1 min-w-5 rounded-full bg-danger px-1 text-center text-[11px] font-bold leading-5 text-white ring-2 ring-surface">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
