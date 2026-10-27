import { useState } from 'react';
import { MY_PROJECTS_MOCK_DATA } from '../mocks/projects.mock';
import type { CreateProjectInput, MyProjectItem, ProjectStatus } from '../model/project.types';
import { ProjectCard } from './ProjectCard';
import { CreateProjectModal } from './modals/CreateProjectModal';

export function MyProjectsView() {
  const [projects, setProjects] = useState<MyProjectItem[]>(MY_PROJECTS_MOCK_DATA);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProjectStatus>('ALL');
  const [sortOrder, setSortOrder] = useState('updated_recent');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((c) => (c === msg ? null : c)), 3200);
  };

  const activeCount = projects.filter((p) => p.status === 'ACTIVE').length;
  const archivedCount = projects.filter((p) => p.status === 'ARCHIVED').length;

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === 'ALL' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateProject = (input: CreateProjectInput) => {
    const code = input.name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newProject: MyProjectItem = {
      id: `p-${Date.now()}`,
      code: code || 'PR',
      name: input.name,
      description: input.description || 'Chưa có mô tả cho dự án này.',
      role: 'Owner',
      dateRange: input.startDate && input.endDate
        ? `${input.startDate} – ${input.endDate}`
        : 'Linh hoạt',
      progress: 0,
      status: 'ACTIVE',
      updatedAt: 'Vừa tạo xong',
      iconBgClass: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    };

    setProjects((prev) => [newProject, ...prev]);
    showToast(`Đã tạo dự án "${input.name}" thành công.`);
  };

  const handleArchiveToggle = (id: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const newStatus: ProjectStatus =
          p.status === 'ACTIVE' ? 'ARCHIVED' : 'ACTIVE';
        showToast(
          newStatus === 'ARCHIVED'
            ? `Đã chuyển "${p.name}" vào lưu trữ.`
            : `Đã khôi phục dự án "${p.name}".`,
        );
        return {
          ...p,
          status: newStatus,
          updatedAt: newStatus === 'ARCHIVED' ? 'Lưu trữ vừa xong' : 'Khôi phục vừa xong',
        };
      }),
    );
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-ink shadow-lg animate-in slide-in-from-bottom-5"
        >
          <span className="flex size-2 rounded-full bg-accent" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-accent">
            KHÔNG GIAN CÁ NHÂN
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Dự án của tôi
          </h1>
          <p className="mt-1 text-sm text-muted">
            Những dự án bạn đang sở hữu hoặc tham gia.
          </p>
        </div>

        {/* Action Button: + Tạo dự án */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-on-accent shadow-xs transition hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-accent"
          >
            <svg className="size-4" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Tạo dự án
          </button>
        </div>
      </div>

      {/* 2. Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface/50 p-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search Input */}
        <div className="relative flex-1 sm:max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên dự án..."
            className="w-full rounded-xl border border-line bg-field py-2 pr-4 pl-9 text-xs text-ink placeholder:text-muted/60 focus:border-accent focus:outline-hidden"
          />
          <svg
            className="absolute left-3 top-2.5 size-4 text-muted"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Right filter controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status filter */}
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <svg className="size-3.5 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
            </svg>
            <span>Trạng thái</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ProjectStatus)}
              className="rounded-xl border border-line bg-field px-2.5 py-1.5 text-xs font-medium text-ink focus:border-accent focus:outline-hidden"
            >
              <option value="ALL">Tất cả</option>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="ARCHIVED">Đã lưu trữ</option>
            </select>
          </div>

          {/* Sort order */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="rounded-xl border border-line bg-field px-2.5 py-1.5 text-xs font-medium text-ink focus:border-accent focus:outline-hidden"
          >
            <option value="updated_recent">Cập nhật gần nhất</option>
            <option value="progress_desc">Tiến độ cao nhất</option>
            <option value="name_asc">Tên A-Z</option>
          </select>
        </div>
      </div>

      {/* 3. Sub-bar summary count */}
      <div className="flex items-center justify-between text-xs text-muted px-1">
        <span>{filteredProjects.length} dự án</span>
        <span>
          {activeCount} đang hoạt động · {archivedCount} đã lưu trữ
        </span>
      </div>

      {/* 4. Project Cards Grid */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onArchiveToggle={handleArchiveToggle}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface/50 p-12 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl border border-line bg-field text-muted">
            <svg className="size-7" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 00-1.883 2.542l.857 6a2.25 2.25 0 002.227 1.932H19.05a2.25 2.25 0 002.227-1.932l.857-6a2.25 2.25 0 00-1.883-2.542m-16.5 0V6A2.25 2.25 0 016 3.75h3.879a1.5 1.5 0 011.06.44l2.122 2.12a1.5 1.5 0 001.06.44H18A2.25 2.25 0 0120.25 9v.776" />
            </svg>
          </div>
          <h3 className="mt-4 text-sm font-semibold text-ink">Không tìm thấy dự án nào</h3>
          <p className="mt-1 text-xs text-muted max-w-sm">
            Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái.
          </p>
        </div>
      )}

      {/* 5. Create Project Modal */}
      <CreateProjectModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateProject}
      />
    </div>
  );
}
