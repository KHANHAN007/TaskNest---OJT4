import { useState } from 'react';

export interface ProjectOverviewViewProps {
  onNavigateToTasks?: (statusFilter?: string) => void;
  projectName?: string;
  dateRange?: string;
}

export function ProjectOverviewView({
  onNavigateToTasks,
  projectName = 'Website TaskNest',
  dateRange = '03 thg 6 – 30 thg 8, 2025',
}: ProjectOverviewViewProps) {
  const [timeRange, setTimeRange] = useState<'30d' | '7d' | '90d' | 'all'>('30d');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);

  // Status Distribution Data (total = 28 tasks)
  const statusItems = [
    { key: 'not_started', label: 'Chưa bắt đầu', count: 7, color: 'bg-[#64748b]', textHex: '#94a3b8', pct: 25 },
    { key: 'in_progress', label: 'Đang thực hiện', count: 6, color: 'bg-[#38bdf8]', textHex: '#38bdf8', pct: 21.4 },
    { key: 'review', label: 'Chờ duyệt', count: 2, color: 'bg-[#a855f7]', textHex: '#c084fc', pct: 7.1 },
    { key: 'completed', label: 'Hoàn thành', count: 12, color: 'bg-[#4ade80]', textHex: '#4ade80', pct: 42.9 },
    { key: 'cancelled', label: 'Đã hủy', count: 1, color: 'bg-[#fb7185]', textHex: '#fb7185', pct: 3.6 },
  ];

  // Completed in period timeline data (30 days mockup, 14 days plotted)
  const completionData = [
    { date: '22 thg 5', count: 1, height: 18 },
    { date: '25 thg 5', count: 2, height: 28 },
    { date: '28 thg 5', count: 1, height: 18 },
    { date: '31 thg 5', count: 3, height: 42 },
    { date: '02 thg 6', count: 2, height: 28 },
    { date: '05 thg 6', count: 4, height: 56 },
    { date: '08 thg 6', count: 2, height: 28 },
    { date: '11 thg 6', count: 3, height: 42 },
    { date: '14 thg 6', count: 5, height: 68 },
    { date: '17 thg 6', count: 3, height: 42 },
    { date: '20 thg 6', count: 6, height: 82 },
  ];

  // Workload by member
  const membersWorkload = [
    {
      id: 'al',
      name: 'An Linh',
      initials: 'AL',
      avatarBg: 'bg-violet-600/30 text-violet-300 ring-violet-500/30',
      count: 5,
      percentage: 75,
      badge: { text: '1 quá hạn', type: 'danger' as const },
    },
    {
      id: 'qh',
      name: 'Quang Huy',
      initials: 'QH',
      avatarBg: 'bg-sky-600/30 text-sky-300 ring-sky-500/30',
      count: 4,
      percentage: 60,
      badge: { text: '1 bị chặn', type: 'warning' as const },
    },
    {
      id: 'kl',
      name: 'Khánh Linh',
      initials: 'KL',
      avatarBg: 'bg-emerald-600/30 text-emerald-300 ring-emerald-500/30',
      count: 3,
      percentage: 45,
    },
    {
      id: 'tk',
      name: 'Tuấn Kiệt',
      initials: 'TK',
      avatarBg: 'bg-purple-600/30 text-purple-300 ring-purple-500/30',
      count: 3,
      percentage: 45,
    },
  ];

  // Estimates vs Logged hours
  const hoursData = [
    { role: 'Thiết kế', estimated: 35, logged: 42, estPct: 62, logPct: 75 },
    { role: 'Frontend', estimated: 48, logged: 56, estPct: 85, logPct: 100 },
    { role: 'Backend', estimated: 52, logged: 48, estPct: 92, logPct: 85 },
    { role: 'Kiểm thử', estimated: 15, logged: 24, estPct: 26, logPct: 42 },
  ];

  // SVG Gauge constants for 44%
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (44 / 100) * circumference;

  return (
    <div aria-label={`Tổng quan dự án ${projectName}`} className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Overview Section Header & Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Tổng quan dự án
          </h2>
          <p className="mt-1 text-xs text-muted">
            Phạm vi: toàn bộ dự án · {dateRange} · Đơn vị: nhiệm vụ
          </p>
        </div>

        {/* Time range selector */}
        <div className="flex flex-col sm:items-end">
          <span className="mb-1 text-[11px] font-medium text-muted">Khoảng thời gian</span>
          <div className="relative inline-block">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as '30d' | '7d' | '90d' | 'all')}
              aria-label="Chọn khoảng thời gian thống kê"
              className="appearance-none rounded-xl border border-line bg-surface/90 py-1.5 pl-3.5 pr-8 text-xs font-semibold text-ink shadow-xs transition hover:border-accent/40 focus:border-accent focus:outline-hidden dark:bg-[#151a27] dark:border-[#22293d]"
            >
              <option value="7d">7 ngày qua</option>
              <option value="30d">30 ngày qua</option>
              <option value="90d">90 ngày qua</option>
              <option value="all">Toàn bộ dự án</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-muted">
              <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Top KPI Stat Cards (6 Cards Grid) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {/* Card 1: Tổng nhiệm vụ */}
        <button
          type="button"
          onClick={() => onNavigateToTasks?.()}
          className="group relative flex flex-col justify-between rounded-xl border border-line bg-surface/90 p-4 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-md dark:bg-[#151a27] dark:border-[#22293d]"
        >
          <div className="flex items-start justify-between">
            <span className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">28</span>
            <svg
              className="size-3.5 text-muted transition group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" />
            </svg>
          </div>
          <span className="mt-3 text-xs font-medium text-muted">Tổng nhiệm vụ</span>
        </button>

        {/* Card 2: Đã hoàn thành */}
        <button
          type="button"
          onClick={() => onNavigateToTasks?.('DONE')}
          className="group relative flex flex-col justify-between rounded-xl border border-line bg-surface/90 p-4 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-md border-l-[3px] border-l-emerald-500 dark:bg-[#151a27] dark:border-[#22293d] dark:border-l-emerald-400"
        >
          <div className="flex items-start justify-between">
            <span className="text-2xl font-bold tracking-tight text-emerald-500 dark:text-emerald-400 sm:text-3xl">
              12
            </span>
            <svg
              className="size-3.5 text-muted transition group-hover:text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" />
            </svg>
          </div>
          <span className="mt-3 text-xs font-medium text-muted">Đã hoàn thành</span>
        </button>

        {/* Card 3: Chờ duyệt */}
        <button
          type="button"
          onClick={() => onNavigateToTasks?.('REVIEW')}
          className="group relative flex flex-col justify-between rounded-xl border border-line bg-surface/90 p-4 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-violet-500/50 hover:shadow-md border-l-[3px] border-l-violet-500 dark:bg-[#151a27] dark:border-[#22293d] dark:border-l-violet-400"
        >
          <div className="flex items-start justify-between">
            <span className="text-2xl font-bold tracking-tight text-violet-500 dark:text-violet-400 sm:text-3xl">
              2
            </span>
            <svg
              className="size-3.5 text-muted transition group-hover:text-violet-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" />
            </svg>
          </div>
          <span className="mt-3 text-xs font-medium text-muted">Chờ duyệt</span>
        </button>

        {/* Card 4: Quá hạn thực hiện */}
        <button
          type="button"
          onClick={() => onNavigateToTasks?.('OVERDUE')}
          className="group relative flex flex-col justify-between rounded-xl border border-line bg-surface/90 p-4 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-rose-500/50 hover:shadow-md border-l-[3px] border-l-rose-500 dark:bg-[#151a27] dark:border-[#22293d] dark:border-l-rose-400"
        >
          <div className="flex items-start justify-between">
            <span className="text-2xl font-bold tracking-tight text-rose-500 dark:text-rose-400 sm:text-3xl">
              1
            </span>
            <svg
              className="size-3.5 text-muted transition group-hover:text-rose-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" />
            </svg>
          </div>
          <span className="mt-3 text-xs font-medium text-muted">Quá hạn thực hiện</span>
        </button>

        {/* Card 5: Chờ duyệt sau deadline */}
        <button
          type="button"
          onClick={() => onNavigateToTasks?.('REVIEW_LATE')}
          className="group relative flex flex-col justify-between rounded-xl border border-line bg-surface/90 p-4 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-amber-500/50 hover:shadow-md border-l-[3px] border-l-amber-500 dark:bg-[#151a27] dark:border-[#22293d] dark:border-l-amber-400"
        >
          <div className="flex items-start justify-between">
            <span className="text-2xl font-bold tracking-tight text-amber-500 dark:text-amber-400 sm:text-3xl">
              1
            </span>
            <svg
              className="size-3.5 text-muted transition group-hover:text-amber-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" />
            </svg>
          </div>
          <span className="mt-3 text-xs font-medium text-muted">Chờ duyệt sau deadline</span>
        </button>

        {/* Card 6: Đang bị chặn */}
        <button
          type="button"
          onClick={() => onNavigateToTasks?.('BLOCKED')}
          className="group relative flex flex-col justify-between rounded-xl border border-line bg-surface/90 p-4 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-orange-500/50 hover:shadow-md border-l-[3px] border-l-orange-500 dark:bg-[#151a27] dark:border-[#22293d] dark:border-l-orange-400"
        >
          <div className="flex items-start justify-between">
            <span className="text-2xl font-bold tracking-tight text-orange-500 dark:text-orange-400 sm:text-3xl">
              1
            </span>
            <svg
              className="size-3.5 text-muted transition group-hover:text-orange-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" />
            </svg>
          </div>
          <span className="mt-3 text-xs font-medium text-muted">Đang bị chặn</span>
        </button>
      </div>

      {/* 3. Current Completion Rate Card (Matching Figma placement) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <div className="group relative flex items-center justify-between rounded-xl border border-line bg-surface/90 p-4 shadow-xs transition duration-200 hover:border-accent/40 dark:bg-[#151a27] dark:border-[#22293d]">
          <div className="flex items-center gap-4">
            {/* Circular Progress Gauge */}
            <div className="relative flex size-14 shrink-0 items-center justify-center">
              <svg className="size-14 -rotate-90" viewBox="0 0 64 64">
                {/* Background Track */}
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  strokeWidth="4.5"
                  fill="none"
                  className="stroke-[#222a3d] dark:stroke-[#222a3d]"
                />
                {/* Animated Progress Ring */}
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  strokeWidth="4.5"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="none"
                  className="stroke-accent transition-all duration-1000 ease-out"
                />
              </svg>
              <span className="absolute text-xs font-bold text-ink">44%</span>
            </div>

            {/* Information */}
            <div>
              <h3 className="text-xs font-bold text-ink sm:text-sm">Tỷ lệ hoàn thành hiện tại</h3>
              <p className="mt-0.5 text-[11px] text-muted">12 đã duyệt / 27 không bị hủy</p>
            </div>
          </div>

          <svg
            className="size-3.5 text-muted transition group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" />
          </svg>
        </div>
      </div>

      {/* 4. Middle Section Grid: Phân bố trạng thái & Hoàn thành trong kỳ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Box Left: Phân bố trạng thái */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface/90 p-5 shadow-xs transition hover:border-line/80 dark:bg-[#151a27] dark:border-[#22293d]">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-ink">Phân bố trạng thái</h3>
                <p className="text-xs text-muted">Hiện tại · Đơn vị: nhiệm vụ</p>
              </div>
              <button
                type="button"
                aria-label="Tùy chọn phân bố trạng thái"
                className="flex size-7 items-center justify-center rounded-lg text-muted transition hover:bg-field hover:text-ink"
              >
                <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
                  <circle cx="5" cy="12" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="19" cy="12" r="1.5" />
                </svg>
              </button>
            </div>

            {/* Segmented Progress Bar */}
            <div className="mt-6">
              <div
                className="relative flex h-3.5 w-full overflow-hidden rounded-full bg-[#1e2538] p-0.5 gap-0.5 shadow-inner"
                role="progressbar"
                aria-label="Phân bố các trạng thái nhiệm vụ"
              >
                {statusItems.map((item) => (
                  <div
                    key={item.key}
                    onMouseEnter={() => setHoveredSegment(item.label)}
                    onMouseLeave={() => setHoveredSegment(null)}
                    style={{ width: `${item.pct}%` }}
                    className={`${item.color} h-full transition-all duration-300 hover:brightness-110 cursor-pointer first:rounded-l-full last:rounded-r-full`}
                    title={`${item.label}: ${item.count} nhiệm vụ (${item.pct}%)`}
                  />
                ))}
              </div>

              {/* Hover feedback status pill */}
              <div className="mt-2 min-h-5 text-right">
                {hoveredSegment ? (
                  <span className="text-[11px] font-medium text-accent animate-in fade-in">
                    Đang xem: {hoveredSegment}
                  </span>
                ) : (
                  <span className="text-[11px] text-muted/60">Rê chuột vào thanh để xem chi tiết</span>
                )}
              </div>
            </div>

            {/* Status Breakdown 2-Column List */}
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3.5 border-t border-line/50 pt-4 dark:border-[#22293d]">
              {/* Column 1 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-xs bg-[#64748b]" />
                    <span className="text-muted">Chưa bắt đầu</span>
                  </div>
                  <span className="font-bold text-ink tabular-nums">7</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-xs bg-[#a855f7]" />
                    <span className="text-muted">Chờ duyệt</span>
                  </div>
                  <span className="font-bold text-ink tabular-nums">2</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-xs bg-[#fb7185]" />
                    <span className="text-muted">Đã hủy</span>
                  </div>
                  <span className="font-bold text-ink tabular-nums">1</span>
                </div>
              </div>

              {/* Column 2 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-xs bg-[#38bdf8]" />
                    <span className="text-muted">Đang thực hiện</span>
                  </div>
                  <span className="font-bold text-ink tabular-nums">6</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-xs bg-[#4ade80]" />
                    <span className="text-muted">Hoàn thành</span>
                  </div>
                  <span className="font-bold text-ink tabular-nums">12</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Box Right: Hoàn thành trong kỳ */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface/90 p-5 shadow-xs transition hover:border-line/80 dark:bg-[#151a27] dark:border-[#22293d]">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-ink">Hoàn thành trong kỳ</h3>
                <p className="text-xs text-muted">
                  30 ngày qua · Theo ngày được duyệt · Đơn vị: nhiệm vụ
                </p>
              </div>
              <span className="inline-flex items-center rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 dark:border-emerald-500/30 dark:bg-emerald-950/40">
                12 trong kỳ
              </span>
            </div>

            {/* Vertical Bar Chart */}
            <div className="mt-6 flex h-40 items-end justify-between gap-1.5 sm:gap-2 px-1 pb-2 pt-4">
              {completionData.map((d, index) => {
                const isHovered = hoveredBarIndex === index;
                return (
                  <div
                    key={index}
                    className="group relative flex h-full flex-1 flex-col items-center justify-end"
                    onMouseEnter={() => setHoveredBarIndex(index)}
                    onMouseLeave={() => setHoveredBarIndex(null)}
                  >
                    {/* Tooltip on hover */}
                    {isHovered && (
                      <div className="absolute -top-7 z-10 whitespace-nowrap rounded-md bg-[#1f2638] px-2 py-1 text-[10px] font-bold text-ink shadow-lg ring-1 ring-line">
                        {d.date}: {d.count} nhiệm vụ
                      </div>
                    )}
                    {/* Bar */}
                    <div
                      style={{ height: `${d.height}%` }}
                      className={`w-full max-w-[28px] rounded-t-sm transition-all duration-200 ${
                        isHovered
                          ? 'bg-accent brightness-125'
                          : 'bg-[#818cf8]/70 hover:bg-[#818cf8]'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {/* X-axis date labels */}
            <div className="flex justify-between border-t border-line/40 px-2 pt-2 text-[10px] text-muted tabular-nums dark:border-[#22293d]">
              <span>22 thg 5</span>
              <span>05 thg 6</span>
              <span>20 thg 6</span>
            </div>
          </div>

          {/* Caption */}
          <p className="mt-5 text-[11px] leading-relaxed text-muted/70">
            Hoàn thành trong kỳ dựa trên thời điểm được duyệt. Mở lại nhiệm vụ không xóa lịch sử lần duyệt trước.
          </p>
        </div>
      </div>

      {/* 5. Bottom Section Grid: Khối lượng chưa hoàn thành & Ước tính và giờ đã ghi */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Box Left: Khối lượng chưa hoàn thành */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface/90 p-5 shadow-xs transition hover:border-line/80 dark:bg-[#151a27] dark:border-[#22293d]">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-ink">Khối lượng chưa hoàn thành</h3>
                <p className="text-xs text-muted">
                  Hiện tại · Không gồm nhiệm vụ đã hủy · Đơn vị: nhiệm vụ
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTasks?.()}
                className="text-xs font-semibold text-muted transition hover:text-accent hover:underline"
              >
                Xem danh sách
              </button>
            </div>

            {/* Member List */}
            <div className="mt-5 space-y-4">
              {membersWorkload.map((m) => (
                <div key={m.id} className="flex items-center gap-3">
                  {/* Member Avatar */}
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ring-1 select-none ${m.avatarBg}`}
                  >
                    {m.initials}
                  </span>

                  {/* Member Name */}
                  <span className="w-24 shrink-0 truncate text-xs font-medium text-ink">
                    {m.name}
                  </span>

                  {/* Horizontal Bar */}
                  <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-[#1e2538]">
                    <div
                      style={{ width: `${m.percentage}%` }}
                      className="h-full rounded-full bg-[#818cf8]/80 transition-all duration-500"
                    />
                  </div>

                  {/* Task Count Number */}
                  <span className="w-4 shrink-0 text-right text-xs font-bold text-ink tabular-nums">
                    {m.count}
                  </span>

                  {/* Status Badge (if overdue or blocked) */}
                  <div className="w-20 shrink-0">
                    {m.badge?.type === 'danger' && (
                      <span className="inline-flex rounded-full border border-rose-500/25 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-400">
                        {m.badge.text}
                      </span>
                    )}
                    {m.badge?.type === 'warning' && (
                      <span className="inline-flex rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
                        {m.badge.text}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Caption */}
          <p className="mt-6 text-[11px] leading-relaxed text-muted/70">
            Chỉ mô tả khối lượng công việc, không dùng để chấm điểm năng suất.
          </p>
        </div>

        {/* Box Right: Ước tính và giờ đã ghi */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface/90 p-5 shadow-xs transition hover:border-line/80 dark:bg-[#151a27] dark:border-[#22293d]">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-ink">Ước tính và giờ đã ghi</h3>
                <p className="text-xs text-muted">Toàn bộ dự án · Đơn vị: giờ</p>
              </div>
              <span className="inline-flex items-center rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300 dark:border-indigo-500/30 dark:bg-indigo-950/40">
                Owner xem toàn dự án
              </span>
            </div>

            {/* Stages / Roles Rows */}
            <div className="mt-5 space-y-4">
              {hoursData.map((h, i) => (
                <div key={i} className="flex items-center gap-3">
                  {/* Discipline / Role label */}
                  <span className="w-20 shrink-0 text-xs font-medium text-ink">
                    {h.role}
                  </span>

                  {/* Dual Bars (Estimated vs Logged) */}
                  <div className="flex-1 space-y-1">
                    {/* Top bar: Ước tính (Gray/Slate) */}
                    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#1e2538]">
                      <div
                        style={{ width: `${h.estPct}%` }}
                        className="h-full rounded-full bg-[#94a3b8] transition-all duration-500"
                      />
                    </div>
                    {/* Bottom bar: Đã ghi (Purple/Accent) */}
                    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#1e2538]">
                      <div
                        style={{ width: `${h.logPct}%` }}
                        className="h-full rounded-full bg-[#818cf8] transition-all duration-500"
                      />
                    </div>
                  </div>

                  {/* Hours ratio text */}
                  <span className="w-16 shrink-0 text-right text-xs font-bold text-ink tabular-nums">
                    {h.estimated}h / {h.logged}h
                  </span>
                </div>
              ))}
            </div>

            {/* Legend below */}
            <div className="mt-4 flex items-center gap-4 text-xs text-muted border-t border-line/40 pt-3 dark:border-[#22293d]">
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-xs bg-[#94a3b8]" />
                <span className="text-[11px]">Ước tính</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-xs bg-[#818cf8]" />
                <span className="text-[11px]">Đã ghi</span>
              </div>
            </div>
          </div>

          {/* Caption */}
          <p className="mt-4 text-[11px] leading-relaxed text-muted/70">
            Member chỉ nhìn thấy giờ của mình trên nhiệm vụ được giao.
          </p>
        </div>
      </div>
    </div>
  );
}
