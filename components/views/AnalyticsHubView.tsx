// DLAYQ — Analytics Hub
// Executive Delay Trends, Classification Breakdown, Critical Path Movement, Activity Slippage & Sector Benchmarking

'use client';

import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  BarChart3,
  PieChart as PieChartIcon,
  Clock,
  Activity,
  Award,
  Calculator
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { assessScheduleHealth } from '../../lib/engine/scheduleHealth';
import { generateActivityCalculationTrace, diffCalendarDays } from '../../lib/engine/cpm';
import { CalculationTrace } from '../../lib/types';
import { CalculationTraceModal } from '../modals/CalculationTraceModal';
import { MiniSparkline, RadialGaugeRing } from '../charts/ForensicCharts';

interface SectorBenchmarkRow {
  sector: string;
  projectMatchId: string;
  industryAvgSpi: number;
  industryAvgDelay: number;
}

const SECTOR_ROWS: SectorBenchmarkRow[] = [
  { sector: 'Healthcare', projectMatchId: 'PROJ-UK-004', industryAvgSpi: 0.97, industryAvgDelay: 8 },
  { sector: 'Commercial', projectMatchId: 'PROJ-UK-002', industryAvgSpi: 0.84, industryAvgDelay: 28 },
  { sector: 'Industrial', projectMatchId: 'PROJ-UK-003', industryAvgSpi: 0.91, industryAvgDelay: 18 },
  { sector: 'Infrastructure', projectMatchId: 'PROJ-UK-005', industryAvgSpi: 0.76, industryAvgDelay: 95 },
  { sector: 'Technology', projectMatchId: 'PROJ-UK-006', industryAvgSpi: 1.01, industryAvgDelay: 5 },
  { sector: 'Highways & Civil', projectMatchId: 'PROJ-UK-001', industryAvgSpi: 0.88, industryAvgDelay: 22 }
];

