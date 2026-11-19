import { ChatLauncher } from '../../features/messaging/ChatLauncher';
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

  return (
    <div className="app-shell flex min-h-screen bg-canvas text-ink">
      <SideBar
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
      <ChatLauncher guest={guest} />
      {!guest && assistant && <AiAssistant />}
    </div>
  );
}
