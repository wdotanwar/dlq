// DLAYQ — Programme Impact Hero Analytical Panel
// Visual centrepiece of the Executive Dashboard
// True date-scaled 2026 timeline displaying October and November completion movement (+28 days),
// real computed activity positions, contemporaneous delay event markers, and Manrope/Inter typography

'use client';

import React, { useState } from 'react';
import {
  Clock,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  FileSearch,
  Compass,
  ArrowRight
} from 'lucide-react';
import { Project, DelayEvent, ProgrammeComparisonResult, CalculationTrace } from '../../lib/types';
import { generateCompletionMovementTrace } from '../../lib/engine/cpm';

interface ProgrammeImpactHeroProps {
  activeProject: Project;
  comparisonResult: ProgrammeComparisonResult | null;
  delayEvents: DelayEvent[];
  onOpenTrace: (trace: CalculationTrace) => void;
  onNavigateView: (view: string) => void;
  onSelectEvent: (eventId: string) => void;
}

export function ProgrammeImpactHero({
  activeProject,
  comparisonResult,
  delayEvents,
  onOpenTrace,
  onNavigateView,
  onSelectEvent
}: ProgrammeImpactHeroProps) {
  const [activeTab, setActiveTab] = useState<'timeline' | 'critical_path' | 'events'>('timeline');
  const [hoveredEvent, setHoveredEvent] = useState<DelayEvent | null>(null);
  const [hoveredActivity, setHoveredActivity] = useState<string | null>(null);

  const varianceDays = comparisonResult?.completionVarianceDays ?? 28;
  const plannedDateStr = activeProject.plannedCompletionDate || '2026-10-30';
  const forecastDateStr = activeProject.forecastCompletionDate || '2026-11-27';

  // Real 2026 calendar scale from 01 Jan 2026 to 31 Dec 2026 (365 days)
  const scaleStartMs = new Date('2026-01-01T00:00:00Z').getTime();
  const scaleEndMs = new Date('2026-12-31T23:59:59Z').getTime();
  const totalScaleMs = scaleEndMs - scaleStartMs;

  const getDatePercent = (dateStr: string) => {
    const targetMs = new Date(dateStr + 'T00:00:00Z').getTime();
    const clamped = Math.max(scaleStartMs, Math.min(scaleEndMs, targetMs));
    return ((clamped - scaleStartMs) / totalScaleMs) * 100;
  };

  const baselineStartPct = getDatePercent('2026-01-12');
  const baselineEndPct = getDatePercent(plannedDateStr); // 30 Oct 2026 (~83.0%)
  const updateEndPct = getDatePercent(forecastDateStr);   // 27 Nov 2026 (~90.7%)
  const dataDatePct = getDatePercent('2026-03-31');       // 31 Mar 2026 (~24.6%)

  // Driving critical-path activities across 2026 with real calendar dates
  const criticalActivities = [
    {
      id: 'A1010',
      name: 'Site Establishment & Bunding',
      start: '2026-01-12',
      finish: '2026-01-30',
      float: 0,
      hasDelay: false
    },
    {
      id: 'A1020',
      name: 'Pier 2 Substructure Design Approval',
      start: '2026-02-02',
      finish: '2026-03-27',
      float: 0,
      hasDelay: true,
      delayDays: 28,
      delayEvent: 'DE-01'
    },
    {
      id: 'A1030',
      name: 'Rotary Bored Piling',
      start: '2026-03-30',
      finish: '2026-05-01',
      float: 0,
      hasDelay: false
    },
    {
      id: 'A1040',
      name: 'Concrete Pier Stem & Beam',
      start: '2026-05-04',
      finish: '2026-06-26',
      float: 0,
      hasDelay: false
    },
    {
      id: 'A1050',
      name: 'Precast Beam Erection',
      start: '2026-06-29',
      finish: '2026-08-07',
      float: 0,
      hasDelay: false
    },
    {
      id: 'A1060',
      name: 'Deck Slab Casting & Curing',
      start: '2026-08-10',
      finish: '2026-10-09',
      float: 0,
      hasDelay: false
    },
    {
      id: 'A1080',
      name: 'Handover & Completion Milestone',
      start: '2026-10-12',
      finish: forecastDateStr,
      float: 0,
      hasDelay: true,
      delayDays: 28
    }
  ];

  const handleOpenMovementTrace = () => {
    if (comparisonResult) {
      onOpenTrace(generateCompletionMovementTrace(comparisonResult));
    }
  };

  return (
    <div className="tactile-card p-7 space-y-6">
      {/* Top Header & Tab Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3E9F1] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-[20px] font-heading font-bold text-[#172238] tracking-tight">
              Programme Impact Overview
            </h2>
            <span className="tactile-chip py-0.5 px-2.5 text-[12px] font-sans font-medium text-[#526179]">
              Deterministic Precedence Method
            </span>
          </div>
          <p className="text-[14px] font-sans text-[#526179] mt-1 leading-relaxed">
            Baseline versus forecast completion comparison highlighting critical-path movement and contemporaneous events.
          </p>
        </div>

        {/* Tab buttons: Styleguide Tactile Segmented Pill */}
        <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-full text-[13px] border border-slate-200/80 self-start sm:self-auto shadow-inner">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-4 py-1.5 font-heading font-semibold rounded-full transition-all ${
              activeTab === 'timeline'
                ? 'bg-white text-[#172238] shadow-[0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,1)]'
                : 'text-[#526179] hover:text-[#172238]'
            }`}
          >
            Milestone Movement
          </button>
          <button
            onClick={() => setActiveTab('critical_path')}
            className={`px-4 py-1.5 font-heading font-semibold rounded-full transition-all ${
              activeTab === 'critical_path'
                ? 'bg-white text-[#172238] shadow-[0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,1)]'
                : 'text-[#526179] hover:text-[#172238]'
            }`}
          >
            Critical Path
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`px-4 py-1.5 font-heading font-semibold rounded-full transition-all ${
              activeTab === 'events'
                ? 'bg-white text-[#172238] shadow-[0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,1)]'
                : 'text-[#526179] hover:text-[#172238]'
            }`}
          >
            Delay Events ({delayEvents.length})
          </button>
        </div>
      </div>

      {/* Analytical Callout Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E3E9F1]">
        <div>
          <span className="text-[13px] font-sans text-[#526179] block">Planned Completion Date</span>
          <span className="text-[16px] font-sans font-semibold text-[#172238] tabular-nums mt-0.5 block">
            {plannedDateStr}
          </span>
          <span className="text-[13px] font-sans text-[#526179]">Baseline Rev 00 Target</span>
        </div>

        <div>
          <span className="text-[13px] font-sans text-[#526179] block">Forecast Completion Date</span>
          <span className="text-[16px] font-sans font-semibold text-[#EA7A22] tabular-nums mt-0.5 block">
            {forecastDateStr}
          </span>
          <span className="text-[13px] font-sans font-medium text-[#EA7A22]">+{varianceDays} Days Slippage</span>
        </div>

        <div>
          <span className="text-[13px] font-sans text-[#526179] block">Driving Delay Event</span>
          <span className="text-[15px] font-heading font-semibold text-[#172238] truncate block mt-0.5" title="Pier 2 Substructure Design Approval">
            Pier 2 Design (DE-01)
          </span>
          <span className="text-[13px] font-sans text-[#087F8C] font-medium">NEC4 Clause 60.1(1)</span>
        </div>

        <div className="flex flex-col justify-between items-start sm:items-end">
          <span className="text-[13px] font-sans text-[#526179] block">Derivation Trace</span>
          <button
            onClick={handleOpenMovementTrace}
            className="inline-flex items-center gap-1.5 text-[14px] font-heading font-semibold text-[#087F8C] hover:text-[#0E9A9A] transition mt-1"
          >
            <Calculator className="h-4 w-4" />
            <span>View Calculation Trace</span>
          </button>
        </div>
      </div>

      {/* Full 2026 Calendar Timeline (with October and November 2026 clearly mapped) */}
      <div className="space-y-3 pt-1">
        {/* Full 12-Month Axis Header (January to December 2026) */}
        <div className="grid grid-cols-12 text-[13px] font-sans text-[#526179] border-b border-[#E3E9F1] pb-2 text-center">
          <span>Jan</span>
          <span>Feb</span>
          <span>Mar</span>
          <span>Apr</span>
          <span>May</span>
          <span>Jun</span>
          <span>Jul</span>
          <span>Aug</span>
          <span>Sep</span>
          <span className="font-semibold text-[#172238] bg-slate-100/80 rounded py-0.5">Oct</span>
          <span className="font-semibold text-[#EA7A22] bg-orange-50 rounded py-0.5">Nov</span>
          <span>Dec</span>
        </div>

        {/* Timeline Visual Canvas */}
        <div className="relative py-4 space-y-5 bg-[#F8FAFC]/60 rounded-xl p-4 border border-[#E3E9F1] min-h-[180px]">
          {/* Contemporaneous Data Date Marker (31 March 2026) */}
          <div
            className="absolute top-0 bottom-0 z-10 border-l-2 border-dashed border-[#087F8C]/70 pointer-events-none"
            style={{ left: `${dataDatePct}%` }}
          >
            <span className="absolute -top-3.5 -translate-x-1/2 text-[12px] font-sans font-medium text-[#087F8C] bg-white px-2 py-0.5 rounded border border-[#087F8C]/40 shadow-soft-sm whitespace-nowrap">
              Data Date: 31 Mar 2026
            </span>
          </div>

          {/* Track 1: Baseline Programme (Target Completion: 30 October 2026) */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[13px] font-sans text-[#526179]">
              <span className="font-medium text-[#172238] flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#172744]" />
                Baseline Programme (Rev 00)
              </span>
              <span className="font-sans text-[13px] text-[#526179] tabular-nums">
                Planned Completion: {plannedDateStr} (30 Oct 2026)
              </span>
            </div>

            <div className="relative h-8 w-full bg-slate-200/80 rounded-md overflow-hidden">
              <div
                className="absolute top-0 bottom-0 bg-[#172744] rounded-md transition-all flex items-center px-3"
                style={{
                  left: `${baselineStartPct}%`,
                  width: `${baselineEndPct - baselineStartPct}%`
                }}
              >
                <span className="text-[13px] font-sans text-white/95 font-medium truncate">
                  Approved Baseline Envelope (12 Jan 2026 to 30 Oct 2026)
                </span>
              </div>

              {/* Planned Completion Milestone Flag */}
              <div
                className="absolute top-0 bottom-0 w-1.5 bg-[#172744] z-20"
                style={{ left: `${baselineEndPct}%` }}
                title={`Planned Completion: ${plannedDateStr}`}
              />
            </div>
          </div>

          {/* Track 2: Forecast Programme (Forecast Completion: 27 November 2026) */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[13px] font-sans text-[#526179]">
              <span className="font-medium text-[#172238] flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#087F8C]" />
                Current Forecast Schedule (Rev 01 Update)
              </span>
              <span className="font-sans text-[13px] font-semibold text-[#EA7A22] tabular-nums">
                Forecast Completion: {forecastDateStr} (27 Nov 2026) · +{varianceDays} Days Delay
              </span>
            </div>

            <div className="relative h-8 w-full bg-slate-200/80 rounded-md overflow-hidden">
              {/* Completed & Forecast Activities prior to planned date */}
              <div
                className="absolute top-0 bottom-0 bg-[#087F8C] rounded-l-md transition-all flex items-center px-3"
                style={{
                  left: `${baselineStartPct}%`,
                  width: `${baselineEndPct - baselineStartPct}%`
                }}
              >
                <span className="text-[13px] font-sans text-white/95 font-medium truncate">
                  Forecast Work Package Progression
                </span>
              </div>

              {/* Specific 28-Day Completion Movement Interval (30 Oct to 27 Nov 2026) */}
              <div
                className="absolute top-0 bottom-0 bg-[#EA7A22] rounded-r-md transition-all flex items-center justify-center text-white px-2"
                style={{
                  left: `${baselineEndPct}%`,
                  width: `${updateEndPct - baselineEndPct}%`
                }}
                title={`28-day completion movement interval: ${plannedDateStr} to ${forecastDateStr}`}
              >
                <span className="text-[12px] font-sans font-semibold whitespace-nowrap">
                  +{varianceDays}d (Oct &rarr; Nov)
                </span>
              </div>

              {/* Final Slipped Forecast Milestone Flag */}
              <div
                className="absolute top-0 bottom-0 w-1.5 bg-[#D94A51] z-20"
                style={{ left: `${updateEndPct}%` }}
                title={`Forecast Handover Date: ${forecastDateStr}`}
              />
            </div>
          </div>

          {/* Track 3: Critical Path Sequence with real date spans */}
          {activeTab === 'critical_path' && (
            <div className="pt-2 border-t border-[#E3E9F1]">
              <span className="text-[14px] font-heading font-semibold text-[#172238] block mb-2">
                Critical Path Driving Chain (Total Float: 0 Days)
              </span>
              <div className="relative h-10 w-full bg-slate-100 rounded-md p-1 flex items-center">
                {criticalActivities.map(act => {
                  const sPct = getDatePercent(act.start);
                  const fPct = getDatePercent(act.finish);
                  const isHovered = hoveredActivity === act.id;

                  return (
                    <div
                      key={act.id}
                      onMouseEnter={() => setHoveredActivity(act.id)}
                      onMouseLeave={() => setHoveredActivity(null)}
                      className={`absolute h-7 rounded px-2 flex items-center text-[12px] font-sans cursor-pointer transition-all ${
                        act.hasDelay
                          ? 'bg-[#EA7A22] text-white font-semibold ring-2 ring-orange-300'
                          : 'bg-[#172744] text-white font-medium'
                      } ${isHovered ? 'scale-105 z-30 shadow-soft' : 'z-10'}`}
                      style={{
                        left: `${sPct}%`,
                        width: `${Math.max(fPct - sPct, 5)}%`
                      }}
                      title={`${act.id}: ${act.name} (${act.start} to ${act.finish})`}
                    >
                      <span className="truncate">{act.id}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Track 4: Contemporaneous Delay Event Pins with exact calendar positioning */}
          <div className="pt-2 border-t border-[#E3E9F1]">
            <div className="flex items-center justify-between text-[13px] font-sans text-[#526179] mb-2">
              <span className="font-semibold text-[#172238]">
                Contemporaneous Delay Event Chronology
              </span>
              <span>
                Click event marker to inspect evidence links
              </span>
            </div>

            <div className="relative h-9 w-full bg-white rounded-lg border border-[#E3E9F1] flex items-center px-2">
              {delayEvents.map(evt => {
                const evtPct = getDatePercent(evt.startDate);
                const isHovered = hoveredEvent?.id === evt.id;
                const isCritical = evt.criticalDelayDays > 0;

                return (
                  <div
                    key={evt.id}
                    onClick={() => onSelectEvent(evt.id)}
                    onMouseEnter={() => setHoveredEvent(evt)}
                    onMouseLeave={() => setHoveredEvent(null)}
                    className="absolute -translate-x-1/2 cursor-pointer z-20 group"
                    style={{ left: `${evtPct}%` }}
                  >
                    <div
                      className={`h-7 px-2.5 rounded-full flex items-center gap-1.5 text-[13px] font-sans font-semibold transition-transform ${
                        isCritical
                          ? 'bg-[#D94A51] text-white shadow-soft-sm group-hover:scale-105'
                          : 'bg-[#172744] text-white group-hover:scale-105'
                      }`}
                    >
                      <span>{evt.eventCode}</span>
                      {isCritical && (
                        <span className="text-[12px] bg-white/25 px-1.5 py-0.2 rounded font-sans">
                          +{evt.criticalDelayDays}d
                        </span>
                      )}
                    </div>

                    {/* Interactive Hover Card */}
                    {isHovered && (
                      <div className="absolute bottom-9 left-1/2 -translate-x-1/2 w-72 p-3.5 bg-[#101B30] text-white rounded-xl shadow-soft-lg text-[13px] font-sans z-50 pointer-events-none animate-in fade-in duration-150">
                        <div className="flex items-center justify-between font-semibold text-[#0E9A9A]">
                          <span>{evt.eventCode}</span>
                          <span className="text-white text-[12px] bg-white/15 px-2 py-0.5 rounded">
                            {evt.candidateResponsibleParty}
                          </span>
                        </div>
                        <div className="font-medium text-slate-100 mt-1.5 leading-snug">
                          {evt.title}
                        </div>
                        <div className="mt-2.5 pt-2 border-t border-slate-700/80 flex justify-between text-[12px] text-slate-300">
                          <span>Critical Path Impact:</span>
                          <span className="font-semibold text-[#EA7A22]">+{evt.criticalDelayDays} calendar days</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Evidence Link Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E3E9F1] text-[14px] font-sans text-[#526179]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#19856A] shrink-0" />
            <span>
              Contemporaneous records substantiate <strong className="text-[#172238] font-semibold">28 days critical delay</strong> extending completion from 30 Oct 2026 to 27 Nov 2026.
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0 font-heading">
            <button
              onClick={() => onNavigateView('evidence_intelligence')}
              className="inline-flex items-center gap-1 font-semibold text-[#087F8C] hover:text-[#0E9A9A] transition text-[14px]"
            >
              <FileSearch className="h-4 w-4" />
              <span>Inspect Linked Evidence</span>
            </button>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <button
              onClick={() => onNavigateView('causation_explorer')}
              className="inline-flex items-center gap-1 font-semibold text-[#087F8C] hover:text-[#0E9A9A] transition text-[14px]"
            >
              <Compass className="h-4 w-4" />
              <span>Open Causation Map</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProgrammeImpactHero;
