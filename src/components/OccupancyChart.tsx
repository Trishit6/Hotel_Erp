import { useState } from 'react';
import type { ChartPoint } from '../types/erp';

interface OccupancyChartProps {
  sevenDay: ChartPoint[];
  fourteenDay: ChartPoint[];
}

export function OccupancyChart({ sevenDay, fourteenDay }: OccupancyChartProps) {
  const [range, setRange] = useState<'7d' | '14d'>('7d');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const data = range === '7d' ? sevenDay : fourteenDay;
  const maxRev = Math.max(...data.map((d) => d.revenueK), 10) * 1.12;

  const width = 640;
  const height = 200;
  const left = 42;
  const right = 622;
  const top = 20;
  const bottom = 155;
  const chartW = right - left;
  const chartH = bottom - top;
  const slotW = chartW / data.length;
  const barW = range === '7d' ? 32 : 20;

  const yForOcc = (pct: number) => {
    // 25% sits at bottom (155) and 100% sits at top (20) to match Stitch chart scale cleanly
    const clamped = Math.max(25, Math.min(100, pct));
    return bottom - ((clamped - 25) / 75) * chartH;
  };

  const yForRev = (revK: number) => {
    const ratio = Math.max(0, Math.min(1, revK / maxRev));
    return bottom - ratio * chartH;
  };

  const polylinePoints = data
    .map((point, idx) => {
      const cx = left + slotW * idx + slotW / 2;
      return `${cx.toFixed(1)},${yForRev(point.revenueK).toFixed(1)}`;
    })
    .join(' ');

  const hovered = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <article className="lg:col-span-8 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-gutter-sm mb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Occupancy &amp; Revenue Analytics ({range === '7d' ? '7-Day' : '14-Day'})
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Daily room occupancy (%) paired with property revenue
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-md">
          <div className="flex items-center gap-gutter-md font-label text-label-sm">
            <span className="flex items-center gap-1.5 text-light-primary whitespace-nowrap">
              <span className="w-2.5 h-2.5 rounded-full bg-light-primary" aria-hidden="true" />
              Occupancy %
            </span>
            <span className="flex items-center gap-1.5 text-light-on-gold-container whitespace-nowrap">
              <span className="w-2.5 h-2.5 rounded-full bg-light-gold" aria-hidden="true" />
              Revenue (₹k)
            </span>
          </div>
          <div
            role="group"
            aria-label="Chart range"
            className="inline-flex rounded-sm border border-light-outline-variant bg-light-surface p-0.5"
          >
            <button
              type="button"
              onClick={() => {
                setRange('7d');
                setHoveredIdx(null);
              }}
              aria-pressed={range === '7d'}
              className={`min-h-[34px] sm:min-h-0 px-3 sm:px-2 py-1 sm:py-0.5 rounded-sm font-label text-label-sm transition-colors whitespace-nowrap ${
                range === '7d'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-2xs'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              7D
            </button>
            <button
              type="button"
              onClick={() => {
                setRange('14d');
                setHoveredIdx(null);
              }}
              aria-pressed={range === '14d'}
              className={`min-h-[34px] sm:min-h-0 px-3 sm:px-2 py-1 sm:py-0.5 rounded-sm font-label text-label-sm transition-colors whitespace-nowrap ${
                range === '14d'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-2xs'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              14D
            </button>
          </div>
        </div>
      </div>

      <div className="relative w-full overflow-x-auto">
        <div className={`relative ${range === '14d' ? 'min-w-[520px]' : 'min-w-[310px]'}`}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-52 overflow-visible"
            role="img"
            aria-label={`${range === '7d' ? '7-day' : '14-day'} occupancy and revenue chart`}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') setHoveredIdx(null);
            }}
          >
            {[
              { y: 20, label: '100%' },
              { y: 65, label: '75%' },
              { y: 110, label: '50%' },
              { y: 155, label: '25%' },
            ].map((tick) => (
              <g key={tick.label}>
                <line
                  x1={left}
                  y1={tick.y}
                  x2={right}
                  y2={tick.y}
                  stroke={tick.y === 155 ? '#CBD5E1' : '#E2DDD2'}
                />
                <text
                  x={tick.label === '100%' ? 6 : 12}
                  y={tick.y + 4}
                  className="fill-light-on-surface-variant text-[11px] font-mono"
                >
                  {tick.label}
                </text>
              </g>
            ))}

            {data.map((point, idx) => {
              const cx = left + slotW * idx + slotW / 2;
              const bx = cx - barW / 2;
              const by = yForOcc(point.occupancyPct);
              const bh = Math.max(4, bottom - by);
              const isHovered = hoveredIdx === idx;
              const showLabel = range === '7d' || idx % 2 === 0 || idx === data.length - 1;

              return (
                <g key={point.label}>
                  {isHovered && (
                    <rect
                      x={left + slotW * idx + 4}
                      y={top - 4}
                      width={Math.max(8, slotW - 8)}
                      height={chartH + 8}
                      rx={6}
                      fill="#E8F3F1"
                      opacity={0.7}
                    />
                  )}
                  <rect
                    x={bx}
                    y={by}
                    width={barW}
                    height={bh}
                    rx={4}
                    fill={isHovered ? '#1E625A' : '#287C72'}
                    opacity={isHovered ? 1 : 0.88}
                    className="transition-opacity duration-150"
                  />
                  {showLabel && (
                    <text
                      x={cx}
                      y={178}
                      textAnchor="middle"
                      className={`text-[11px] font-mono ${
                        isHovered ? 'fill-light-on-surface font-bold' : 'fill-light-on-surface-variant'
                      }`}
                    >
                      {point.label}
                    </text>
                  )}
                  <rect
                    x={left + slotW * idx}
                    y={top}
                    width={slotW}
                    height={chartH + 28}
                    fill="transparent"
                    className="cursor-pointer outline-none"
                    tabIndex={0}
                    role="button"
                    aria-label={`${point.label}: ${point.occupancyPct}% occupancy, ₹${point.revenueK.toFixed(1)}k revenue, ₹${point.adr} ADR`}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse') setHoveredIdx(idx);
                    }}
                    onClick={() => setHoveredIdx((prev) => (prev === idx ? null : idx))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setHoveredIdx((prev) => (prev === idx ? null : idx));
                      }
                    }}
                  />
                </g>
              );
            })}

            <polyline
              fill="none"
              stroke="#C5A46D"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
              className="pointer-events-none"
            />

            {data.map((point, idx) => {
              if (hoveredIdx !== idx) return null;
              const cx = left + slotW * idx + slotW / 2;
              const cy = yForRev(point.revenueK);
              return (
                <circle
                  key={`dot-${point.label}`}
                  cx={cx}
                  cy={cy}
                  r={5}
                  fill="#FFFFFF"
                  stroke="#C5A46D"
                  strokeWidth="2.5"
                  className="pointer-events-none"
                />
              );
            })}
            {hovered && hoveredIdx !== null && (() => {
              const cx = left + slotW * hoveredIdx + slotW / 2;
              const boxW = 166;
              const boxH = 74;
              const boxX = Math.max(left, Math.min(right - boxW, cx - boxW / 2));
              const boxY = 4;
              return (
                <g className="pointer-events-none" transform={`translate(${boxX}, ${boxY})`}>
                  <rect
                    width={boxW}
                    height={boxH}
                    rx={8}
                    fill="#FFFFFF"
                    stroke="#E2DDD2"
                    strokeWidth="1"
                  />
                  <text x={12} y={19} className="fill-light-on-surface text-[11px] font-label">
                    {hovered.label}, 2026
                  </text>
                  <text x={12} y={36} className="fill-light-primary text-[11px] font-body">
                    Occupancy
                  </text>
                  <text x={boxW - 12} y={36} textAnchor="end" className="fill-light-on-surface text-[11px] font-mono">
                    {hovered.occupancyPct}% ({hovered.roomsOccupied} rm)
                  </text>
                  <text x={12} y={51} className="fill-light-on-gold-container text-[11px] font-body">
                    Revenue
                  </text>
                  <text x={boxW - 12} y={51} textAnchor="end" className="fill-light-on-surface text-[11px] font-mono">
                    ₹{hovered.revenueK.toFixed(1)}k
                  </text>
                  <text x={12} y={66} className="fill-light-on-surface-variant text-[11px] font-body">
                    ADR
                  </text>
                  <text x={boxW - 12} y={66} textAnchor="end" className="fill-light-on-surface text-[11px] font-mono">
                    ₹{hovered.adr}
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>
      </div>
      <div className="sm:hidden mt-2 flex items-center justify-between gap-2 text-body-sm text-light-on-surface-variant">
        {hovered ? (
          <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
            {hovered.label}: {hovered.occupancyPct}% · ₹{hovered.revenueK.toFixed(1)}k · ADR ₹{hovered.adr}
          </span>
        ) : (
          <span>{range === '14d' ? 'Tap a bar to inspect · Swipe to scroll' : 'Tap a bar to inspect'}</span>
        )}
      </div>
    </article>
  );
}
