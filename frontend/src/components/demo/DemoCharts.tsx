'use client';

import { useState, type PointerEvent } from 'react';

export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}

export interface LinePoint {
  label: string;
  value: number;
  secondary?: number;
}

const defaultColors = ['#059669', '#3B82F6', '#F59E0B', '#DC2626', '#7C3AED', '#0891B2'];
const defaultFormatValue = (value: number) => String(value);

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function EmptyChart({ label = 'Chưa có dữ liệu' }: { label?: string }) {
  return (
    <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
      {label}
    </div>
  );
}

export function LineChart({
  points,
  height = 260,
  color = '#2563eb',
  secondaryColor = '#94A3B8',
  suffix = '',
  valueFormatter,
  primaryLabel = 'Giá trị',
  secondaryLabel = 'Phụ',
}: {
  points: LinePoint[];
  height?: number;
  color?: string;
  secondaryColor?: string;
  suffix?: string;
  valueFormatter?: (value: number) => string;
  primaryLabel?: string;
  secondaryLabel?: string;
}) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const width = 720;
  const pad = 38;
  const formatValue = valueFormatter ?? ((value: number) => `${defaultFormatValue(value)}${suffix}`);
  const labelStep = points.length <= 10 ? 1 : points.length <= 35 ? 5 : 12;
  const allValues = points.flatMap((point) => [point.value, point.secondary ?? point.value]);
  const min = Math.min(...allValues, 0);
  const max = Math.max(...allValues, 1);
  const range = max - min || 1;

  const coords = points.map((point, index) => ({
    ...point,
    x: pad + (index * (width - pad * 2)) / Math.max(points.length - 1, 1),
    y: height - pad - ((point.value - min) / range) * (height - pad * 2),
    y2:
      point.secondary === undefined
        ? undefined
        : height - pad - ((point.secondary - min) / range) * (height - pad * 2),
  }));

  const path = coords.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
  const path2 = coords
    .filter((point) => point.y2 !== undefined)
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y2}`)
    .join(' ');
  const hover = hoverIndex === null ? null : coords[hoverIndex];

  if (!points.length) return <EmptyChart />;

  const updateHoverFromPointer = (event: PointerEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const pointerX = ((event.clientX - bounds.left) / bounds.width) * width;
    const boundedX = Math.min(width - pad, Math.max(pad, pointerX));
    const nearestIndex = coords.reduce(
      (nearest, point, index) => {
        const distance = Math.abs(point.x - boundedX);
        return distance < nearest.distance ? { index, distance } : nearest;
      },
      { index: 0, distance: Number.POSITIVE_INFINITY },
    ).index;

    setHoverIndex(nearestIndex);
  };

  return (
    <div className="relative w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[260px] w-full cursor-crosshair"
        onPointerMove={updateHoverFromPointer}
        onPointerDown={updateHoverFromPointer}
        onPointerLeave={() => setHoverIndex(null)}
      >
        {[0, 1, 2, 3].map((tick) => {
          const y = pad + (tick * (height - pad * 2)) / 3;
          return <line key={tick} x1={pad} x2={width - pad} y1={y} y2={y} stroke="#e2e8f0" />;
        })}
        {path2 && <path d={path2} fill="none" stroke={secondaryColor} strokeWidth="3" strokeDasharray="6 5" />}
        <path d={path} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {coords.map((point, index) => (
          <g key={point.label}>
            <circle cx={point.x} cy={point.y} r={hoverIndex === index ? 7 : 5} fill="#fff" stroke={color} strokeWidth="3" />
            {(index % labelStep === 0 || index === coords.length - 1) && (
              <text x={point.x} y={height - 10} textAnchor="middle" fontSize="12" fill="#64748b">
                {point.label}
              </text>
            )}
          </g>
        ))}
      </svg>
      {hover && (
        <div className="pointer-events-none absolute right-3 top-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm">
          <div className="font-semibold text-slate-900">{hover.label}</div>
          <div className="text-slate-600">
            {primaryLabel}: <span className="font-semibold text-slate-900">{formatValue(hover.value)}</span>
          </div>
          {hover.secondary !== undefined && (
            <div className="text-slate-600">
              {secondaryLabel}: <span className="font-semibold text-slate-900">{formatValue(hover.secondary)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function DonutChart({
  data,
  activeLabel,
  onSelect,
}: {
  data: ChartDatum[];
  activeLabel?: string;
  onSelect?: (label: string) => void;
}) {
  const [hover, setHover] = useState<ChartDatum | null>(null);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const segments = data.map((item, index) => {
    const dash = (item.value / total) * circumference;
    const segmentOffset = data
      .slice(0, index)
      .reduce((sum, previous) => sum + (previous.value / total) * circumference, 0);
    return { item, index, dash, segmentOffset };
  });

  if (!total) return <EmptyChart />;

  return (
    <div className="grid items-center gap-5 sm:grid-cols-[220px_1fr]">
      <div className="relative h-[220px] w-[220px]">
        <svg viewBox="0 0 220 220" className="-rotate-90">
          <circle cx="110" cy="110" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="28" />
          {segments.map(({ item, index, dash, segmentOffset }) => {
            return (
              <circle
                key={item.label}
                cx="110"
                cy="110"
                r={radius}
                fill="none"
                stroke={item.color ?? defaultColors[index % defaultColors.length]}
                strokeWidth={activeLabel === item.label ? 34 : 28}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-segmentOffset}
                className="cursor-pointer transition-all"
                onClick={() => onSelect?.(item.label)}
                onMouseEnter={() => setHover(item)}
                onMouseLeave={() => setHover(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-bold text-slate-950">{hover ? hover.value : total}</span>
          <span className="text-xs font-medium text-slate-500">{hover ? hover.label : 'Tổng'}</span>
        </div>
      </div>
      <div className="space-y-3">
        {data.map((item, index) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onSelect?.(item.label)}
            className={cx(
              'flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition',
              activeLabel === item.label ? 'border-slate-900 bg-slate-50' : 'border-slate-200 bg-white hover:bg-slate-50',
            )}
          >
            <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <span className="h-3 w-3 rounded-full" style={{ background: item.color ?? defaultColors[index] }} />
              {item.label}
            </span>
            <span className="text-sm font-semibold text-slate-950">{Math.round((item.value / total) * 100)}%</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function BarChart({
  data,
  activeLabel,
  onSelect,
  maxValue,
}: {
  data: ChartDatum[];
  activeLabel?: string;
  onSelect?: (label: string) => void;
  maxValue?: number;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const max = maxValue ?? Math.max(...data.map((item) => item.value), 1);

  if (!data.length) return <EmptyChart />;

  return (
    <div className="space-y-4">
      {data.map((item, index) => {
        const width = `${Math.max(5, (item.value / max) * 100)}%`;
        const active = activeLabel === item.label || hover === item.label;
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => onSelect?.(item.label)}
            onMouseEnter={() => setHover(item.label)}
            onMouseLeave={() => setHover(null)}
            className="w-full rounded-lg p-1 text-left transition hover:bg-slate-50"
          >
            <span className="mb-2 flex items-start justify-between gap-3">
              <span className="min-w-0 text-sm font-medium leading-5 text-slate-700" title={item.label}>
                {item.label}
              </span>
              <span className="shrink-0 text-sm font-semibold text-slate-950">{item.value}</span>
            </span>
            <span className="block h-8 rounded-lg bg-slate-100">
              <span
                className={cx('block h-8 rounded-lg transition-all', active && 'shadow-md')}
                style={{ width, background: item.color ?? defaultColors[index % defaultColors.length] }}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function StackedBarChart({
  data,
}: {
  data: Array<{ label: string; positive: number; neutral: number; negative: number }>;
}) {
  const [hover, setHover] = useState<string | null>(null);
  if (!data.length) return <EmptyChart />;

  return (
    <div className="space-y-4">
      {data.map((item) => {
        const total = item.positive + item.neutral + item.negative || 1;
        return (
          <div key={item.label} onMouseEnter={() => setHover(item.label)} onMouseLeave={() => setHover(null)}>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">{item.label}</span>
              <span className="text-xs text-slate-500">
                {hover === item.label ? `${item.positive}% / ${item.neutral}% / ${item.negative}%` : `${item.positive}% tích cực`}
              </span>
            </div>
            <div className="flex h-8 overflow-hidden rounded-lg bg-slate-100">
              <div style={{ width: `${(item.positive / total) * 100}%` }} className="bg-green-500" />
              <div style={{ width: `${(item.neutral / total) * 100}%` }} className="bg-amber-400" />
              <div style={{ width: `${(item.negative / total) * 100}%` }} className="bg-red-600" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function RadarChart({
  labels,
  series,
}: {
  labels: string[];
  series: Array<{ name: string; color: string; values: number[]; visible?: boolean }>;
}) {
  const [active, setActive] = useState<string | null>(null);
  const size = 320;
  const center = size / 2;
  const radius = 112;
  const angle = (index: number) => (Math.PI * 2 * index) / labels.length - Math.PI / 2;
  const point = (index: number, value: number) => {
    const r = (value / 10) * radius;
    return [center + Math.cos(angle(index)) * r, center + Math.sin(angle(index)) * r];
  };
  const polygon = (values: number[]) => values.map((value, index) => point(index, value).join(',')).join(' ');

  return (
    <div className="grid items-center gap-5 lg:grid-cols-[340px_1fr]">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-[320px] w-full">
        {[2, 4, 6, 8, 10].map((level) => (
          <polygon
            key={level}
            points={labels.map((_, index) => point(index, level).join(',')).join(' ')}
            fill="none"
            stroke="#e2e8f0"
          />
        ))}
        {labels.map((label, index) => {
          const [x, y] = point(index, 10.8);
          return (
            <g key={label}>
              <line x1={center} y1={center} x2={point(index, 10)[0]} y2={point(index, 10)[1]} stroke="#cbd5e1" />
              <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="12" fill="#475569">
                {label}
              </text>
            </g>
          );
        })}
        {series
          .filter((item) => item.visible !== false)
          .map((item) => (
            <polygon
              key={item.name}
              points={polygon(item.values)}
              fill={item.color}
              fillOpacity={active === item.name ? 0.28 : 0.14}
              stroke={item.color}
              strokeWidth={active === item.name ? 4 : 2}
              onMouseEnter={() => setActive(item.name)}
              onMouseLeave={() => setActive(null)}
              className="cursor-pointer transition-all"
            />
          ))}
      </svg>
      <div className="space-y-3">
        {series.map((item) => (
          <div key={item.name} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2">
            <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <span className="h-3 w-3 rounded-full" style={{ background: item.color }} />
              {item.name}
            </span>
            <span className="text-sm font-semibold text-slate-950">
              {(item.values.reduce((sum, value) => sum + value, 0) / item.values.length).toFixed(1)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PriorityMatrix({
  data,
  selectedId,
  onSelect,
}: {
  data: Array<{ id: string; title: string; impact: number; urgency: number }>;
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="relative h-[340px] rounded-lg border border-slate-200 bg-white p-5">
      <div className="absolute inset-x-5 top-1/2 border-t border-dashed border-slate-300" />
      <div className="absolute inset-y-5 left-1/2 border-l border-dashed border-slate-300" />
      <span className="absolute left-5 top-4 text-xs font-medium text-slate-500">Tác động cao</span>
      <span className="absolute bottom-4 right-5 text-xs font-medium text-slate-500">Khẩn cấp cao</span>
      {data.map((item) => {
        const x = 24 + (item.urgency / 10) * 82;
        const y = 92 - (item.impact / 10) * 82;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={cx(
              'absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-bold shadow-sm transition',
              selectedId === item.id ? 'bg-slate-950 text-white ring-4 ring-slate-200' : 'bg-emerald-500 text-white hover:bg-emerald-600',
            )}
            style={{ left: `${x}%`, top: `${y}%` }}
            title={item.title}
          >
            {item.id.replace('ACT-', '')}
          </button>
        );
      })}
    </div>
  );
}
