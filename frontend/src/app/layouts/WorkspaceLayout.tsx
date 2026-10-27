import { useState, type ReactNode } from 'react';
import { ThemeSwitcher } from '../../shared/theme/ThemeSwitcher';
import { useTheme } from '../../shared/theme/useTheme';

export interface WorkspaceLayoutProps {
  /** Slot for teammate's Sidebar component */
  sidebarSlot?: ReactNode;
  /** Slot for teammate's Navbar component */
  navbarSlot?: ReactNode;
  /** Main inner content */
  children: ReactNode;
}

export function WorkspaceLayout({
  sidebarSlot,
  navbarSlot,
  children,
}: WorkspaceLayoutProps) {
  const { theme, setTheme } = useTheme();
  const [showMockShell, setShowMockShell] = useState(true);

  // If teammate has supplied custom slots, render them directly
  if (sidebarSlot && navbarSlot) {
    return (
      <div className="flex min-h-screen bg-canvas text-ink">
        <aside className="w-64 shrink-0 border-r border-line bg-panel">
          {sidebarSlot}
        </aside>
        <div className="flex flex-1 flex-col">
          <header className="h-16 border-b border-line bg-surface">
            {navbarSlot}
          </header>
          <main className="flex-1 p-6 sm:p-8 lg:p-10">{children}</main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-canvas text-ink font-sans">
      {/* ======================================================== */}
      {/* 1. SIDEBAR SLOT / PLACEHOLDER                           */}
      {/* ======================================================== */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-panel md:flex">
        {sidebarSlot ? (
          sidebarSlot
        ) : showMockShell ? (
          /* Mockup Sidebar matching the Figma / screenshot */
          <div className="flex h-full flex-col justify-between p-4">
            <div>
              {/* App Brand Header */}
              <div className="flex items-center gap-2.5 px-3 py-3">
                <span className="flex size-8 items-center justify-center rounded-xl bg-accent font-bold text-on-accent text-sm">
                  T
                </span>
                <span className="text-base font-bold tracking-tight text-ink">
                  TaskNest
                </span>
              </div>

              {/* Navigation Group 1: Không gian cá nhân */}
              <div className="mt-6">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-muted">
                  KHÔNG GIAN CÁ NHÂN
                </p>
                <nav className="mt-2.5 space-y-1">
                  <a
                    href="#overview"
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-muted transition hover:bg-surface hover:text-ink"
                  >
                    <svg className="size-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    <span>Tổng quan</span>
                  </a>

                  <a
                    href="#tasks"
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-muted transition hover:bg-surface hover:text-ink"
                  >
                    <div className="flex items-center gap-3">
                      <svg className="size-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <span>Công việc của tôi</span>
                    </div>
                    <span className="rounded-full bg-field px-1.5 py-0.5 text-[10px] font-semibold text-muted">
                      7
                    </span>
                  </a>

                  <a
                    href="#projects"
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-muted transition hover:bg-surface hover:text-ink"
                  >
                    <svg className="size-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                    </svg>
                    <span>Dự án của tôi</span>
                  </a>

                  <a
                    href="#time"
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-muted transition hover:bg-surface hover:text-ink"
                  >
                    <svg className="size-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Giờ làm của tôi</span>
                  </a>

                  {/* ACTIVE ITEM: Lời mời và yêu cầu */}
                  <a
                    href="#invitations"
                    className="flex items-center justify-between rounded-xl bg-accent/15 px-3 py-2 text-xs font-semibold text-accent transition border border-accent/20"
                  >
                    <div className="flex items-center gap-3">
                      <svg className="size-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-2m-4-1v8m0 0l3-3m-3 3L9 8m-5 5h2.586a1 1 0 01.707.293l2.414 2.414a1 1 0 00.707.293h3.172a1 1 0 00.707-.293l2.414-2.414a1 1 0 01.707-.293H20" />
                      </svg>
                      <span>Lời mời và yêu cầu</span>
                    </div>
                    <span className="size-1.5 rounded-full bg-accent" />
                  </a>
                </nav>
              </div>

              {/* Navigation Group 2: Dự án gần đây */}
              <div className="mt-7">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-muted">
                  DỰ ÁN GẦN ĐÂY
                </p>
                <div className="mt-2 space-y-1.5">
                  <a
                    href="#p1"
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs transition hover:bg-surface"
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-blue-500/20 text-[10px] font-bold text-blue-400">
                      W
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">Website TaskNest</p>
                      <p className="text-[10px] text-muted">12 thành viên</p>
                    </div>
                  </a>

                  <a
                    href="#p2"
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs transition hover:bg-surface"
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-amber-500/20 text-[10px] font-bold text-amber-400">
                      B
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">Brand refresh</p>
                      <p className="text-[10px] text-muted">8 thành viên</p>
                    </div>
                  </a>
                </div>
              </div>
            </div>

            {/* Sidebar Footer info */}
            <div className="border-t border-line/60 pt-3 text-[11px] text-muted px-2">
              <span className="block text-[10px] text-accent/80 font-medium">Slot: Sidebar</span>
              <span className="text-[10px]">Đang hiển thị mẫu mô phỏng</span>
            </div>
          </div>
        ) : (
          /* Blank integration slot notice */
          <div className="flex h-full flex-col items-center justify-center border-2 border-dashed border-line/70 p-6 text-center text-xs text-muted">
            <span className="font-semibold text-accent">[Sidebar Slot]</span>
            <p className="mt-1 text-[11px]">Thanh sidebar của bạn/đồng đội sẽ tích hợp tại đây.</p>
          </div>
        )}
      </aside>

      {/* ======================================================== */}
      {/* 2. MAIN WORKSPACE (NAVBAR SLOT + INNER CONTENT)          */}
      {/* ======================================================== */}
      <div className="flex flex-1 flex-col overflow-y-auto">
        {/* Top Navbar Header */}
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-line bg-surface/90 px-6 backdrop-blur-md">
          {navbarSlot ? (
            navbarSlot
          ) : showMockShell ? (
            /* Mockup Navbar matching screenshot */
            <>
              {/* Left breadcrumb */}
              <div className="flex items-center gap-2 text-xs text-muted">
                <span className="font-medium text-ink">Không gian cá nhân</span>
              </div>

              {/* Right controls: Timer, Theme, Notifications, Profile */}
              <div className="flex items-center gap-3 sm:gap-4">
                {/* Timer pill */}
                <div className="hidden items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400 sm:flex">
                  <span className="size-2 rounded-full bg-rose-500 animate-pulse" />
                  <span>01:42:18</span>
                  <button
                    type="button"
                    title="Tạm dừng"
                    className="ml-1 text-indigo-300 hover:text-indigo-100"
                  >
                    ⏸
                  </button>
                </div>

                {/* Theme Switcher */}
                <ThemeSwitcher value={theme} onChange={setTheme} />

                {/* Notifications Bell */}
                <button
                  type="button"
                  title="Thông báo"
                  className="relative flex size-9 items-center justify-center rounded-xl border border-line bg-surface text-muted transition hover:text-ink"
                >
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-rose-500 ring-2 ring-surface" />
                </button>

                {/* User Profile */}
                <div className="flex items-center gap-2.5 pl-1 sm:pl-2">
                  <div className="flex size-8 items-center justify-center rounded-full bg-indigo-600 font-bold text-xs text-white">
                    AL
                  </div>
                  <div className="hidden text-left sm:block">
                    <p className="text-xs font-semibold leading-none text-ink">An Linh</p>
                    <p className="mt-0.5 text-[10px] text-muted">Product Designer</p>
                  </div>
                  <svg className="size-3 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </>
          ) : (
            /* Blank Navbar slot notice */
            <div className="flex w-full items-center justify-between text-xs text-muted">
              <span className="font-semibold text-accent">[Navbar Slot] Thanh điều hướng</span>
              <ThemeSwitcher value={theme} onChange={setTheme} />
            </div>
          )}
        </header>

        {/* Small preview helper banner */}
        <div className="border-b border-line/40 bg-field/40 px-6 py-1.5 text-[11px] text-muted flex items-center justify-between">
          <span>
            {showMockShell
              ? '✨ Đang xem kèm Navbar & Sidebar mô phỏng để dễ quan sát.'
              : '⚡ Khung tích hợp trống: Sẵn sàng gắn Navbar & Sidebar từ đồng đội.'}
          </span>
          <button
            type="button"
            onClick={() => setShowMockShell((prev) => !prev)}
            className="font-medium text-accent hover:underline"
          >
            {showMockShell ? 'Ẩn khung mẫu' : 'Hiện khung mẫu'}
          </button>
        </div>

        {/* ======================================================== */}
        {/* 3. INNER CONTENT SLOT (PersonalInvitationsView)           */}
        {/* ======================================================== */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
