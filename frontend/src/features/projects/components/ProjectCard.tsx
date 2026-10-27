import { useState } from 'react';
import type { MyProjectItem } from '../model/project.types';

export interface ProjectCardProps {
  project: MyProjectItem;
  onArchiveToggle?: (id: string) => void;
}

export function ProjectCard({ project, onArchiveToggle }: ProjectCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isActive = project.status === 'ACTIVE';

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-line bg-surface/75 p-5 shadow-xs backdrop-blur-xs transition hover:border-accent/40 hover:shadow-md">
      {/* Top Header Row */}
      <div>
        <div className="flex items-center justify-between gap-3">
          {/* Project Icon */}
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold shadow-xs ${project.iconBgClass}`}
          >
            {project.code}
          </span>

          {/* Right Status Badge & Menu */}
          <div className="flex items-center gap-2">
            {isActive ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500 dark:text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Đang hoạt động
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-500/25 bg-slate-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-400">
                <span className="size-1.5 rounded-full bg-slate-400" />
                Đã lưu trữ
              </span>
            )}

            {/* Three-dots menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Tùy chọn dự án"
                className="flex size-7 items-center justify-center rounded-lg text-muted transition hover:bg-field hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
              >
                <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
                  <circle cx="5" cy="12" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="19" cy="12" r="1.5" />
                </svg>
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 top-8 z-30 w-36 rounded-xl border border-line bg-surface p-1 text-xs text-ink shadow-lg animate-in fade-in zoom-in-95">
                    <a
                      href="/projects/website-tasknest"
                      className="block rounded-lg px-3 py-1.5 text-muted hover:bg-field hover:text-ink"
                    >
                      Mở dự án
                    </a>
                    {onArchiveToggle && (
                      <button
                        type="button"
                        onClick={() => {
                          onArchiveToggle(project.id);
                          setMenuOpen(false);
                        }}
                        className="block w-full text-left rounded-lg px-3 py-1.5 text-muted hover:bg-field hover:text-ink"
                      >
                        {isActive ? 'Lưu trữ' : 'Khôi phục'}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Project Title & Link */}
        <h3 className="mt-3.5 text-base font-bold text-ink">
          <a
            href="/projects/website-tasknest"
            className="transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            {project.name}
          </a>
        </h3>

        {/* Description */}
        <p className="mt-1.5 text-xs leading-relaxed text-muted line-clamp-2 min-h-[34px]">
          {project.description}
        </p>

        {/* Info Rows: Role + Date range */}
        <div className="mt-4 space-y-1.5 text-xs text-muted">
          <div className="flex items-center gap-2">
            <svg
              className="size-3.5 shrink-0 text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
              />
            </svg>
            <span>{project.role}</span>
          </div>

          <div className="flex items-center gap-2">
            <svg
              className="size-3.5 shrink-0 text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.253 3.75m3 0a1.5 1.5 0 011.5 1.5v11.25a1.5 1.5 0 01-1.5 1.5H4.5a1.5 1.5 0 01-1.5-1.5V8.25m15 0H3.75"
              />
            </svg>
            <span>{project.dateRange}</span>
          </div>
        </div>
      </div>

      {/* Bottom Section: Progress bar & Timestamp */}
      <div className="mt-5 border-t border-line/50 pt-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted">Tiến độ hiện tại</span>
          <span className="font-semibold text-ink">{project.progress}%</span>
        </div>

        {/* Progress Track */}
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-field">
          <div
            className="h-full rounded-full bg-accent transition-all duration-500"
            style={{ width: `${project.progress}%` }}
          />
        </div>

        {/* Updated timestamp footer */}
        <p className="mt-3 text-[11px] text-muted">{project.updatedAt}</p>
      </div>
    </div>
  );
}
