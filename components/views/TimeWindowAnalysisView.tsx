// DLAYQ — Time-Window Analysis & Contemporaneous Progress Comparison
// Window-by-window analysis of multi-period updates, critical-path evolution, float consumption, and logic alterations

'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Layers,
  Clock,
  AlertTriangle,
  CheckCircle2,
  GitCompare,
  TrendingUp,
  Activity,
  ArrowRight,
  ShieldAlert,
  Info,
  Download,
  Terminal,
  FileCode,
  ShieldCheck,
  Check
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { TimeWindow } from '../../lib/types';
import {
  executeTimeWindowAnalysis,
  ENGINE_CAPABILITIES
} from '../../lib/engine/windowAnalysis';
import { WindowDriftWaterfallChart } from '../charts/ForensicCharts';

const DEFAULT_TIME_WINDOWS: TimeWindow[] = [
  {
    id: 'WIN-01',
    windowNumber: 1,
    title: 'Window 1: Jan 2026 – Feb 2026 (Site Mobilisation & Ground Investigation)',
    startDate: '2026-01-05',
    endDate: '2026-02-28',
    baselineProgrammeId: 'PROG-BASE-00',
    baselineName: 'Rev 00 Baseline',
    updateProgrammeId: 'PROG-UPD-01',
    updateName: 'Rev 01 Progress Update',
    asPlannedCompletion: '2026-10-30',
    forecastCompletion: '2026-11-27',
    windowVarianceDays: 28,
    criticalPathActivities: ['A1020', 'A1030', 'A1040', 'A1050', 'A1060', 'A1070', 'A1080'],
    floatConsumedDays: 28,
    progressAchievedPercent: 18,
    progressPlannedPercent: 24,
    relationshipChangesCount: 2,
    concurrencyRisk: 'Potential',
    dominantDelayDriver: 'Pier 2 Substructure Rebar Redesign (PMI-024)',
    dominantParty: 'Employer / Designer',
    notes: 'Primary critical path shifted onto Pier 2 substructure following PMI-024. Float consumed on Pier 1 from +28d to 0d.',
    limitations: [
      'Resource levelling overrides not modeled.',
      'SCL Principle 10: Event overlap on Pier 1 and Pier 2 screened but not automatically deemed legally concurrent.'
    ]
  },
  {
    id: 'WIN-02',
    windowNumber: 2,
    title: 'Window 2: Mar 2026 – Apr 2026 (Piling Operations & Substructure Rebar)',
    startDate: '2026-03-01',
    endDate: '2026-04-30',
    baselineProgrammeId: 'PROG-UPD-01',
    baselineName: 'Rev 01 Progress Update',
    updateProgrammeId: 'PROG-UPD-02',
    updateName: 'Rev 02 Progress Update',
    asPlannedCompletion: '2026-11-27',
    forecastCompletion: '2026-11-27',
    windowVarianceDays: 0,
    criticalPathActivities: ['A1030', 'A1040', 'A1050', 'A1060', 'A1070', 'A1080'],
    floatConsumedDays: 4,
    progressAchievedPercent: 42,
    progressPlannedPercent: 44,
    relationshipChangesCount: 0,
    concurrencyRisk: 'None',
    dominantDelayDriver: 'Critical Path Stabilized',
    dominantParty: 'Main Contractor (Pacing Progress)',
    notes: 'No further net slippage to completion date. Contractor paced non-critical Pier 1 deck activities to align with Pier 2 finish.',
    limitations: [
      'Pacing progress modeled as planned duration preservation under SCL Core Principle 12.'
    ]
  },
  {
    id: 'WIN-03',
    windowNumber: 3,
    title: 'Window 3: May 2026 – Jun 2026 (Superstructure Deck Post-Tensioning)',
    startDate: '2026-05-01',
    endDate: '2026-06-30',
    baselineProgrammeId: 'PROG-UPD-02',
    baselineName: 'Rev 02 Progress Update',
    updateProgrammeId: 'PROG-UPD-03',
    updateName: 'Rev 03 Progress Update',
    asPlannedCompletion: '2026-11-27',
    forecastCompletion: '2026-12-04',
    windowVarianceDays: 7,
    criticalPathActivities: ['A1050', 'A1060', 'A1070', 'A1080'],
    floatConsumedDays: 7,
    progressAchievedPercent: 68,
    progressPlannedPercent: 73,
    relationshipChangesCount: 1,
    concurrencyRisk: 'None',
    dominantDelayDriver: 'Severe Adverse Weather (High Winds on Crane Hoisting)',
    dominantParty: 'Neutral Risk (Weather)',
    notes: 'Gale-force winds prevented tandem crane picks for precast segmental deck units.',
    limitations: [
      'Met Office 10-year statistical return period comparison required before concluding excusable non-compensable entitlement.'
    ]
  }
];

