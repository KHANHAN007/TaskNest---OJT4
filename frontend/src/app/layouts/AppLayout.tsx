import { useCallback, useState, type ReactNode } from 'react';
import { Navbar } from './components/Navbar';
import { SideBar } from './components/SideBar';
import { appPreview } from '../mocks/appPreview';
import type { ShellData } from './layout.types';

type AppLayoutProps = {
  title?: string;
  data?: ShellData;
  timer?: ReactNode;
  children: ReactNode;
};

export function AppLayout({ title, data = appPreview.shell, timer, children }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <SideBar open={sidebarOpen} onClose={closeSidebar} myTaskCount={data.myTaskCount} hasPendingInvitations={data.hasPendingInvitations} recentProjects={data.recentProjects} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar title={title} user={data.user} unreadCount={data.unreadCount} timer={timer} menuOpen={sidebarOpen} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
