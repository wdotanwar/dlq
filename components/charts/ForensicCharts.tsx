// DLAYQ — Interactive Forensic Data Visualization & Charting Suite
// Pure, responsive, interactive SVG charts with tabular numerals and click-to-inspect drilldowns

'use client';

import React, { useState } from 'react';

/* ============================================================================
   1. MINI SPARKLINE (For KPI Cards)
   ============================================================================ */
interface MiniSparklineProps {
  values: number[];
  color?: string;
  height?: number;
  width?: number;
  id?: string;
}

export function MiniSparkline({
  values,
  color = '#2563EB',
  height = 36,
  width = 110,
  id = 'spark'
}: MiniSparklineProps) {
  if (!values || values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1, max - min);
  const pad = 3;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * innerW;
    const y = pad + innerH - ((v - min) / range) * innerH;
    return { x, y, v };
  });

  const line = pts.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    const prev = pts[i - 1];
    const cx = ((prev.x + p.x) / 2).toFixed(1);
    return `${acc} C ${cx} ${prev.y.toFixed(1)}, ${cx} ${p.y.toFixed(1)}, ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }, '');

  const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${height} L ${pts[0].x.toFixed(1)} ${height} Z`;
  const last = pts[pts.length - 1];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#grad-${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <circle cx={last.x} cy={last.y} r="3" fill={color} stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
  );
}

/* ============================================================================
   2. RADIAL GAUGE RING (Health Index, Claim Readiness, Confidence)
   ============================================================================ */
interface RadialGaugeRingProps {
  value: number; // 0 - 100
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  colorOverride?: string;
}