export function TimeWindowAnalysisView() {
  const {
    activeProject,
    programmes,
    comparisonResult,
    logAudit
  } = useDLAYQ();

  const [selectedWindowId, setSelectedWindowId] = useState<string>('WIN-01');
  const [activeTab, setActiveTab] = useState<'comparison' | 'float_consumption' | 'logic_changes' | 'quality_exceptions' | 'capabilities'>('comparison');

  const selectedWindow =
    DEFAULT_TIME_WINDOWS.find(w => w.id === selectedWindowId) || DEFAULT_TIME_WINDOWS[0];

  // Run deterministic window analysis
  const baseProg = programmes[0];
  const updProg = programmes[1] || programmes[0];

  const windowReport = executeTimeWindowAnalysis(
    selectedWindow,
    baseProg,
    updProg,
    ['DE-01 (Pier 2 Redesign)'],
    ['DE-02 (Piling Rig Failure)', 'DE-03 (Cable Pulling)']
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#182338] tracking-tight">
              Time-Window Analysis & Contemporaneous Progress Comparison
            </h1>
            <span className="font-mono text-[11px] font-semibold text-[#008C88] bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 rounded-md">
              SCL Delay & Disruption Protocol 2nd Ed.
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-1.5">
            Period-by-period forensic evaluation of schedule movement, float consumption, and critical path evolution.
          </p>
        </div>
      </div>

      {/* P6 & Scheduling Equivalence Limitation Notice */}
      <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-4 text-xs text-amber-950 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold uppercase tracking-wider block text-amber-900 text-[11px]">
            Scheduling Engine Specification & Methodology Disclaimer
          </span>
          <p className="leading-relaxed text-amber-800 text-xs">
            DLAYQ executes a deterministic Precedence Diagramming Method (PDM) forward and backward pass for FS, SS, FF, SF relationships with calendar lags. DLAYQ does not claim automatic 100% equivalence with Oracle Primavera P6 or ASTA Powerproject under resource-levelled calendars without benchmark calibration. Features requiring manual review are displayed as limitations below.
          </p>
        </div>
      </div>

      {/* Time-Window Selector Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {DEFAULT_TIME_WINDOWS.map(w => {
          const isSelected = w.id === selectedWindow.id;
          return (
            <div
              key={w.id}
              onClick={() => setSelectedWindowId(w.id)}
              className={`cursor-pointer rounded-xl border p-4.5 bg-white transition shadow-xs space-y-2.5 flex flex-col justify-between ${
                isSelected
                  ? 'border-[#008C88] ring-2 ring-[#008C88]/15 bg-teal-500/[0.02]'
                  : 'border-[#E2E8F0] hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-[#182338]">WINDOW {w.windowNumber}</span>
                  <span className={`font-mono text-xs font-bold tabular-nums ${w.windowVarianceDays > 0 ? 'text-[#DC2626]' : 'text-[#64748B]'}`}>
                    +{w.windowVarianceDays}d Slippage
                  </span>
                </div>

                <h3 className="mt-1.5 text-xs font-bold text-[#182338] leading-snug">
                  {w.title}
                </h3>

                <p className="mt-1 text-[11px] text-[#64748B] line-clamp-2">
                  {w.notes}
                </p>
              </div>

              <div className="mt-2.5 pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#64748B] font-mono">
                <span className="tabular-nums">{w.startDate} to {w.endDate}</span>
                <span className="text-[#008C88] font-bold font-sans text-xs">{w.dominantParty}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual Time-Window Waterfall & Progress Variance Charts */}
      <WindowDriftWaterfallChart
        windows={DEFAULT_TIME_WINDOWS.reduce<
          Array<{
            id: string;
            label: string;
            windowVarianceDays: number;
            cumulativeDays: number;
            progressAchieved: number;
            progressPlanned: number;
            dominantParty: string;
          }>
        >((acc, w) => {
          const prev = acc.length > 0 ? acc[acc.length - 1].cumulativeDays : 0;
          acc.push({
            id: w.id,
            label: `Window ${w.windowNumber}`,
            windowVarianceDays: w.windowVarianceDays,
            cumulativeDays: prev + w.windowVarianceDays,
            progressAchieved: w.progressAchievedPercent,
            progressPlanned: w.progressPlannedPercent,
            dominantParty: w.dominantParty
          });
          return acc;
        }, [])}
        selectedId={selectedWindow.id}
        onSelect={setSelectedWindowId}
      />

      {/* Primary Key Metrics for Selected Window */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <span className="text-[11px] font-heading font-semibold uppercase text-[#64748B] tracking-wide block">Window Net Slippage</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-[32px] font-bold font-heading text-amber-700 tracking-tight leading-none">
              +{selectedWindow.windowVarianceDays}
            </span>
            <span className="text-xs text-[#64748B] font-sans">calendar days</span>
          </div>
          <span className="mt-2 text-[12px] text-[#64748B] block font-sans tabular-nums">
            {selectedWindow.asPlannedCompletion} &rarr; {selectedWindow.forecastCompletion}
          </span>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <span className="text-[11px] font-heading font-semibold uppercase text-[#64748B] tracking-wide block">Total Float Consumed</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-[32px] font-bold font-heading text-[#182338] tracking-tight leading-none">
              {selectedWindow.floatConsumedDays}
            </span>
            <span className="text-xs text-[#64748B] font-sans">days consumed</span>
          </div>
          <span className="mt-2 text-[12px] text-[#DC2626] block font-semibold font-sans">
            {windowReport.floatLostActivities.length} activities lost float
          </span>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <span className="text-[11px] font-heading font-semibold uppercase text-[#64748B] tracking-wide block">Progress Achieved vs Planned</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-[32px] font-bold font-heading text-[#008C88] tracking-tight leading-none">
              {selectedWindow.progressAchievedPercent}%
            </span>
            <span className="text-xs text-[#64748B] font-sans tabular-nums">/ {selectedWindow.progressPlannedPercent}% target</span>
          </div>
          <span className="mt-2 text-[12px] text-amber-700 block font-semibold font-sans tabular-nums">
            -{selectedWindow.progressPlannedPercent - selectedWindow.progressAchievedPercent}% physical progress variance
          </span>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <span className="text-[11px] font-heading font-semibold uppercase text-[#64748B] tracking-wide block">Principle 10 Concurrency Screen</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-base font-bold text-[#182338]">
              {selectedWindow.concurrencyRisk}
            </span>
          </div>
          <span className="mt-1 text-[11px] text-[#64748B] block leading-tight">
            Overlapping candidate events analyzed on parallel branches
          </span>
        </div>
      </div>

      {/* Sub-Tabs: Comparison / Float Consumption / Logic Changes / Quality Exceptions / Capabilities */}
      <div className="space-y-4">
        <div className="flex items-center gap-1.5 border-b border-[#E2E8F0] pb-2 overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('comparison')}
            className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
              activeTab === 'comparison'
                ? 'bg-[#0C1729] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
            }`}
          >
            Programme Comparison & Critical Path
          </button>
          <button
            onClick={() => setActiveTab('float_consumption')}
            className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
              activeTab === 'float_consumption'
                ? 'bg-[#0C1729] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
            }`}
          >
            Float Consumption Register ({windowReport.floatLostActivities.length})
          </button>
          <button
            onClick={() => setActiveTab('logic_changes')}
            className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
              activeTab === 'logic_changes'
                ? 'bg-[#0C1729] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
            }`}
          >
            Logic & Lag Alterations ({windowReport.logicModifications.length})
          </button>
          <button
            onClick={() => setActiveTab('quality_exceptions')}
            className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
              activeTab === 'quality_exceptions'
                ? 'bg-[#0C1729] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
            }`}
          >
            Quality Exceptions ({windowReport.qualityExceptions.length})
          </button>
          <button
            onClick={() => setActiveTab('capabilities')}
            className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
              activeTab === 'capabilities'
                ? 'bg-[#0C1729] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
            }`}
          >
            Engine Capabilities & Benchmark
          </button>
        </div>

        {/* TAB 1: PROGRAMME COMPARISON */}
        {activeTab === 'comparison' && (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#182338]">
                  Contemporaneous Precedence Variance: {selectedWindow.baselineName} vs {selectedWindow.updateName}
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Data Date: <span className="font-mono tabular-nums">{windowReport.comparison.dataDate}</span> · Baseline Planned Finish: <span className="font-mono tabular-nums">{selectedWindow.asPlannedCompletion}</span>
                </p>
              </div>
              <span className="font-mono text-xs font-bold tabular-nums text-[#DC2626] bg-red-50 border border-red-200/80 px-2.5 py-1 rounded-md">
                +{windowReport.comparison.completionVarianceDays}d Critical Path Delay
              </span>
            </div>

            <div className="overflow-x-auto rounded-lg border border-[#E2E8F0]">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="sticky top-0 bg-slate-50/95 backdrop-blur-xs border-b border-[#E2E8F0] text-[#182338] font-semibold text-[11px]">
                    <th className="py-3 px-3.5">Activity ID</th>
                    <th className="py-3 px-3.5">Description</th>
                    <th className="py-3 px-3.5">Baseline Finish</th>
                    <th className="py-3 px-3.5">Update Finish</th>
                    <th className="py-3 px-3.5 text-right">Variance</th>
                    <th className="py-3 px-3.5 text-right">Total Float</th>
                    <th className="py-3 px-3.5 text-center">Path Status</th>
                    <th className="py-3 px-3.5">Responsible Party</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] font-sans text-[12.5px] tabular-nums">
                  {windowReport.comparison.variances.map(v => (
                    <tr key={v.activityId} className="hover:bg-slate-50/80 transition-colors h-11">
                      <td className="py-2.5 px-3.5 font-bold text-[#182338]">{v.activityId}</td>
                      <td className="py-2.5 px-3.5 font-sans font-medium text-[#182338]">{v.name}</td>
                      <td className="py-2.5 px-3.5 text-[#64748B] tabular-nums">{v.baselineFinish}</td>
                      <td className="py-2.5 px-3.5 text-[#182338] font-semibold tabular-nums">{v.updateFinish}</td>
                      <td className={`py-2.5 px-3.5 text-right font-bold tabular-nums ${v.finishVarianceDays > 0 ? 'text-[#DC2626]' : 'text-[#64748B]'}`}>
                        {v.finishVarianceDays > 0 ? `+${v.finishVarianceDays}d` : `${v.finishVarianceDays}d`}
                      </td>
                      <td className="py-2.5 px-3.5 text-right tabular-nums">{v.updateFloat}d</td>
                      <td className="py-2.5 px-3.5 text-center">
                        {v.updateCritical ? (
                          <span className="font-sans font-bold text-[10px] text-[#DC2626] bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                            CRITICAL
                          </span>
                        ) : (
                          <span className="font-sans text-[10px] text-[#64748B] bg-slate-100 px-2 py-0.5 rounded">
                            NON-CRITICAL
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3.5 font-sans text-[#182338]">{v.responsibleParty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Concurrency Screening Box */}
            <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4 space-y-2 text-xs">
              <span className="font-bold text-[#182338] block text-[11px] uppercase tracking-wider">SCL Protocol Core Principle 10 Concurrency Assessment</span>
              <p className="text-[#182338] leading-relaxed font-medium">
                {windowReport.concurrencyScreening.concurrencyAssessmentText}
              </p>
              <p className="text-[11px] text-[#64748B] italic pt-1.5 border-t border-[#E2E8F0]">
                <strong className="text-[#182338]">Legal Rule:</strong> {windowReport.concurrencyScreening.legalCaveat}
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: FLOAT CONSUMPTION REGISTER */}
        {activeTab === 'float_consumption' && (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <div className="border-b border-[#E2E8F0] pb-3">
              <h3 className="text-sm font-bold text-[#182338]">
                Total Float Consumption & Criticality Migration Register
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Tracks activities that consumed float buffer during this reporting period, identifying near-critical path shifts.
              </p>
            </div>

            <div className="overflow-x-auto rounded-lg border border-[#E2E8F0]">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="sticky top-0 bg-slate-50/95 backdrop-blur-xs border-b border-[#E2E8F0] text-[#182338] font-semibold text-[11px]">
                    <th className="py-3 px-3.5">Activity ID</th>
                    <th className="py-3 px-3.5">Description</th>
                    <th className="py-3 px-3.5 text-right">Baseline Float</th>
                    <th className="py-3 px-3.5 text-right">Update Float</th>
                    <th className="py-3 px-3.5 text-right">Float Consumed</th>
                    <th className="py-3 px-3.5 text-center">Criticality Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] font-sans text-[12.5px] tabular-nums">
                  {windowReport.floatLostActivities.map(item => (
                    <tr key={item.activityId} className="hover:bg-slate-50/80 transition-colors h-11">
                      <td className="py-2.5 px-3.5 font-bold text-[#182338]">{item.activityId}</td>
                      <td className="py-2.5 px-3.5 font-sans text-[#182338] font-medium">{item.name}</td>
                      <td className="py-2.5 px-3.5 text-right text-[#64748B] tabular-nums">{item.baselineFloat}d</td>
                      <td className="py-2.5 px-3.5 text-right text-[#182338] font-semibold tabular-nums">{item.updateFloat}d</td>
                      <td className="py-2.5 px-3.5 text-right font-bold text-amber-700 tabular-nums">-{item.floatConsumed}d</td>
                      <td className="py-2.5 px-3.5 text-center font-sans">
                        {item.becameCritical ? (
                          <span className="font-bold text-[10px] text-[#DC2626] bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                            BECAME CRITICAL
                          </span>
                        ) : (
                          <span className="text-[10px] text-[#64748B] bg-slate-100 px-2 py-0.5 rounded">
                            Buffer Eroded
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: LOGIC & LAG MODIFICATIONS */}
        {activeTab === 'logic_changes' && (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <div className="border-b border-[#E2E8F0] pb-3">
              <h3 className="text-sm font-bold text-[#182338]">
                Programme Logic Alterations & Lag Modifications
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Audits sequence revisions, predecessor additions/deletions, and lag modifications between baseline and update.
              </p>
            </div>

            {windowReport.logicModifications.length > 0 ? (
              <div className="space-y-2.5 text-xs">
                {windowReport.logicModifications.map((mod, i) => (
                  <div key={i} className="rounded-xl border border-[#E2E8F0] p-4 bg-slate-50/50 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#182338] font-mono">{mod.activityId} — {mod.name}</span>
                      <span className="text-[10px] font-semibold uppercase bg-teal-50 border border-teal-200 text-[#008C88] px-2 py-0.5 rounded">
                        {mod.changeType.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-[#64748B] font-mono text-[11px] tabular-nums">{mod.detail}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B] italic">No logic link modifications detected between selected programme updates.</p>
            )}
          </div>
        )}

        {/* TAB 4: QUALITY EXCEPTIONS */}
        {activeTab === 'quality_exceptions' && (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <div className="border-b border-[#E2E8F0] pb-3">
              <h3 className="text-sm font-bold text-[#182338]">
                Schedule Quality Exceptions & SCL Compliance Screen
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Flags open starts, open finishes, negative lags, and circular logic risks according to SCL Protocol guidance.
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              {windowReport.qualityExceptions.map((ex, i) => (
                <div key={i} className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#182338] font-mono">{ex.activityId} — {ex.activityName}</span>
                    <span className="text-[10px] font-bold uppercase bg-amber-100 text-amber-900 px-2 py-0.5 rounded">
                      {ex.code.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-[#182338] font-medium">{ex.message}</p>
                  <p className="text-[11px] text-[#64748B] italic">
                    <strong className="text-[#182338]">Remedy:</strong> {ex.remedialAdvice}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: CAPABILITIES & BENCHMARK NOTES */}
        {activeTab === 'capabilities' && (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <div className="border-b border-[#E2E8F0] pb-3">
              <h3 className="text-sm font-bold text-[#182338]">
                Scheduling Engine Capabilities & Technical Limitations
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Transparent statement of supported precedence logic and explicit calculation assumptions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/30 p-4.5 space-y-2">
                <span className="font-bold text-emerald-950 block flex items-center gap-1.5 text-xs">
                  <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                  Supported Scheduling Features:
                </span>
                <ul className="list-disc pl-5 space-y-1 text-[#182338] text-[11px]">
                  {windowReport.supportedFeatures.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                  <li>Supported relationship types: {ENGINE_CAPABILITIES.supportedRelationships.join(', ')}.</li>
                  <li>Supported calendars: {ENGINE_CAPABILITIES.supportedCalendars.join(', ')}.</li>
                </ul>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/60 p-4.5 space-y-2">
                <span className="font-bold text-[#182338] block flex items-center gap-1.5 text-xs">
                  <Info className="h-4 w-4 text-[#64748B]" />
                  Engine Limitations & Professional Disclosures:
                </span>
                <ul className="list-disc pl-5 space-y-1 text-[#64748B] text-[11px]">
                  {windowReport.unsupportedFeaturesLimitations.map((lim, i) => (
                    <li key={i}>{lim}</li>
                  ))}
                  {ENGINE_CAPABILITIES.unsupportedFeatures.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