export function AnalyticsHubView() {
  const {
    projects,
    activeProject,
    switchProject,
    programmes,
    allProgrammes,
    delayEvents,
    allDelayEvents,
    comparisonResult,
    scheduleHealthReport
  } = useDLAYQ();

  const [timeframe, setTimeframe] = useState<'6m' | '3m' | 'full'>('6m');
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const [activeTrace, setActiveTrace] = useState<CalculationTrace | null>(null);

  const currentProgramme = useMemo(() => {
    return (
      programmes.find(p => p.id === activeProject.currentProgrammeId) ||
      programmes[programmes.length - 1] ||
      programmes[0]
    );
  }, [programmes, activeProject.currentProgrammeId]);

  // Compute delay classification breakdown
  const classificationTotals = useMemo(() => {
    let excusable = 0;
    let nonExcusable = 0;
    let concurrent = 0;
    let compensable = 0;

    delayEvents.forEach(ev => {
      const imp = ev.criticalDelayDays || ev.delayImpactDays || 0;
      if (ev.candidateResponsibleParty === 'Employer') {
        excusable += imp;
        compensable += Math.max(0, Math.round(imp * 0.85));
      } else if (ev.candidateResponsibleParty === 'Neutral / Force Majeure') {
        excusable += imp;
      } else if (
        ev.candidateResponsibleParty === 'Contractor' ||
        ev.candidateResponsibleParty === 'Subcontractor'
      ) {
        nonExcusable += imp;
      } else if (ev.candidateResponsibleParty === 'Shared / Concurrent') {
        concurrent += ev.delayImpactDays || imp;
      }
    });

    if (excusable === 0 && nonExcusable === 0 && scheduleHealthReport.delayDays > 0) {
      excusable = Math.round(scheduleHealthReport.delayDays * 0.7);
      nonExcusable = Math.max(0, scheduleHealthReport.delayDays - excusable);
      compensable = Math.round(excusable * 0.8);
    }

    const totalSum = Math.max(1, excusable + nonExcusable + concurrent + compensable);
    return { excusable, nonExcusable, concurrent, compensable, totalSum };
  }, [delayEvents, scheduleHealthReport.delayDays]);

  // Multi-month trend data derived dynamically from classification totals and timeframe
  const trendBars = useMemo(() => {
    const allMonths = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
    const selectedMonths =
      timeframe === '3m' ? allMonths.slice(4) : timeframe === '6m' ? allMonths.slice(1) : allMonths;

    const exBase = Math.max(12, classificationTotals.excusable);
    const nonExBase = Math.max(6, classificationTotals.nonExcusable);
    const concBase = Math.max(4, classificationTotals.concurrent);

    return selectedMonths.map((month, idx) => {
      const factor = (idx + 1.2) / selectedMonths.length;
      return {
        month,
        excusable: Math.round(exBase * (0.35 + factor * 0.72)),
        nonExcusable: Math.round(nonExBase * (0.4 + factor * 0.65)),
        concurrent: Math.round(concBase * (0.25 + factor * 0.85))
      };
    });
  }, [timeframe, classificationTotals]);

  const maxBarValue = useMemo(() => {
    const peak = Math.max(
      20,
      ...trendBars.map(b => Math.max(b.excusable, b.nonExcusable, b.concurrent))
    );
    return Math.ceil(peak / 20) * 20;
  }, [trendBars]);

  // Activity-level baseline vs current duration metrics for Critical Path Movement & Slippage Heatmap
  const activityVariances = useMemo(() => {
    if (comparisonResult && comparisonResult.variances.length > 0) {
      return comparisonResult.variances.slice(0, 7).map(v => {
        const baseAct = programmes[0]?.activities.find(a => a.activityId === v.activityId);
        const updAct = currentProgramme?.activities.find(a => a.activityId === v.activityId);
        const baselineDur =
          baseAct?.originalDuration ||
          Math.max(
            8,
            diffCalendarDays(
              updAct?.plannedStart || '2026-01-01',
              v.baselineFinish || updAct?.plannedFinish || '2026-03-01'
            )
          );
        const currentDur = baselineDur + Math.max(0, v.finishVarianceDays);
        return {
          activityId: v.activityId,
          name: v.name,
          baselineDur,
          currentDur,
          slipDays: Math.max(0, v.finishVarianceDays),
          isCritical: v.updateCritical
        };
      });
    }

    const acts = currentProgramme?.activities || [];
    return acts.slice(0, 6).map(a => {
      const baseDur = Math.max(5, a.originalDuration);
      const currDur = Math.max(
        baseDur,
        diffCalendarDays(a.forecastStart || a.plannedStart, a.forecastFinish || a.plannedFinish)
      );
      const slip = Math.max(0, diffCalendarDays(a.plannedFinish, a.forecastFinish || a.plannedFinish));
      return {
        activityId: a.activityId,
        name: a.name,
        baselineDur: baseDur,
        currentDur: currDur,
        slipDays: slip,
        isCritical: (a.totalFloat ?? 0) <= 0
      };
    });
  }, [comparisonResult, currentProgramme, programmes]);

  const maxActivityDur = useMemo(() => {
    return Math.max(
      30,
      ...activityVariances.map(a => Math.max(a.baselineDur, a.currentDur))
    );
  }, [activityVariances]);

  // Sector benchmarking computed from actual portfolio project reports
  const sectorBenchmarks = useMemo(() => {
    return SECTOR_ROWS.map(row => {
      const matchedProj = projects.find(p => p.id === row.projectMatchId) || activeProject;
      const projProgs = allProgrammes.filter(p => p.projectId === matchedProj.id);
      const baseP = allProgrammes.find(p => p.id === matchedProj.baselineProgrammeId) || projProgs[0];
      const updP = allProgrammes.find(p => p.id === matchedProj.currentProgrammeId) || projProgs[1] || projProgs[0];
      const projEvs = allDelayEvents.filter(e => e.projectId === matchedProj.id);
      const health = assessScheduleHealth(matchedProj, baseP, updP, projEvs);

      let status: 'ON TRACK' | 'DELAYED' | 'CRITICAL' | 'DISPUTED' = 'ON TRACK';
      if (
        matchedProj.reviewStatus === 'rejected' ||
        projEvs.some(e => e.reviewStatus === 'further_analysis_required')
      ) {
        status = 'DISPUTED';
      } else if (health.delayDays > 100 || health.overallHealthScore < 65) status = 'CRITICAL';
      else if (health.delayDays > 12) status = 'DELAYED';

      return {
        ...row,
        project: matchedProj,
        yourSpi: health.spi,
        yourDelay: health.delayDays,
        status
      };
    });
  }, [projects, activeProject, allProgrammes, allDelayEvents]);

  // Donut Chart geometry
  const donutSegments = useMemo(() => {
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    const items = [
      {
        key: 'excusable',
        label: 'Excusable',
        days: classificationTotals.excusable,
        color: '#2563EB'
      },
      {
        key: 'compensable',
        label: 'Compensable',
        days: classificationTotals.compensable,
        color: '#10B981'
      },
      {
        key: 'concurrent',
        label: 'Concurrent',
        days: classificationTotals.concurrent,
        color: '#F59E0B'
      },
      {
        key: 'nonExcusable',
        label: 'Non-Excusable',
        days: classificationTotals.nonExcusable,
        color: '#EF4444'
      }
    ];

    const totalVal = Math.max(1, items.reduce((s, i) => s + i.days, 0));
    let cumulativeFraction = 0;

    return {
      radius,
      circumference,
      totalVal,
      slices: items.map(item => {
        const fraction = item.days / totalVal;
        const dashLength = Math.max(0, fraction * circumference - (item.days > 0 ? 4 : 0));
        const dashOffset = -cumulativeFraction * circumference;
        cumulativeFraction += fraction;
        return {
          ...item,
          dashLength,
          dashOffset
        };
      })
    };
  }, [classificationTotals]);

  const handleInspectActivity = (activityId: string) => {
    const acts = currentProgramme?.activities || programmes[0]?.activities || [];
    const act = acts.find(a => a.activityId === activityId);
    if (act) {
      setActiveTrace(generateActivityCalculationTrace(act, acts));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-heading font-bold tracking-tight text-[#172238] leading-tight">
            Analytics Hub
          </h1>
          <p className="mt-1 text-[14.5px] font-sans text-[#526179]">
            Delay trends, classification apportionment, critical path movement, and UK sector benchmarking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={activeProject.id}
            onChange={e => switchProject(e.target.value)}
            aria-label="Select project for analytics"
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] font-sans font-medium text-[#172238] shadow-soft-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>

          <select
            value={timeframe}
            onChange={e => setTimeframe(e.target.value as '6m' | '3m' | 'full')}
            aria-label="Select reporting timeframe"
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] font-sans font-medium text-[#172238] shadow-soft-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="6m">Last 6 months</option>
            <option value="3m">Last 3 months</option>
            <option value="full">Full Programme</option>
          </select>
        </div>
      </div>

      {/* 4 Summary KPI Strip with Visual Gauges & Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm flex items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
              Total Delay Days
            </div>
            <div className="text-[32px] font-heading font-bold text-rose-600 tabular-nums leading-tight">
              {comparisonResult?.completionVarianceDays ?? scheduleHealthReport.delayDays}d
            </div>
            <div className="text-[12px] font-sans text-[#526179] tabular-nums truncate">
              {activeProject.plannedCompletionDate} &rarr; {activeProject.forecastCompletionDate}
            </div>
          </div>
          <MiniSparkline
            id="hub-delay"
            values={trendBars.map(b => b.excusable + b.nonExcusable)}
            color="#DC2626"
            width={88}
            height={40}
          />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm flex items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
              Schedule SPI
            </div>
            <div
              className={`text-[32px] font-heading font-bold tabular-nums leading-tight ${
                scheduleHealthReport.spi >= 0.95
                  ? 'text-emerald-600'
                  : scheduleHealthReport.spi >= 0.8
                  ? 'text-amber-600'
                  : 'text-rose-600'
              }`}
            >
              {scheduleHealthReport.spi.toFixed(2)}
            </div>
            <div className="text-[12px] font-sans text-[#526179]">
              Schedule velocity index
            </div>
          </div>
          <MiniSparkline
            id="hub-spi"
            values={[0.98, 0.94, 0.91, 0.88, scheduleHealthReport.spi]}
            color={scheduleHealthReport.spi >= 0.9 ? '#16A34A' : '#D97706'}
            width={88}
            height={40}
          />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm flex items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
              Health Index
            </div>
            <div
              className={`text-[32px] font-heading font-bold tabular-nums leading-tight ${
                scheduleHealthReport.overallHealthScore >= 80
                  ? 'text-emerald-600'
                  : scheduleHealthReport.overallHealthScore >= 65
                  ? 'text-amber-600'
                  : 'text-rose-600'
              }`}
            >
              {scheduleHealthReport.overallHealthScore}%
            </div>
            <div className="text-[12px] font-sans text-[#526179] tabular-nums">
              DCMA 14-Point integrity
            </div>
          </div>
          <RadialGaugeRing
            value={scheduleHealthReport.overallHealthScore}
            size={64}
            strokeWidth={6}
          />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm flex items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
              Claim Readiness
            </div>
            <div className="text-[32px] font-heading font-bold text-[#2563EB] tabular-nums leading-tight">
              {scheduleHealthReport.claimReadinessPercent}%
            </div>
            <div className="text-[12px] font-sans text-[#526179]">
              Substantiation coverage
            </div>
          </div>
          <RadialGaugeRing
            value={scheduleHealthReport.claimReadinessPercent}
            size={64}
            strokeWidth={6}
            colorOverride="#2563EB"
          />
        </div>
      </div>

      {/* Row 2: Delay Trend Analysis (Grouped Bar Chart) + Delay by Classification (Donut Chart) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Delay Trend Analysis */}
        <div className="xl:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4.5 w-4.5 text-[#2563EB]" />
              <h2 className="text-[16px] font-heading font-bold text-[#172238]">
                Delay Trend Analysis
              </h2>
            </div>

            <div className="flex items-center gap-4 text-[12px] font-sans text-[#526179]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                Excusable
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
                Non-Excusable
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                Concurrent
              </span>
            </div>
          </div>

          <div className="w-full overflow-hidden">
            <svg viewBox="0 0 640 230" className="w-full h-[220px]" role="img" aria-label="Delay Trend Analysis Grouped Bar Chart">
              {[0, 0.25, 0.5, 0.75, 1].map(ratio => {
                const y = 190 - ratio * 158;
                const val = Math.round(maxBarValue * ratio);
                return (
                  <g key={ratio}>
                    <line x1="40" x2="620" y1={y} y2={y} stroke="#F1F5F9" strokeWidth="1" />
                    <text x="32" y={y + 4} textAnchor="end" fontSize="11" fill="#64748B" className="tabular-nums font-sans">
                      {val}
                    </text>
                  </g>
                );
              })}

              {trendBars.map((bar, idx) => {
                const slotWidth = 570 / trendBars.length;
                const groupX = 48 + idx * slotWidth + slotWidth / 2;
                const barW = Math.min(18, slotWidth * 0.22);
                const gap = 4;

                const hEx = (bar.excusable / maxBarValue) * 158;
                const hNon = (bar.nonExcusable / maxBarValue) * 158;
                const hConc = (bar.concurrent / maxBarValue) * 158;
                const isHovered = hoveredMonthIdx === idx;

                return (
                  <g
                    key={bar.month}
                    onMouseEnter={() => setHoveredMonthIdx(idx)}
                    onMouseLeave={() => setHoveredMonthIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={groupX - barW * 1.5 - gap}
                      y={190 - hEx}
                      width={barW}
                      height={Math.max(2, hEx)}
                      rx={4}
                      fill="#2563EB"
                      opacity={hoveredMonthIdx === null || isHovered ? 1 : 0.6}
                    />
                    <rect
                      x={groupX - barW / 2}
                      y={190 - hNon}
                      width={barW}
                      height={Math.max(2, hNon)}
                      rx={4}
                      fill="#EF4444"
                      opacity={hoveredMonthIdx === null || isHovered ? 1 : 0.6}
                    />
                    <rect
                      x={groupX + barW / 2 + gap}
                      y={190 - hConc}
                      width={barW}
                      height={Math.max(2, hConc)}
                      rx={4}
                      fill="#F59E0B"
                      opacity={hoveredMonthIdx === null || isHovered ? 1 : 0.6}
                    />
                    <text
                      x={groupX}
                      y="214"
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight={isHovered ? '600' : '400'}
                      fill={isHovered ? '#172238' : '#64748B'}
                      className="font-sans"
                    >
                      {bar.month}
                    </text>

                    {isHovered && (
                      <g>
                        <rect x={Math.min(480, Math.max(46, groupX - 68))} y={6} width={136} height={24} rx={6} fill="#0B1324" />
                        <text
                          x={Math.min(548, Math.max(114, groupX))}
                          y={22}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="600"
                          fill="#FFFFFF"
                          className="tabular-nums font-sans"
                        >
                          E:{bar.excusable}d · NE:{bar.nonExcusable}d · C:{bar.concurrent}d
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Delay by Classification Donut */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft-sm space-y-4">
          <div className="flex items-center gap-2">
            <PieChartIcon className="h-4.5 w-4.5 text-[#2563EB]" />
            <h2 className="text-[16px] font-heading font-bold text-[#172238]">
              Delay by Classification
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 pt-2">
            <div className="relative flex items-center justify-center">
              <svg width="170" height="170" viewBox="0 0 170 170" role="img" aria-label="Delay by Classification Donut Chart">
                <g transform="rotate(-90 85 85)">
                  <circle
                    cx="85"
                    cy="85"
                    r={donutSegments.radius}
                    fill="none"
                    stroke="#F1F5F9"
                    strokeWidth="22"
                  />
                  {donutSegments.slices.map(slice =>
                    slice.days > 0 ? (
                      <circle
                        key={slice.key}
                        cx="85"
                        cy="85"
                        r={donutSegments.radius}
                        fill="none"
                        stroke={slice.color}
                        strokeWidth={hoveredSlice === slice.key ? '25' : '22'}
                        strokeDasharray={`${slice.dashLength} ${donutSegments.circumference}`}
                        strokeDashoffset={slice.dashOffset}
                        strokeLinecap="butt"
                        onMouseEnter={() => setHoveredSlice(slice.key)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        className="transition-all duration-150 cursor-pointer"
                      />
                    ) : null
                  )}
                </g>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[22px] font-heading font-bold text-[#172238] tabular-nums leading-none">
                  {classificationTotals.excusable +
                    classificationTotals.nonExcusable +
                    classificationTotals.concurrent}
                  d
                </span>
                <span className="text-[11px] font-sans text-[#64748B] mt-1">Assessed</span>
              </div>
            </div>

            <div className="space-y-3 min-w-[165px]">
              {donutSegments.slices.map(slice => (
                <div
                  key={slice.key}
                  onMouseEnter={() => setHoveredSlice(slice.key)}
                  onMouseLeave={() => setHoveredSlice(null)}
                  className={`flex items-start gap-2.5 rounded-lg p-1.5 transition cursor-pointer ${
                    hoveredSlice === slice.key ? 'bg-slate-50' : ''
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full mt-1.5 shrink-0"
                    style={{ backgroundColor: slice.color }}
                  />
                  <div>
                    <div className="text-[12.5px] font-sans text-[#526179] leading-tight">
                      {slice.label}
                    </div>
                    <div className="text-[14.5px] font-heading font-bold text-[#172238] tabular-nums">
                      {slice.days} days
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Critical Path Movement + Activity Slippage Heatmap */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Critical Path Movement */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft-sm space-y-4">
          <div>
            <h2 className="text-[16px] font-heading font-bold text-[#172238]">
              Critical Path Movement
            </h2>
            <p className="text-[12.5px] font-sans text-[#526179]">
              Baseline vs current duration by activity (click any row to inspect CPM calculation trace)
            </p>
          </div>

          <div className="space-y-3.5">
            {activityVariances.map(item => {
              const basePct = Math.min(100, (item.baselineDur / maxActivityDur) * 100);
              const slipPct = Math.min(100 - basePct, (item.slipDays / maxActivityDur) * 100);

              return (
                <div
                  key={item.activityId}
                  onClick={() => handleInspectActivity(item.activityId)}
                  className="group cursor-pointer space-y-1.5 rounded-xl p-2 -mx-2 hover:bg-slate-50 transition"
                >
                  <div className="flex items-center justify-between text-[13px] font-sans">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-[#172238] truncate">{item.name}</span>
                      <Calculator className="h-3.5 w-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition shrink-0" />
                    </div>
                    <span
                      className={`font-heading font-bold text-[12.5px] tabular-nums shrink-0 ${
                        item.slipDays > 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {item.slipDays > 0 ? `+${item.slipDays}d` : 'On Track'}
                    </span>
                  </div>

                  <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden flex items-center">
                    <div
                      className="h-full bg-slate-300/80 rounded-l-full"
                      style={{ width: `${Math.max(6, basePct)}%` }}
                    />
                    {slipPct > 0 && (
                      <div
                        className="h-full bg-rose-400/85 rounded-r-full"
                        style={{ width: `${Math.max(3, slipPct)}%` }}
                      />
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-[11.5px] font-sans text-[#64748B] tabular-nums">
                    <span>Baseline: {item.baselineDur}d</span>
                    <span>Current: {item.currentDur}d</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Activity Slippage Heatmap */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft-sm space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-heading font-bold text-[#172238]">
                Activity Slippage Heatmap
              </h2>
              <p className="text-[12.5px] font-sans text-[#526179]">
                Planned vs actual duration variance across active workstreams
              </p>
            </div>

            <div className="flex items-center gap-3 text-[11.5px] font-sans text-[#64748B]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-300" />
                Planned
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                Slippage
              </span>
            </div>
          </div>

          <div className="space-y-3.5 pt-1">
            {activityVariances.map(item => {
              const plannedPct = Math.min(82, Math.max(22, (item.baselineDur / maxActivityDur) * 85));
              const slipPct =
                item.slipDays > 0
                  ? Math.min(100 - plannedPct, Math.max(8, (item.slipDays / maxActivityDur) * 85))
                  : 0;

              return (
                <div
                  key={`heat-${item.activityId}`}
                  onClick={() => handleInspectActivity(item.activityId)}
                  className="grid grid-cols-12 items-center gap-3 cursor-pointer group"
                >
                  <div className="col-span-4 text-[12.5px] font-sans font-medium text-[#172238] truncate group-hover:text-[#2563EB]">
                    {item.name}
                  </div>
                  <div className="col-span-8 h-6 rounded-md bg-slate-100 overflow-hidden flex items-center">
                    <div
                      className="h-full bg-blue-200/90 flex items-center px-2 text-[11px] font-heading font-semibold text-[#172238] tabular-nums whitespace-nowrap"
                      style={{ width: `${plannedPct}%` }}
                    >
                      {item.slipDays > 0 ? `+${item.slipDays}d slip` : 'No slip'}
                    </div>
                    {slipPct > 0 && (
                      <div
                        className="h-full bg-rose-500"
                        style={{ width: `${slipPct}%` }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 4: Sector Benchmarking Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-heading font-bold text-[#172238]">
              Sector Benchmarking
            </h2>
            <p className="text-[12.5px] font-sans text-[#526179]">
              Portfolio schedule velocity and completion variance compared with UK sector baselines
            </p>
          </div>
          <Award className="h-5 w-5 text-[#2563EB] shrink-0" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-sans">
            <thead>
              <tr className="border-b border-slate-200/80 text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 pr-4">Sector</th>
                <th className="py-3 px-4">Reference Matter</th>
                <th className="py-3 px-4">SPI vs Sector Benchmark</th>
                <th className="py-3 px-4 text-right">Industry Avg SPI</th>
                <th className="py-3 px-4 text-right">Your SPI</th>
                <th className="py-3 px-4 text-right">Industry Avg Delay</th>
                <th className="py-3 px-4 text-right">Your Delay</th>
                <th className="py-3 pl-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13.5px]">
              {sectorBenchmarks.map(row => {
                const badgeClass =
                  row.status === 'ON TRACK'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : row.status === 'CRITICAL'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200';

                const clampSpiPct = (s: number) => Math.max(6, Math.min(96, ((s - 0.4) / 0.8) * 100));
                const yourPct = clampSpiPct(row.yourSpi);
                const avgPct = clampSpiPct(row.industryAvgSpi);
                const beatsAvg = row.yourSpi >= row.industryAvgSpi;

                return (
                  <tr
                    key={row.sector}
                    onClick={() => switchProject(row.project.id)}
                    className={`hover:bg-slate-50/90 transition cursor-pointer ${
                      row.project.id === activeProject.id ? 'bg-blue-50/35' : ''
                    }`}
                  >
                    <td className="py-3.5 pr-4 font-semibold text-[#172238]">{row.sector}</td>
                    <td className="py-3.5 px-4 text-[#526179]">{row.project.title}</td>
                    <td className="py-3.5 px-4 min-w-[155px]">
                      <div className="relative h-2.5 w-full rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${beatsAvg ? 'bg-emerald-500' : 'bg-rose-500'}`}
                          style={{ width: `${yourPct}%` }}
                        />
                        <div
                          className="absolute -top-1 -bottom-1 w-0.5 bg-[#172238] rounded-full"
                          style={{ left: `${avgPct}%` }}
                          title={`Industry Avg SPI: ${row.industryAvgSpi.toFixed(2)}`}
                        />
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right text-[#526179] tabular-nums">
                      {row.industryAvgSpi.toFixed(2)}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-heading font-bold tabular-nums ${
                        beatsAvg ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {row.yourSpi.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right text-[#526179] tabular-nums">
                      {row.industryAvgDelay}d
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-heading font-bold tabular-nums ${
                        row.yourDelay <= row.industryAvgDelay ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {row.yourDelay}d
                    </td>
                    <td className="py-3.5 pl-4 text-right">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-heading font-bold uppercase tracking-wider ${badgeClass}`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <CalculationTraceModal
        isOpen={Boolean(activeTrace)}
        onClose={() => setActiveTrace(null)}
        trace={activeTrace}
      />
    </div>
  );
}

export default AnalyticsHubView;
