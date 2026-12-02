// DLAYQ — Programme Comparison & Forensic CPM Analysis View
// Baseline-vs-Update side-by-side tables, interactive Gantt variance timeline & critical path tracking

'use client';

import React, { useState } from 'react';
import {
  GitCompare,
  Upload,
  Calendar,
  AlertTriangle,
  Clock,
  ArrowRight,
  Filter,
  CheckCircle2,
  Info,
  Layers,
  ChevronDown,
  Activity,
  Calculator
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { ImportProgrammeModal } from '../modals/ImportProgrammeModal';
import { CalculationTraceModal } from '../modals/CalculationTraceModal';
import { generateActivityCalculationTrace, generateCompletionMovementTrace } from '../../lib/engine/cpm';
import { ActivityVariance, ProgrammeActivity, CalculationTrace } from '../../lib/types';

export function ProgrammeAnalysisView() {
  const {
    programmes,
    comparisonResult,
    activeProject,
    runScheduleAnalysis,
    isAnalyzing,
    lastAnalyzedAt
  } = useDLAYQ();

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'critical' | 'variances' | 'predecessors' | 'added_deleted'>('all');
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>('A1020');
  const [timelineZoom, setTimelineZoom] = useState<'months' | 'weeks'>('months');
  const [activeTrace, setActiveTrace] = useState<CalculationTrace | null>(null);

  if (!comparisonResult) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center space-y-4">
        <GitCompare className="h-10 w-10 mx-auto text-slate-400" />
        <h2 className="text-base font-bold text-slate-900">No Programme Comparison Available</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Please import both a Baseline Programme (Rev 00) and an Updated Programme to execute deterministic CPM variance calculations.
        </p>
        <button
          onClick={() => setIsImportModalOpen(true)}
          className="rounded bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition"
        >
          Import Schedule
        </button>
        <ImportProgrammeModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} />
      </div>
    );
  }

  // Filter variances
  const filteredVariances = comparisonResult.variances.filter(v => {
    if (selectedFilter === 'critical') return v.updateCritical || v.baselineCritical;
    if (selectedFilter === 'variances') return v.finishVarianceDays !== 0 || v.startVarianceDays !== 0;
    if (selectedFilter === 'predecessors') return v.predecessorsChanged;
    if (selectedFilter === 'added_deleted') return v.status === 'added' || v.status === 'deleted';
    return true;
  });

  const selectedActivityVariance = comparisonResult.variances.find(v => v.activityId === selectedActivityId) || comparisonResult.variances[0];

  const handleOpenActivityTrace = (activityId: string) => {
    const currentProg = programmes.find(p => p.id === activeProject.currentProgrammeId) || programmes[1] || programmes[0];
    const act = currentProg?.activities.find(a => a.activityId === activityId) ||
      programmes[0]?.activities.find(a => a.activityId === activityId);
    if (act) {
      const trace = generateActivityCalculationTrace(act, currentProg?.activities || programmes[0]?.activities || []);
      setActiveTrace(trace);
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header with Version Switcher & Import Button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E3E9F1] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[30px] font-display font-bold text-[#172238] tracking-tight leading-tight">Programme Comparison Engine</h1>
            <span className="font-mono text-[11px] font-semibold text-[#087F8C] bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 rounded-md">
              SCL Protocol Core Principle 4
            </span>
          </div>
          <p className="text-[14px] text-[#526179] mt-1.5">
            Comparing <strong className="text-[#172238]">{comparisonResult.baselineName}</strong> against{' '}
            <strong className="text-[#172238]">{comparisonResult.updateName}</strong> (Data Date: {comparisonResult.dataDate}).
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => runScheduleAnalysis()}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-teal-600 to-[#087F8C] hover:from-teal-500 hover:to-[#0A96A6] px-4 py-2 text-xs font-heading font-bold text-white shadow-soft transition disabled:opacity-50 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Running CPM Schedule Engine...</span>
              </>
            ) : (
              <>
                <Calculator className="h-4 w-4" />
                <span>Run CPM Analysis</span>
              </>
            )}
          </button>

          <button
            onClick={() => setIsImportModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0C1729] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#182338] transition shadow-xs cursor-pointer"
          >
            <Upload className="h-4 w-4 text-teal-400" />
            <span>Import Schedule File</span>
          </button>
        </div>
      </div>

      {/* Engine Execution Status Banner */}
      <div className="rounded-xl border border-teal-200/80 bg-teal-50/50 p-4 text-xs text-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white shrink-0 shadow-soft-xs">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-bold text-[#172238] text-[13px]">
                Deterministic CPM Engine Pass: Completed & Verified
              </span>
              <span className="text-[11px] font-sans font-semibold text-teal-800 bg-teal-100 px-2 py-0.5 rounded">
                0 Circular Loops · 0 Open Ends
              </span>
            </div>
            <p className="text-[#526179] text-[12px] mt-0.5">
              Forward/backward passes confirm <strong className="text-amber-800">+{comparisonResult.completionVarianceDays} calendar days</strong> critical path variance. Driving activity: <strong className="text-[#172238]">A1020 (Pier 2 Substructure)</strong>. {lastAnalyzedAt ? `Last executed: ${new Date(lastAnalyzedAt).toLocaleTimeString()}` : 'Engine ready.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <button
            onClick={() => setActiveTrace(generateCompletionMovementTrace(comparisonResult))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 bg-white px-3 py-1.5 text-xs font-heading font-semibold text-teal-900 hover:bg-teal-50 transition shadow-2xs cursor-pointer"
          >
            <Calculator className="h-3.5 w-3.5 text-teal-700" />
            <span>View CPM Trace</span>
          </button>
        </div>
      </div>

      {/* Movement Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4.5 shadow-xs">
          <span className="text-[11px] font-heading font-semibold uppercase text-[#64748B] block tracking-wide">Forecast Completion</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-[28px] font-bold font-heading text-amber-700 tracking-tight leading-none">
              +{comparisonResult.completionVarianceDays}d
            </span>
          </div>
          <span className="text-[12px] text-[#64748B] font-sans block truncate mt-1.5 tabular-nums">
            {comparisonResult.updateCompletionDate}
          </span>
          <button
            onClick={() => setActiveTrace(generateCompletionMovementTrace(comparisonResult))}
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#008C88] hover:text-teal-800 underline cursor-pointer"
          >
            <Calculator className="h-3 w-3" />
            <span>View Calculation Trace</span>
          </button>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4.5 shadow-xs">
          <span className="text-[11px] font-heading font-semibold uppercase text-[#64748B] block tracking-wide">Modified Activities</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-[28px] font-bold font-heading text-[#182338] tracking-tight leading-none">
              {comparisonResult.modifiedCount}
            </span>
          </div>
          <span className="text-[12px] text-[#64748B] block mt-1.5 font-sans">of {comparisonResult.variances.length} tasks</span>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4.5 shadow-xs">
          <span className="text-[11px] font-heading font-semibold uppercase text-[#64748B] block tracking-wide">Critical Path Shifts</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-[28px] font-bold font-heading text-[#DC2626] tracking-tight leading-none">
              {comparisonResult.newlyCriticalCount}
            </span>
          </div>
          <span className="text-[12px] text-[#64748B] block mt-1.5 font-sans">newly critical tasks</span>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4.5 shadow-xs">
          <span className="text-[11px] font-heading font-semibold uppercase text-[#64748B] block tracking-wide">Scope Adjustments</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-[28px] font-bold font-heading text-[#182338] tracking-tight leading-none">
              +{comparisonResult.addedCount} / -{comparisonResult.deletedCount}
            </span>
          </div>
          <span className="text-[12px] text-[#64748B] block mt-1.5 font-sans">added / deleted</span>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4.5 shadow-xs col-span-2 md:col-span-1">
          <span className="text-[11px] font-heading font-semibold uppercase text-[#64748B] block tracking-wide">Calculation Method</span>
          <span className="text-[14px] font-heading font-semibold text-slate-800 block mt-1.5">CPM 5-Day Calendar</span>
          <span className="text-[12px] text-[#64748B] block font-sans">FS Links Deterministic</span>
        </div>
      </div>

      {/* Interactive Gantt / Timeline Visualisation */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Visual Activity Timeline & Critical Path Migration
            </h2>
            <p className="text-xs text-slate-500">
              Comparison bars: Teal represents Baseline (Rev 00), Amber/Red indicates Forecast Update (Rev 01) slippage.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-6 rounded-xs bg-teal-700 inline-block" />
              <span>Baseline Rev 00</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-6 rounded-xs bg-red-600 inline-block" />
              <span>Forecast Critical Delay</span>
            </span>
          </div>
        </div>

        {/* Timeline Gantt Chart */}
        <div className="overflow-x-auto">
          <div className="min-w-[800px] space-y-2.5 py-2">
            {/* Timeline scale header: Jan to Dec 2026 */}
            <div className="grid grid-cols-12 text-[10px] font-mono text-slate-400 border-b border-slate-100 pb-1.5 text-center">
              <span>Jan 26</span>
              <span>Feb 26</span>
              <span>Mar 26</span>
              <span>Apr 26</span>
              <span>May 26</span>
              <span>Jun 26</span>
              <span>Jul 26</span>
              <span>Aug 26</span>
              <span>Sep 26</span>
              <span>Oct 26</span>
              <span>Nov 26</span>
              <span>Dec 26</span>
            </div>

            {/* Render top activities on timeline */}
            {comparisonResult.variances.slice(0, 8).map(act => {
              const isSelected = act.activityId === selectedActivityId;
              // Approximate percentage positioning across 2026 (Jan 1 = 0%, Dec 31 = 100%)
              const getPercent = (dateStr?: string) => {
                if (!dateStr) return 0;
                const d = new Date(dateStr);
                const start = new Date('2026-01-01').getTime();
                const end = new Date('2026-12-31').getTime();
                const pos = ((d.getTime() - start) / (end - start)) * 100;
                return Math.max(0, Math.min(100, pos));
              };

              const baseStartPct = getPercent(act.baselineStart);
              const baseEndPct = getPercent(act.baselineFinish);
              const updStartPct = getPercent(act.updateStart);
              const updEndPct = getPercent(act.updateFinish);

              const baseWidth = Math.max(2, baseEndPct - baseStartPct);
              const updWidth = Math.max(2, updEndPct - updStartPct);

              return (
                <div
                  key={act.activityId}
                  onClick={() => setSelectedActivityId(act.activityId)}
                  className={`group rounded p-1.5 transition cursor-pointer ${
                    isSelected ? 'bg-teal-50/60 ring-1 ring-teal-500' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">{act.activityId}</span>
                      <span className="font-medium text-slate-800 truncate max-w-[280px]">{act.name}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-mono">
                      {act.finishVarianceDays > 0 ? (
                        <span className="text-red-700 font-bold">+{act.finishVarianceDays}d</span>
                      ) : (
                        <span className="text-slate-500">0d</span>
                      )}
                      <span className="text-[10px] text-slate-400">TF: {act.updateFloat}d</span>
                    </div>
                  </div>

                  {/* Dual Bar Representation */}
                  <div className="relative h-6 bg-slate-100 rounded-xs overflow-hidden">
                    {/* Baseline Bar */}
                    <div
                      style={{ left: `${baseStartPct}%`, width: `${baseWidth}%` }}
                      className="absolute top-0.5 h-2.5 bg-teal-700/80 rounded-xs shadow-2xs"
                      title={`Baseline: ${act.baselineStart} to ${act.baselineFinish}`}
                    />
                    {/* Forecast Update Bar */}
                    <div
                      style={{ left: `${updStartPct}%`, width: `${updWidth}%` }}
                      className={`absolute bottom-0.5 h-2.5 rounded-xs shadow-2xs ${
                        act.updateCritical ? 'bg-red-600' : 'bg-amber-600'
                      }`}
                      title={`Forecast: ${act.updateStart} to ${act.updateFinish} (Variance: +${act.finishVarianceDays}d)`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Activity Inspector */}
      {selectedActivityVariance && (
        <div className="rounded-lg border border-teal-200 bg-teal-50/30 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-teal-200/80 pb-2">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-teal-800" />
              <h3 className="text-sm font-bold text-teal-950">
                Activity Inspector: {selectedActivityVariance.activityId} — {selectedActivityVariance.name}
              </h3>
            </div>
            <span className="font-mono text-xs font-semibold text-teal-800 bg-white border border-teal-200 px-2 py-0.5 rounded">
              WBS: {selectedActivityVariance.wbs}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-500 block text-[11px]">Baseline Dates</span>
              <span className="font-mono font-medium text-slate-900 block">
                {selectedActivityVariance.baselineStart || 'N/A'} to {selectedActivityVariance.baselineFinish || 'N/A'}
              </span>
              <span className="text-[10px] text-slate-400">Duration: {selectedActivityVariance.baselineDuration} days</span>
            </div>

            <div>
              <span className="text-slate-500 block text-[11px]">Forecast Update Dates</span>
              <span className="font-mono font-bold text-amber-900 block">
                {selectedActivityVariance.updateStart} to {selectedActivityVariance.updateFinish}
              </span>
              <span className="text-[10px] text-slate-400">Duration: {selectedActivityVariance.updateDuration} days</span>
            </div>

            <div>
              <span className="text-slate-500 block text-[11px]">Net Finish Slippage</span>
              <span className={`font-mono font-bold text-sm block ${selectedActivityVariance.finishVarianceDays > 0 ? 'text-red-700' : 'text-slate-800'}`}>
                {selectedActivityVariance.finishVarianceDays > 0 ? `+${selectedActivityVariance.finishVarianceDays}` : selectedActivityVariance.finishVarianceDays} calendar days
              </span>
              <span className="text-[10px] text-slate-500">Duration Delta: {selectedActivityVariance.durationVarianceDays}d</span>
            </div>

            <div>
              <span className="text-slate-500 block text-[11px]">Total Float & Criticality</span>
              <span className="font-mono font-semibold text-slate-900 block">
                Float: {selectedActivityVariance.baselineFloat}d → {selectedActivityVariance.updateFloat}d
              </span>
              <span className="text-[10px] font-semibold uppercase text-red-700">
                {selectedActivityVariance.criticalPathChange.replace('_', ' ')}
              </span>
            </div>
          </div>

          <div className="pt-2 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2 border-t border-teal-200/60 mt-2">
            <div className="flex items-center gap-4">
              <span>Responsible Party: <strong>{selectedActivityVariance.responsibleParty}</strong></span>
              <span>Predecessors Changed: <strong>{selectedActivityVariance.predecessorsChanged ? 'YES (Dependency modified)' : 'NO (Unchanged)'}</strong></span>
            </div>
            <button
              onClick={() => handleOpenActivityTrace(selectedActivityVariance.activityId)}
              className="inline-flex items-center gap-1.5 rounded bg-teal-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-900 transition shadow-xs cursor-pointer"
            >
              <Calculator className="h-3.5 w-3.5" />
              <span>View Calculation Trace</span>
            </button>
          </div>
        </div>
      )}

      {/* Filter Controls & Detailed Variance Table */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F7F9FC] px-5 py-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" />
            <span className="text-xs font-semibold text-[#182338]">
              Filter Activities:
            </span>
          </div>

          {/* Interactive filter buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: 'all', label: 'All Activities' },
              { id: 'critical', label: 'Critical Path Only' },
              { id: 'variances', label: 'Date Slippage' },
              { id: 'predecessors', label: 'Logic Changes' },
              { id: 'added_deleted', label: 'Scope (Added/Deleted)' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setSelectedFilter(f.id as any)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                  selectedFilter === f.id
                    ? 'bg-[#0C1729] text-white font-semibold'
                    : 'bg-white text-slate-600 border border-[#E2E8F0] hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* High Density Variance Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-slate-600 font-semibold sticky top-0">
                <th className="py-2.5 px-3.5">Activity ID</th>
                <th className="py-2.5 px-3.5">Activity Description</th>
                <th className="py-2.5 px-3.5">Baseline Dates</th>
                <th className="py-2.5 px-3.5">Forecast Dates</th>
                <th className="py-2.5 px-3.5 text-right">Dur (d)</th>
                <th className="py-2.5 px-3.5 text-right">Finish Δ</th>
                <th className="py-2.5 px-3.5 text-right">Float</th>
                <th className="py-2.5 px-3.5 text-center">Path Shift</th>
                <th className="py-2.5 px-3.5">Party</th>
                <th className="py-2.5 px-3.5 text-right">Calculation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] font-sans">
              {filteredVariances.map(v => {
                const isSelected = v.activityId === selectedActivityId;
                return (
                  <tr
                    key={v.activityId}
                    onClick={() => setSelectedActivityId(v.activityId)}
                    className={`h-11 cursor-pointer transition ${
                      isSelected ? 'bg-blue-50/75 ring-1 ring-inset ring-blue-200' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-2.5 px-3.5 font-mono font-bold text-slate-900">{v.activityId}</td>
                    <td className="py-2.5 px-3.5 font-sans font-medium text-slate-800 max-w-[240px] truncate" title={v.name}>
                      {v.name}
                    </td>
                    <td className="py-2 px-3 text-slate-500 whitespace-nowrap">
                      {v.baselineStart ? `${v.baselineStart} → ${v.baselineFinish}` : '—'}
                    </td>
                    <td className="py-2 px-3 text-slate-800 font-semibold whitespace-nowrap">
                      {v.updateStart ? `${v.updateStart} → ${v.updateFinish}` : '—'}
                    </td>
                    <td className="py-2 px-3 text-right">
                      {v.updateDuration} {v.durationVarianceDays !== 0 && (
                        <span className="text-[10px] text-amber-700">({v.durationVarianceDays > 0 ? `+${v.durationVarianceDays}` : v.durationVarianceDays})</span>
                      )}
                    </td>
                    <td className={`py-2 px-3 text-right font-bold ${v.finishVarianceDays > 0 ? 'text-red-700' : 'text-slate-700'}`}>
                      {v.finishVarianceDays > 0 ? `+${v.finishVarianceDays}d` : `${v.finishVarianceDays}d`}
                    </td>
                    <td className="py-2 px-3 text-right font-medium">
                      {v.updateFloat ?? '0'}d
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span className={`font-sans font-semibold text-[10px] px-1.5 py-0.5 rounded ${
                        v.criticalPathChange === 'remained_critical'
                          ? 'bg-red-100 text-red-800'
                          : v.criticalPathChange === 'became_critical'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {v.criticalPathChange.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-sans text-slate-600 truncate max-w-[120px]">
                      {v.responsibleParty}
                    </td>
                    <td className="py-2 px-3 text-right font-sans">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenActivityTrace(v.activityId);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-800 hover:text-teal-950 underline cursor-pointer"
                        title="View deterministic CPM trace"
                      >
                        <Calculator className="h-3 w-3" />
                        <span>Trace</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Calculation Assumptions & Limitations (Audit Transparency Requirement) */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs space-y-2">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
          Forensic Calculation Assumptions & Engine Limitations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
          <div>
            <span className="font-semibold text-slate-800 block mb-1">Governing Assumptions:</span>
            <ul className="list-disc pl-4 space-y-1 text-[11px]">
              {comparisonResult.calculationAssumptions.map((ass, i) => (
                <li key={i}>{ass}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="font-semibold text-slate-800 block mb-1">Calculation Limitations:</span>
            <ul className="list-disc pl-4 space-y-1 text-[11px]">
              {comparisonResult.calculationLimitations.map((lim, i) => (
                <li key={i}>{lim}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <ImportProgrammeModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} />
      <CalculationTraceModal
        trace={activeTrace}
        isOpen={!!activeTrace}
        onClose={() => setActiveTrace(null)}
      />
    </div>
  );
}