export function RadialGaugeRing({
  value,
  size = 112,
  strokeWidth = 10,
  label,
  sublabel,
  colorOverride
}: RadialGaugeRingProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    colorOverride ||
    (clamped >= 80 ? '#16A34A' : clamped >= 65 ? '#D97706' : '#DC2626');

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#F1F5F9"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span className="font-heading font-bold text-[#172238] tabular-nums leading-none" style={{ fontSize: Math.round(size * 0.22) }}>
          {label ?? `${clamped}%`}
        </span>
        {sublabel && (
          <span className="text-[10px] font-sans font-semibold uppercase tracking-wider text-[#64748B] mt-1">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   3. DCMA RADAR / SPIDER CHART (Schedule Integrity vs Pass Envelope)
   ============================================================================ */
export interface RadarAxisItem {
  id: string;
  label: string;
  shortLabel: string;
  actualPercent: number; // higher = more defects in DCMA, so we invert to Integrity Score (0-100)
  integrityScore: number; // 0-100 (100 = pristine)
  thresholdScore: number; // 0-100 minimum healthy score
  status: 'PASS' | 'WARNING' | 'FAIL';
}

export function DcmaRadarChart({ axes }: { axes: RadarAxisItem[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const items = axes.slice(0, 6);
  if (items.length < 3) return null;

  const size = 290;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 92;
  const n = items.length;

  const getPoint = (idx: number, pct: number) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const r = (Math.max(8, Math.min(100, pct)) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle)
    };
  };

  const actualPoly = items
    .map((item, i) => {
      const p = getPoint(i, item.integrityScore);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const thresholdPoly = items
    .map((item, i) => {
      const p = getPoint(i, item.thresholdScore);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="flex flex-col items-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[295px] h-auto overflow-visible" role="img" aria-label="DCMA Integrity Radar Chart">
        {/* Concentric Grid Rings */}
        {[25, 50, 75, 100].map(ring => {
          const ringPts = items
            .map((_, i) => {
              const p = getPoint(i, ring);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={ring}
              points={ringPts}
              fill={ring === 100 ? '#F8FAFC' : 'none'}
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          );
        })}

        {/* Radial Spokes */}
        {items.map((_, i) => {
          const outer = getPoint(i, 100);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          );
        })}

        {/* Threshold Polygon */}
        <polygon
          points={thresholdPoly}
          fill="rgba(22, 163, 74, 0.06)"
          stroke="#16A34A"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />

        {/* Actual Integrity Polygon */}
        <polygon
          points={actualPoly}
          fill="rgba(37, 99, 235, 0.16)"
          stroke="#2563EB"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Vertex Markers & Labels */}
        {items.map((item, i) => {
          const pt = getPoint(i, item.integrityScore);
          const lblPt = getPoint(i, 122);
          const isHovered = hoveredIdx === i;
          const dotColor =
            item.status === 'PASS' ? '#16A34A' : item.status === 'WARNING' ? '#D97706' : '#DC2626';

          return (
            <g
              key={item.id}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 6 : 4.5}
                fill={dotColor}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text
                x={lblPt.x}
                y={lblPt.y + 3}
                textAnchor={
                  Math.abs(lblPt.x - cx) < 12 ? 'middle' : lblPt.x > cx ? 'start' : 'end'
                }
                fontSize="10.5"
                fontWeight={isHovered ? '700' : '600'}
                fill={isHovered ? '#172238' : '#526179'}
                className="font-heading"
              >
                {item.shortLabel}
              </text>
            </g>
          );
        })}
      </svg>

      {hoveredIdx !== null && items[hoveredIdx] ? (
        <div className="mt-1 text-[12px] font-sans text-[#172238] bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 tabular-nums">
          <strong>{items[hoveredIdx].label}</strong>: {items[hoveredIdx].integrityScore}% integrity ({items[hoveredIdx].actualPercent}% flagged · {items[hoveredIdx].status})
        </div>
      ) : (
        <div className="mt-1 flex items-center gap-4 text-[11.5px] font-sans text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
            Schedule Integrity
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3.5 border-t-2 border-dashed border-[#16A34A]" />
            DCMA Benchmark
          </span>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   4. PORTFOLIO DELAY & HEALTH HORIZONTAL COMPARISON MATRIX
   ============================================================================ */
export interface PortfolioChartItem {
  id: string;
  title: string;
  reference: string;
  delayDays: number;
  healthScore: number;
  spi: number;
  statusLabel: 'ON TRACK' | 'DELAYED' | 'CRITICAL' | 'DISPUTED';
}

export function PortfolioComparisonChart({
  items,
  activeId,
  onSelect
}: {
  items: PortfolioChartItem[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const maxDelay = Math.max(30, ...items.map(i => i.delayDays));

  return (
    <div className="space-y-3">
      {items.map(item => {
        const isActive = item.id === activeId;
        const delayPct = Math.min(100, (item.delayDays / maxDelay) * 100);
        const healthColor =
          item.healthScore >= 80
            ? 'bg-emerald-500'
            : item.healthScore >= 65
            ? 'bg-amber-500'
            : 'bg-rose-500';
        const delayColor =
          item.delayDays > 100
            ? 'bg-rose-500'
            : item.delayDays > 15
            ? 'bg-amber-500'
            : 'bg-emerald-500';

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`w-full text-left rounded-xl border p-3 transition cursor-pointer ${
              isActive
                ? 'border-[#2563EB] bg-blue-50/40'
                : 'border-slate-200/80 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="font-heading font-bold text-[#172238] truncate">
                {item.title}
              </span>
              <span className="font-sans font-semibold text-[#526179] tabular-nums shrink-0">
                SPI {item.spi.toFixed(2)} · {item.delayDays}d late
              </span>
            </div>

            <div className="mt-2 grid grid-cols-12 gap-3 items-center">
              {/* Delay Days Bar */}
              <div className="col-span-7 flex items-center gap-2">
                <span className="text-[10.5px] font-sans text-[#64748B] w-11 shrink-0">Delay</span>
                <div className="h-2.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${delayColor}`}
                    style={{ width: `${Math.max(4, delayPct)}%` }}
                  />
                </div>
              </div>

              {/* Health Score Bar */}
              <div className="col-span-5 flex items-center gap-2">
                <span className="text-[10.5px] font-sans text-[#64748B] w-11 shrink-0">Health</span>
                <div className="h-2.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${healthColor}`}
                    style={{ width: `${item.healthScore}%` }}
                  />
                </div>
                <span className="text-[11px] font-heading font-bold text-[#172238] tabular-nums w-8 text-right">
                  {item.healthScore}%
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================================
   5. TIME-WINDOW DRIFT WATERFALL & PROGRESS BAR CHART
   ============================================================================ */
export interface WindowWaterfallItem {
  id: string;
  label: string;
  windowVarianceDays: number;
  cumulativeDays: number;
  progressAchieved: number;
  progressPlanned: number;
  dominantParty: string;
}

export function WindowDriftWaterfallChart({
  windows,
  selectedId,
  onSelect
}: {
  windows: WindowWaterfallItem[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const maxCum = Math.max(35, ...windows.map(w => w.cumulativeDays));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Left: Cumulative Critical Delay Waterfall */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[14px] font-heading font-bold text-[#172238]">
              Cumulative Completion Drift Waterfall
            </h3>
            <p className="text-[12px] font-sans text-[#64748B]">
              Incremental critical slippage (+days) across sequential windows
            </p>
          </div>
          <span className="text-[12px] font-heading font-bold text-rose-600 tabular-nums">
            Net +{windows[windows.length - 1]?.cumulativeDays ?? 0}d
          </span>
        </div>

        <svg viewBox="0 0 420 170" className="w-full h-[165px]" role="img" aria-label="Time Window Delay Waterfall Chart">
          {[0, 0.5, 1].map(r => {
            const y = 135 - r * 105;
            return (
              <g key={r}>
                <line x1="34" x2="405" y1={y} y2={y} stroke="#F1F5F9" strokeWidth="1" />
                <text x="28" y={y + 3.5} textAnchor="end" fontSize="10" fill="#94A3B8" className="tabular-nums">
                  +{Math.round(maxCum * r)}d
                </text>
              </g>
            );
          })}

          {windows.map((w, idx) => {
            const slotW = 355 / windows.length;
            const x = 44 + idx * slotW + slotW * 0.2;
            const barW = slotW * 0.6;
            const prevCum = idx === 0 ? 0 : windows[idx - 1].cumulativeDays;
            const prevY = 135 - (prevCum / maxCum) * 105;
            const currY = 135 - (w.cumulativeDays / maxCum) * 105;
            const barTop = Math.min(prevY, currY);
            const barH = Math.max(6, Math.abs(prevY - currY));
            const isSelected = w.id === selectedId;
            const fillColor =
              w.windowVarianceDays === 0
                ? '#087F8C'
                : w.windowVarianceDays >= 15
                ? '#DC2626'
                : '#D97706';

            return (
              <g
                key={w.id}
                onClick={() => onSelect(w.id)}
                className="cursor-pointer"
              >
                {idx > 0 && (
                  <line
                    x1={44 + (idx - 1) * slotW + slotW * 0.8}
                    x2={x}
                    y1={prevY}
                    y2={prevY}
                    stroke="#CBD5E1"
                    strokeDasharray="3 3"
                  />
                )}
                <rect
                  x={x}
                  y={barTop}
                  width={barW}
                  height={barH}
                  rx={5}
                  fill={fillColor}
                  opacity={isSelected ? 1 : 0.72}
                  stroke={isSelected ? '#172238' : 'none'}
                  strokeWidth="1.5"
                />
                <text
                  x={x + barW / 2}
                  y={barTop - 6}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#172238"
                  className="tabular-nums font-heading"
                >
                  +{w.windowVarianceDays}d
                </text>
                <text
                  x={x + barW / 2}
                  y="156"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={isSelected ? '700' : '500'}
                  fill={isSelected ? '#172238' : '#64748B'}
                  className="font-sans"
                >
                  {w.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Right: Planned vs Achieved Physical Progress */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[14px] font-heading font-bold text-[#172238]">
              Window Earned vs Planned Progress
            </h3>
            <p className="text-[12px] font-sans text-[#64748B]">
              Cumulative physical completion % benchmarked at each window close
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-sans text-[#64748B]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" />
              Planned
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB]" />
              Achieved
            </span>
          </div>
        </div>

        <svg viewBox="0 0 420 170" className="w-full h-[165px]" role="img" aria-label="Planned vs Achieved Progress Chart">
          {[0, 25, 50, 75, 100].map(pct => {
            const y = 135 - (pct / 100) * 105;
            return (
              <g key={pct}>
                <line x1="34" x2="405" y1={y} y2={y} stroke="#F1F5F9" strokeWidth="1" />
                <text x="28" y={y + 3.5} textAnchor="end" fontSize="10" fill="#94A3B8" className="tabular-nums">
                  {pct}%
                </text>
              </g>
            );
          })}

          {windows.map((w, idx) => {
            const slotW = 355 / windows.length;
            const cx = 44 + idx * slotW + slotW / 2;
            const barW = 24;
            const hPlan = (w.progressPlanned / 100) * 105;
            const hAch = (w.progressAchieved / 100) * 105;
            const isSelected = w.id === selectedId;

            return (
              <g key={w.id} onClick={() => onSelect(w.id)} className="cursor-pointer">
                <rect
                  x={cx - barW - 3}
                  y={135 - hPlan}
                  width={barW}
                  height={hPlan}
                  rx={4}
                  fill="#CBD5E1"
                />
                <rect
                  x={cx + 3}
                  y={135 - hAch}
                  width={barW}
                  height={hAch}
                  rx={4}
                  fill={isSelected ? '#2563EB' : '#3B82F6'}
                  opacity={isSelected ? 1 : 0.78}
                />
                <text
                  x={cx + 3 + barW / 2}
                  y={135 - hAch - 5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#172238"
                  className="tabular-nums font-heading"
                >
                  {w.progressAchieved}%
                </text>
                <text
                  x={cx}
                  y="156"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={isSelected ? '700' : '500'}
                  fill={isSelected ? '#172238' : '#64748B'}
                >
                  {w.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

/* ============================================================================
   6. INTERACTIVE CAUSAL FLOW NETWORK DIAGRAM (Causation Explorer)
   ============================================================================ */
export function CausalNetworkSvg({
  eventCode,
  eventTitle,
  impactDays,
  isEmployer,
  onSelectNodeIndex
}: {
  eventCode: string;
  eventTitle: string;
  impactDays: number;
  isEmployer: boolean;
  onSelectNodeIndex: (idx: number) => void;
}) {
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  const nodes = [
    { idx: 0, title: 'Baseline Rev 00', sub: 'As-Planned Path', x: 75, y: 58, color: '#0F172A' },
    { idx: 2, title: eventCode, sub: eventTitle.slice(0, 20), x: 255, y: 58, color: isEmployer ? '#2563EB' : '#D97706' },
    { idx: 3, title: 'Corroboration', sub: 'Contemporaneous Docs', x: 435, y: 58, color: '#087F8C' },
    { idx: 5, title: 'Rules Engine', sub: 'SCL Principle 4 & 10', x: 615, y: 58, color: '#16A34A' },
    { idx: 6, title: `+${impactDays}d Net EOT`, sub: 'Completion Movement', x: 795, y: 58, color: '#DC2626' }
  ];

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 overflow-x-auto">
      <svg viewBox="0 0 880 155" className="w-full min-w-[720px] h-[148px]" role="img" aria-label="Interactive Forensic Causation Flow Graph">
        <defs>
          <marker id="causalArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,1 L7,4 L0,7 Z" fill="#64748B" />
          </marker>
          <marker id="causalArrowMuted" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,1 L7,4 L0,7 Z" fill="#D97706" />
          </marker>
        </defs>

        {/* Primary Driving Links */}
        {nodes.slice(0, -1).map((node, i) => {
          const next = nodes[i + 1];
          return (
            <line
              key={node.title}
              x1={node.x + 68}
              y1={node.y}
              x2={next.x - 68}
              y2={next.y}
              stroke="#64748B"
              strokeWidth="2"
              markerEnd="url(#causalArrow)"
            />
          );
        })}

        {/* Parallel Contradiction / Concurrency Screen Branch */}
        <path
          d="M 323 58 C 365 118, 495 118, 547 68"
          fill="none"
          stroke="#D97706"
          strokeWidth="1.6"
          strokeDasharray="4 4"
          markerEnd="url(#causalArrowMuted)"
        />
        <g onClick={() => onSelectNodeIndex(4)} className="cursor-pointer">
          <rect x="355" y="104" width="165" height="36" rx="8" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.2" />
          <text x="437" y="120" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400E" className="font-heading">
            Contradiction &amp; Concurrency
          </text>
          <text x="437" y="133" textAnchor="middle" fontSize="9.5" fill="#B45309" className="font-sans">
            Screened · No Parallel Driving Float=0
          </text>
        </g>

        {/* Main Node Boxes */}
        {nodes.map((node, i) => {
          const isHov = hoveredStep === i;
          return (
            <g
              key={node.title}
              onClick={() => onSelectNodeIndex(node.idx)}
              onMouseEnter={() => setHoveredStep(i)}
              onMouseLeave={() => setHoveredStep(null)}
              className="cursor-pointer"
            >
              <rect
                x={node.x - 66}
                y={node.y - 26}
                width={132}
                height={52}
                rx={10}
                fill="#FFFFFF"
                stroke={isHov ? node.color : '#CBD5E1'}
                strokeWidth={isHov ? '2.2' : '1.4'}
              />
              <rect
                x={node.x - 66}
                y={node.y - 26}
                width={132}
                height={6}
                rx={3}
                fill={node.color}
              />
              <text
                x={node.x}
                y={node.y + 1}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill="#172238"
                className="font-heading tabular-nums"
              >
                {node.title}
              </text>
              <text
                x={node.x}
                y={node.y + 16}
                textAnchor="middle"
                fontSize="9.5"
                fill="#64748B"
                className="font-sans"
              >
                {node.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
   7. PORTFOLIO HEALTH VS SPI BUBBLE SCATTER MATRIX (Projects Directory)
   ============================================================================ */
export function ProjectsHealthMatrix({
  items,
  activeId,
  onSelect
}: {
  items: PortfolioChartItem[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const w = 680;
  const h = 210;
  const padL = 48;
  const padR = 24;
  const padT = 18;
  const padB = 34;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const xPos = (spi: number) => {
    const clamped = Math.max(0.4, Math.min(1.15, spi));
    return padL + ((clamped - 0.4) / 0.75) * innerW;
  };
  const yPos = (health: number) => {
    const clamped = Math.max(50, Math.min(100, health));
    return padT + innerH - ((clamped - 50) / 50) * innerH;
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-heading font-bold text-[#172238]">
            Portfolio Health vs. Schedule Velocity (SPI) Matrix
          </h2>
          <p className="text-[12.5px] font-sans text-[#526179]">
            Bubble diameter scales with total delay days · Click any project node to activate workspace
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-sans text-[#64748B]">
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> On Track</span>
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Delayed</span>
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Critical / Disputed</span>
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[200px]" role="img" aria-label="Portfolio Health vs SPI Scatter Chart">
        {/* Target Optimal Quadrant Highlight */}
        <rect
          x={xPos(0.9)}
          y={padT}
          width={w - padR - xPos(0.9)}
          height={yPos(78) - padT}
          fill="rgba(22, 163, 74, 0.04)"
        />
        <text x={w - padR - 8} y={padT + 14} textAnchor="end" fontSize="9.5" fontWeight="600" fill="#16A34A">
          OPTIMAL DELIVERY ZONE
        </text>

        {/* Grid lines */}
        {[50, 65, 80, 95].map(val => (
          <g key={val}>
            <line x1={padL} x2={w - padR} y1={yPos(val)} y2={yPos(val)} stroke="#F1F5F9" strokeWidth="1" />
            <text x={padL - 8} y={yPos(val) + 3.5} textAnchor="end" fontSize="10" fill="#94A3B8" className="tabular-nums">
              {val}%
            </text>
          </g>
        ))}

        {[0.5, 0.7, 0.9, 1.0, 1.1].map(spiVal => (
          <g key={spiVal}>
            <line x1={xPos(spiVal)} x2={xPos(spiVal)} y1={padT} y2={h - padB} stroke="#F1F5F9" strokeWidth="1" />
            <text x={xPos(spiVal)} y={h - 12} textAnchor="middle" fontSize="10" fill="#94A3B8" className="tabular-nums">
              SPI {spiVal.toFixed(1)}
            </text>
          </g>
        ))}

        {/* Project Bubbles */}
        {items.map(item => {
          const cx = xPos(item.spi);
          const cy = yPos(item.healthScore);
          const r = Math.max(7, Math.min(20, 7 + item.delayDays / 22));
          const isActive = item.id === activeId;
          const isHovered = hoveredId === item.id;
          const fill =
            item.statusLabel === 'ON TRACK'
              ? '#16A34A'
              : item.statusLabel === 'DELAYED'
              ? '#D97706'
              : '#DC2626';

          return (
            <g
              key={item.id}
              onClick={() => onSelect(item.id)}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="cursor-pointer"
            >
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={fill}
                fillOpacity={isActive || isHovered ? 0.9 : 0.68}
                stroke={isActive ? '#172238' : '#FFFFFF'}
                strokeWidth={isActive ? 2.5 : 1.5}
              />
              <text
                x={cx}
                y={cy - r - 5}
                textAnchor="middle"
                fontSize="10"
                fontWeight={isActive || isHovered ? '700' : '500'}
                fill="#172238"
                className="font-sans"
              >
                {item.reference}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
   8. DELAY ATTRIBUTION DONUT CHART (Interactive Employer / Contractor / Concurrent)
   ============================================================================ */
export interface AttributionSlice {
  id: string;
  label: string;
  days: number;
  color: string;
  note: string;
}

export function DelayAttributionDonut({
  slices,
  centerLabel = 'Net Days'
}: {
  slices: AttributionSlice[];
  centerLabel?: string;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const total = Math.max(1, slices.reduce((acc, s) => acc + Math.max(0, s.days), 0));
  const size = 164;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments = slices.reduce<
    Array<AttributionSlice & { len: number; dashOffset: number; pct: number }>
  >((acc, slice) => {
    const val = Math.max(0, slice.days);
    const pct = Math.round((val / total) * 100);
    const len = (val / total) * circumference;
    const prevSum = acc.reduce((sum, item) => sum + item.len, 0);
    acc.push({
      ...slice,
      len,
      dashOffset: -prevSum,
      pct
    });
    return acc;
  }, []);

  const hoveredSlice = segments.find(s => s.id === hoveredId) || null;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" role="img" aria-label="Delay Attribution Breakdown">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#F1F5F9"
            strokeWidth={strokeWidth}
          />
          {segments.map(seg => {
            if (seg.len <= 0) return null;
            const isHov = hoveredId === seg.id;
            return (
              <circle
                key={seg.id}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isHov ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${Math.max(2, seg.len - 2)} ${circumference}`}
                strokeDashoffset={seg.dashOffset}
                className="cursor-pointer transition-all duration-200"
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
          <span className="text-[24px] font-heading font-bold text-[#172238] tabular-nums leading-none">
            {hoveredSlice ? `${hoveredSlice.days}d` : `${total}d`}
          </span>
          <span className="text-[10px] font-sans font-semibold uppercase tracking-wider text-[#64748B] mt-1 truncate max-w-[92px]">
            {hoveredSlice ? hoveredSlice.label : centerLabel}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {segments.map(seg => {
          const isHov = hoveredId === seg.id;
          return (
            <div
              key={seg.id}
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                isHov ? 'bg-slate-100' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between text-[12.5px] font-sans">
                <span className="inline-flex items-center gap-2 font-medium text-[#172238]">
                  <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ backgroundColor: seg.color }} />
                  {seg.label}
                </span>
                <span className="font-heading font-bold text-[#172238] tabular-nums">
                  {seg.days}d · {seg.pct}%
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(3, seg.pct)}%`, backgroundColor: seg.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   9. DYNAMIC S-CURVE & MONTHLY VARIANCE BAR CHART (Responds to Sliders)
   ============================================================================ */
export interface SCurvePoint {
  month: string;
  planPct: number;
  unmitigatedPct: number;
  simulatedPct: number;
}

export function DynamicSCurveChart({
  points,
  horizonMonths
}: {
  points: SCurvePoint[];
  horizonMonths: number;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const visible = points.slice(0, Math.max(3, horizonMonths));
  const w = 520;
  const h = 195;
  const padL = 38;
  const padR = 16;
  const padT = 16;
  const padB = 34;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const getX = (idx: number) =>
    visible.length <= 1 ? padL : padL + (idx / (visible.length - 1)) * innerW;
  const getY = (pct: number) => padT + innerH - (Math.max(0, Math.min(100, pct)) / 100) * innerH;

  const buildPath = (getter: (pt: SCurvePoint) => number) =>
    visible.map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(getter(p)).toFixed(1)}`).join(' ');

  const planPath = buildPath(p => p.planPct);
  const unmitigatedPath = buildPath(p => p.unmitigatedPct);
  const simulatedPath = buildPath(p => p.simulatedPct);
  const areaBand = `${planPath} ${[...visible]
    .reverse()
    .map((p, rIdx) => `L ${getX(visible.length - 1 - rIdx).toFixed(1)} ${getY(p.simulatedPct).toFixed(1)}`)
    .join(' ')} Z`;

  const activePt = hoveredIdx !== null && visible[hoveredIdx] ? visible[hoveredIdx] : visible[visible.length - 1];

  return (
    <div className="space-y-3">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[190px]" role="img" aria-label="Dynamic S-Curve Progress Trajectory">
        <defs>
          <linearGradient id="simVarianceFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {[0, 25, 50, 75, 100].map(pct => {
          const y = getY(pct);
          return (
            <g key={pct}>
              <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="#F1F5F9" strokeWidth="1" />
              <text x={padL - 8} y={y + 3.5} textAnchor="end" fontSize="10" fill="#94A3B8" className="tabular-nums">
                {pct}%
              </text>
            </g>
          );
        })}

        <path d={areaBand} fill="url(#simVarianceFill)" />
        <path d={unmitigatedPath} fill="none" stroke="#EF4444" strokeWidth="1.6" strokeDasharray="3 3" opacity="0.7" />
        <path d={planPath} fill="none" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        <path d={simulatedPath} fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />

        {visible.map((pt, idx) => {
          const x = getX(idx);
          const isHov = hoveredIdx === idx;
          return (
            <g
              key={pt.month}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect x={x - 18} y={padT} width={36} height={innerH + 8} fill="transparent" />
              {isHov && <line x1={x} x2={x} y1={padT} y2={padT + innerH} stroke="#CBD5E1" strokeDasharray="2 2" />}
              <circle cx={x} cy={getY(pt.planPct)} r={isHov ? 4.5 : 2.5} fill="#0F172A" stroke="#FFF" strokeWidth="1.5" />
              <circle cx={x} cy={getY(pt.simulatedPct)} r={isHov ? 4.5 : 3} fill="#2563EB" stroke="#FFF" strokeWidth="1.5" />
              <text
                x={x}
                y={h - 10}
                textAnchor="middle"
                fontSize="10"
                fontWeight={isHov ? '700' : '500'}
                fill={isHov ? '#172238' : '#64748B'}
              >
                {pt.month}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Compact Monthly Lag Mini-Bars + Active Snapshot */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200/75 px-3.5 py-2 text-[12px] font-sans tabular-nums">
        <div className="flex items-center gap-3 text-[#526179]">
          <span className="font-heading font-bold text-[#172238]">{activePt.month}</span>
          <span>Plan <strong className="text-[#172238]">{activePt.planPct}%</strong></span>
          <span>Simulated <strong className="text-[#2563EB]">{activePt.simulatedPct}%</strong></span>
          <span>Unmitigated <strong className="text-rose-600">{activePt.unmitigatedPct}%</strong></span>
        </div>
        <span className="font-heading font-bold text-[#172238]">
          Variance: {activePt.simulatedPct - activePt.planPct}%
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
   10. MULTI-COLUMN PORTFOLIO VERTICAL BAR CHART (Health % vs Delay Days)
   ============================================================================ */
export function ProjectHealthColumnChart({
  items,
  activeId,
  onSelect
}: {
  items: PortfolioChartItem[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const maxDelay = Math.max(40, ...items.map(i => i.delayDays));

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-2">
      {items.map(item => {
        const isActive = item.id === activeId;
        const delayHeight = Math.max(8, Math.round((item.delayDays / maxDelay) * 100));
        const healthColor =
          item.healthScore >= 80 ? 'bg-emerald-500' : item.healthScore >= 65 ? 'bg-amber-500' : 'bg-rose-500';
        const delayColor =
          item.delayDays > 100 ? 'bg-rose-500' : item.delayDays > 15 ? 'bg-amber-500' : 'bg-emerald-500';

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`rounded-xl border p-3 text-left transition cursor-pointer flex flex-col justify-between ${
              isActive
                ? 'border-[#2563EB] bg-blue-50/40'
                : 'border-slate-200/80 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="h-28 flex items-end justify-center gap-2.5 border-b border-slate-100 pb-2">
              {/* Health Bar */}
              <div className="flex flex-col items-center gap-1 h-full justify-end w-6">
                <span className="text-[10px] font-heading font-bold text-[#172238] tabular-nums">
                  {item.healthScore}
                </span>
                <div className="w-full h-20 bg-slate-100 rounded-md flex items-end overflow-hidden">
                  <div
                    className={`w-full rounded-t-md transition-all duration-300 ${healthColor}`}
                    style={{ height: `${item.healthScore}%` }}
                  />
                </div>
              </div>

              {/* Delay Bar */}
              <div className="flex flex-col items-center gap-1 h-full justify-end w-6">
                <span className="text-[10px] font-heading font-bold text-[#526179] tabular-nums">
                  {item.delayDays}d
                </span>
                <div className="w-full h-20 bg-slate-100 rounded-md flex items-end overflow-hidden">
                  <div
                    className={`w-full rounded-t-md transition-all duration-300 ${delayColor}`}
                    style={{ height: `${delayHeight}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 space-y-0.5">
              <div className="text-[11px] font-heading font-bold text-[#172238] truncate" title={item.title}>
                {item.title.split(' ').slice(0, 2).join(' ')}
              </div>
              <div className="text-[10.5px] font-sans text-[#64748B] tabular-nums">
                SPI {item.spi.toFixed(2)}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

