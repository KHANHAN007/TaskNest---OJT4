import { useMemo, useState } from 'react';
import type { Task } from '../../../tasks';
import { computeBurndown, type BurndownMode, type BurndownDayPoint } from '../../model/burndown.model';
import { Panel } from '../../../../shared/ui/Panel';

export interface ProjectBurndownChartProps {
  tasks: Task[];
  className?: string;
}

export function ProjectBurndownChart({ tasks, className = '' }: ProjectBurndownChartProps) {
  const [mode, setMode] = useState<BurndownMode>('tasks');
  const [hoveredPoint, setHoveredPoint] = useState<BurndownDayPoint | null>(null);

  const summary = useMemo(() => computeBurndown(tasks, mode), [tasks, mode]);

  const unitLabel = mode === 'hours' ? 'giờ' : 'nhiệm vụ';
  const maxScope = Math.max(1, summary.totalScope);

  // SVG Chart Dimensions
  const svgWidth = 800;
  const svgHeight = 260;
  const paddingLeft = 50;
  const paddingRight = 30;
  const paddingTop = 25;
  const paddingBottom = 45;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  const pointsCount = summary.points.length;
  const getX = (index: number) => {
    if (pointsCount <= 1) return paddingLeft + chartWidth / 2;
    return paddingLeft + (index / (pointsCount - 1)) * chartWidth;
  };

  const getY = (val: number) => {
    const ratio = Math.max(0, Math.min(1, val / maxScope));
    return paddingTop + chartHeight - ratio * chartHeight;
  };

  // Build SVG Path for Ideal line
  const idealPath = summary.points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(p.idealRemaining).toFixed(1)}`)
    .join(' ');

  // Build SVG Path for Actual line (only up to today / points with actualRemaining !== null)
  const actualPoints = summary.points.filter((p) => p.actualRemaining !== null);
  const actualPath = actualPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(p.actualRemaining!).toFixed(1)}`)
    .join(' ');

  // Gradient area under the actual line
  const actualAreaPath =
    actualPoints.length > 0
      ? `${actualPath} L ${getX(actualPoints.length - 1).toFixed(1)} ${getY(0).toFixed(1)} L ${getX(0).toFixed(1)} ${getY(0).toFixed(1)} Z`
      : '';

  // Forecast line from today to projected end
  const todayIndex = summary.points.findIndex((p) => p.isToday);
  const todayPoint = todayIndex >= 0 ? summary.points[todayIndex] : null;

  return (
    <Panel className={`space-y-6 ${className}`}>
      {/* Header & Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
        <div>
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold tracking-tight text-ink">
              Biểu đồ tiêu hao Sprint (Burndown Chart)
            </h3>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                summary.health === 'AHEAD'
                  ? 'bg-success/15 text-success'
                  : summary.health === 'BEHIND'
                    ? 'bg-danger/15 text-danger'
                    : 'bg-accent/15 text-accent'
              }`}
            >
              <span className="size-1.5 rounded-full bg-current" />
              {summary.health === 'AHEAD'
                ? 'Vượt tiến độ'
                : summary.health === 'BEHIND'
                  ? 'Chậm tiến độ'
                  : 'Đúng tiến độ'}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted">
            {summary.startDate} → {summary.endDate} ({summary.totalDays} ngày) · {summary.healthMessage}
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center rounded-xl border border-line bg-surface p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('tasks')}
            className={`rounded-lg px-3 py-1 font-medium transition ${
              mode === 'tasks' ? 'bg-accent text-white shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            Số nhiệm vụ
          </button>
          <button
            type="button"
            onClick={() => setMode('hours')}
            className={`rounded-lg px-3 py-1 font-medium transition ${
              mode === 'hours' ? 'bg-accent text-white shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            Số giờ ước tính
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface/50 p-3">
          <span className="text-[11px] font-medium text-muted">Khối lượng còn lại</span>
          <p className="mt-1 text-xl font-bold text-ink">
            {summary.remainingScope}{' '}
            <span className="text-xs font-normal text-muted">/ {summary.totalScope} {unitLabel}</span>
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-panel">
            <div className="h-full rounded-full bg-accent" style={{ width: `${summary.completionRate}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface/50 p-3">
          <span className="text-[11px] font-medium text-muted">Tỷ lệ hoàn thành</span>
          <p className="mt-1 text-xl font-bold text-success">{summary.completionRate}%</p>
          <span className="mt-1 block text-[11px] text-muted">
            Đã xong {summary.completedScope} {unitLabel}
          </span>
        </div>

        <div className="rounded-xl border border-line bg-surface/50 p-3">
          <span className="text-[11px] font-medium text-muted">Tốc độ đốt việc (Velocity)</span>
          <p className="mt-1 text-xl font-bold text-accent">{summary.velocityPerDay}</p>
          <span className="mt-1 block text-[11px] text-muted">{unitLabel} / ngày</span>
        </div>

        <div className="rounded-xl border border-line bg-surface/50 p-3">
          <span className="text-[11px] font-medium text-muted">Dự báo ngày cán đích</span>
          <p className="mt-1 text-sm font-bold text-ink truncate">
            {summary.forecastCompletionDate ?? 'Chưa đủ dữ liệu'}
          </p>
          <span className="mt-1 block text-[11px] text-muted">
            {summary.remainingScope === 0 ? 'Mục tiêu hoàn tất' : `Hạn chót: ${summary.endDate}`}
          </span>
        </div>
      </div>

      {/* SVG Chart Area */}
      <div className="relative rounded-2xl border border-line bg-surface/30 p-4">
        {/* Legend */}
        <div className="mb-3 flex flex-wrap items-center justify-end gap-5 text-xs text-muted">
          <div className="flex items-center gap-2">
            <span className="h-0.5 w-5 border-t-2 border-dashed border-muted" />
            <span>Kế hoạch lý tưởng (Ideal)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-1 w-5 rounded bg-accent" />
            <span className="font-medium text-ink">Thực tế còn lại (Actual)</span>
          </div>
          {todayPoint && (
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-warning ring-2 ring-warning/30" />
              <span>Hôm nay</span>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[620px]">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto overflow-visible"
              aria-label="Sprint Burndown Chart"
            >
              <defs>
                <linearGradient id="burndownGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines & Y-axis labels */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = paddingTop + chartHeight * (1 - ratio);
                const value = Math.round(maxScope * ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={paddingLeft}
                      y1={y}
                      x2={svgWidth - paddingRight}
                      y2={y}
                      stroke="var(--line)"
                      strokeDasharray="2,4"
                      strokeOpacity="0.6"
                    />
                    <text
                      x={paddingLeft - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-muted text-[10px]"
                    >
                      {value}
                    </text>
                  </g>
                );
              })}

              {/* Today vertical highlight bar */}
              {todayIndex >= 0 && (
                <rect
                  x={getX(todayIndex) - 10}
                  y={paddingTop}
                  width={20}
                  height={chartHeight}
                  fill="var(--accent)"
                  fillOpacity="0.06"
                  rx="4"
                />
              )}

              {/* Area under Actual line */}
              {actualAreaPath && <path d={actualAreaPath} fill="url(#burndownGradient)" />}

              {/* Ideal Line (Dashed) */}
              <path
                d={idealPath}
                fill="none"
                stroke="var(--muted)"
                strokeWidth="2"
                strokeDasharray="5,5"
                strokeOpacity="0.8"
              />

              {/* Actual Line (Solid) */}
              {actualPath && (
                <path
                  d={actualPath}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Data points for Actual */}
              {summary.points.map((point, idx) => {
                const cx = getX(idx);
                const isHovered = hoveredPoint?.date === point.date;

                // X-axis date labels (show every few points to avoid clutter)
                const step = Math.max(1, Math.ceil(pointsCount / 10));
                const showLabel = idx % step === 0 || idx === pointsCount - 1 || point.isToday;

                return (
                  <g key={point.date}>
                    {/* X axis tick & text */}
                    {showLabel && (
                      <text
                        x={cx}
                        y={svgHeight - 12}
                        textAnchor="middle"
                        className={`text-[11px] ${
                          point.isToday ? 'fill-accent font-bold' : 'fill-muted'
                        }`}
                      >
                        {point.dayLabel}
                      </text>
                    )}

                    {/* Interactive Dot for Actual */}
                    {point.actualRemaining !== null && (
                      <g
                        tabIndex={0}
                        role="button"
                        aria-label={`${point.date}: còn ${point.actualRemaining} ${unitLabel}`}
                        onMouseEnter={() => setHoveredPoint(point)}
                        onMouseLeave={() => setHoveredPoint(null)}
                        onFocus={() => setHoveredPoint(point)}
                        onBlur={() => setHoveredPoint(null)}
                        className="cursor-pointer outline-none"
                      >
                        <circle
                          cx={cx}
                          cy={getY(point.actualRemaining)}
                          r={point.isToday ? 6 : isHovered ? 5 : 3.5}
                          fill={point.isToday ? 'var(--warning)' : 'var(--accent)'}
                          stroke="var(--surface)"
                          strokeWidth={isHovered ? 3 : 2}
                          className="transition-all"
                        />
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Hover Tooltip Card */}
        {hoveredPoint && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-panel/80 p-3 text-xs shadow-sm backdrop-blur">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-ink">Ngày: {hoveredPoint.date}</span>
              {hoveredPoint.isToday && (
                <span className="rounded bg-accent/20 px-1.5 py-0.5 text-[10px] font-bold text-accent">
                  Hôm nay
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span>
                Thực tế còn lại:{' '}
                <strong className="text-accent">{hoveredPoint.actualRemaining} {unitLabel}</strong>
              </span>
              <span>
                Kế hoạch lý tưởng:{' '}
                <strong className="text-muted">{hoveredPoint.idealRemaining} {unitLabel}</strong>
              </span>
              {hoveredPoint.completedOnDay > 0 && (
                <span className="text-success font-medium">
                  + Đã xong {hoveredPoint.completedOnDay} {unitLabel}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}

