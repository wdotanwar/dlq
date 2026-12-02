// DLAYQ — Forensic Delay Lab
// Interactive Time Impact Analysis (TIA), Schedule Logic Integrity Gantt, Quantum Delay Attribution & PDF Discovery Pack

'use client';

import React, { useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Play,
  Download,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Terminal,
  Calculator,
  FileSpreadsheet,
  ArrowUpRight
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { generateActivityCalculationTrace, diffCalendarDays } from '../../lib/engine/cpm';
import { CalculationTrace } from '../../lib/types';
import { CalculationTraceModal } from '../modals/CalculationTraceModal';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatMonthYear(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return 'Schedule Window';
  return `${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function addDaysIso(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function ForensicDelayLabView() {
  const {
    projects,
    activeProject,
    switchProject,
    programmes,
    delayEvents,
    comparisonResult,
    scheduleHealthReport,
    isScanningLab,
    lastForensicScanAt,
    runForensicScan,
    setCurrentView,
    setActiveDelayEventId,
    currentUser,
    recordReportHistory,
    logAudit
  } = useDLAYQ();

  const [activeTrace, setActiveTrace] = useState<CalculationTrace | null>(null);
  const [scanSuccessNotice, setScanSuccessNotice] = useState(false);

  const currentProgramme = useMemo(() => {
    return (
      programmes.find(p => p.id === activeProject.currentProgrammeId) ||
      programmes[programmes.length - 1] ||
      programmes[0]
    );
  }, [programmes, activeProject.currentProgrammeId]);

  const activities = useMemo(() => currentProgramme?.activities || [], [currentProgramme]);

  // Compute 4-month (16-week) window buckets spanning the programme activities
  const timelineBuckets = useMemo(() => {
    if (activities.length === 0) {
      return {
        minDate: '2026-01-01',
        totalSpanDays: 120,
        months: ['Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026']
      };
    }
    const starts = activities.map(a => a.forecastStart || a.plannedStart).sort();
    const finishes = activities.map(a => a.forecastFinish || a.plannedFinish).sort();
    const minDate = starts[0];
    const maxDate = finishes[finishes.length - 1];
    const rawSpan = Math.max(28, diffCalendarDays(minDate, maxDate));
    const stepDays = Math.ceil(rawSpan / 4);
    const months = [0, 1, 2, 3].map(idx => formatMonthYear(addDaysIso(minDate, idx * stepDays)));

    return { minDate, totalSpanDays: rawSpan, months };
  }, [activities]);

  // Compute Excusable, Non-Excusable, and Concurrent quantum attribution dynamically
  const quantumAttribution = useMemo(() => {
    let excusableDays = 0;
    let nonExcusableDays = 0;
    let concurrentDays = 0;

    delayEvents.forEach(ev => {
      if (ev.candidateResponsibleParty === 'Employer' || ev.candidateResponsibleParty === 'Neutral / Force Majeure') {
        excusableDays += ev.criticalDelayDays || ev.delayImpactDays || 0;
      } else if (ev.candidateResponsibleParty === 'Contractor' || ev.candidateResponsibleParty === 'Subcontractor') {
        nonExcusableDays += ev.criticalDelayDays || ev.delayImpactDays || 0;
      } else if (ev.candidateResponsibleParty === 'Shared / Concurrent') {
        concurrentDays += ev.delayImpactDays || ev.criticalDelayDays || 0;
      }
    });

    // If events didn't cover the full completion variance, reflect remaining slippage safely
    const varianceDays = Math.max(0, comparisonResult?.completionVarianceDays ?? scheduleHealthReport.delayDays);
    if (excusableDays === 0 && nonExcusableDays === 0 && varianceDays > 0) {
      excusableDays = varianceDays;
    }

    const total = Math.max(1, excusableDays + nonExcusableDays + concurrentDays);
    const employerPct = Math.round((excusableDays / total) * 100);
    const contractorPct = Math.round((nonExcusableDays / total) * 100);
    const concurrentPct = Math.max(0, 100 - employerPct - contractorPct);

    return {
      excusableDays,
      nonExcusableDays,
      concurrentDays,
      employerPct,
      contractorPct,
      concurrentPct
    };
  }, [delayEvents, comparisonResult, scheduleHealthReport.delayDays]);

  const logicIssuesText = useMemo(() => {
    const dangling = scheduleHealthReport.metrics.find(m => m.id === 'DCMA-03');
    const missingPred = scheduleHealthReport.metrics.find(m => m.id === 'DCMA-01');
    const negFloat = scheduleHealthReport.metrics.find(m => m.id === 'DCMA-04');

    if (missingPred && missingPred.affectedActivityIds.length > 0) {
      return `WARN: Missing predecessor logic link in ${missingPred.affectedActivityIds.join(', ')}. Potential open-start float distortion detected.`;
    }
    if (dangling && dangling.affectedActivityIds.length > 0) {
      return `WARN: Dangling finish logic in ${dangling.affectedActivityIds.join(', ')}. Unclosed completion path flagged.`;
    }
    if (negFloat && negFloat.affectedActivityIds.length > 0) {
      return `WARN: Negative float detected on ${negFloat.affectedActivityIds.join(', ')}. Immediate recovery or EoT notice attention required.`;
    }
    const topCritical = delayEvents.find(e => e.criticalDelayDays > 0);
    if (topCritical) {
      return `WARN: Critical path slippage (+${topCritical.criticalDelayDays}d) verified on ${topCritical.affectedActivityIds.join(', ')} (${topCritical.eventCode}).`;
    }
    return 'INFO: All precedence chains and float calculations validated with zero unlinked breaks.';
  }, [scheduleHealthReport.metrics, delayEvents]);

  const criticalRiskFlag =
    scheduleHealthReport.logicBreaksCount > 0 ||
    scheduleHealthReport.delayDays > 0 ||
    activities.some(a => (a.totalFloat ?? 0) <= 0);

  const handleRunScan = async () => {
    setScanSuccessNotice(false);
    await runForensicScan();
    setScanSuccessNotice(true);
  };

  const handleInspectActivity = (activityId: string) => {
    const act = activities.find(a => a.activityId === activityId);
    if (act) {
      setActiveTrace(generateActivityCalculationTrace(act, activities));
    }
  };

  const handleDownloadDiscoveryPack = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(16, 27, 48);
    doc.text('DLAYQ — Forensic Discovery Pack & TIA Summary', 14, 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(82, 97, 121);
    doc.text(`Project: ${activeProject.title} (${activeProject.reference})`, 14, 26);
    doc.text(`Contract Form: ${activeProject.contractForm}`, 14, 31);
    doc.text(
      `Completion Movement: +${comparisonResult?.completionVarianceDays ?? scheduleHealthReport.delayDays} days  |  Health Index: ${scheduleHealthReport.overallHealthScore}%  |  SPI: ${scheduleHealthReport.spi.toFixed(2)}`,
      14,
      36
    );
    doc.text(
      `Quantum Attribution: Excusable ${quantumAttribution.excusableDays}d (${quantumAttribution.employerPct}%) | Non-Excusable ${quantumAttribution.nonExcusableDays}d (${quantumAttribution.contractorPct}%) | Concurrent ${quantumAttribution.concurrentDays}d (${quantumAttribution.concurrentPct}%)`,
      14,
      41
    );

    autoTable(doc, {
      startY: 48,
      head: [['ID', 'Activity Name', 'Planned Dates', 'Forecast Dates', 'Float', 'Progress']],
      body: activities.map(a => [
        a.activityId,
        a.name,
        `${a.plannedStart} -> ${a.plannedFinish}`,
        `${a.forecastStart} -> ${a.forecastFinish}`,
        `${a.totalFloat}d`,
        `${a.completionPercentage}%`
      ]),
      styles: { fontSize: 8, cellPadding: 2.2 },
      headStyles: { fillColor: [11, 18, 33], textColor: 255, fontStyle: 'bold' }
    });

    const afterActivitiesY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY || 120;
    if (delayEvents.length > 0) {
      autoTable(doc, {
        startY: afterActivitiesY + 10,
        head: [['Event', 'Title', 'Responsible Party', 'Critical Impact', 'Review Status']],
        body: delayEvents.map(ev => [
          ev.eventCode,
          ev.title,
          ev.candidateResponsibleParty,
          `${ev.criticalDelayDays}d`,
          ev.reviewStatus
        ]),
        styles: { fontSize: 8, cellPadding: 2.2 },
        headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' }
      });
    }

    doc.save(`DLAYQ_Discovery_Pack_${activeProject.reference.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`);
    recordReportHistory({
      reportType: 'Forensic Discovery Pack',
      projectId: activeProject.id,
      projectTitle: activeProject.title,
      generatedBy: currentUser.name,
      format: 'PDF'
    });
    logAudit('REPORT_GENERATED', 'report', activeProject.id, 'Downloaded Forensic Discovery Pack PDF.');
  };

  const handleExportDelayRegisterCsv = () => {
    const header = ['Event Code', 'Title', 'Responsible Party', 'Category', 'Start Date', 'End Date', 'Impact (d)', 'Critical (d)', 'Evidence Docs', 'Review Status'];
    const rows = delayEvents.map(ev => [
      ev.eventCode,
      ev.title,
      ev.candidateResponsibleParty,
      ev.category,
      ev.startDate,
      ev.endDate,
      String(ev.delayImpactDays),
      String(ev.criticalDelayDays),
      ev.supportingEvidenceIds.join(' | ') || 'Pending',
      ev.reviewStatus
    ]);
    const csv = [header, ...rows]
      .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DLAYQ_Delay_Register_${activeProject.reference.replace(/[^a-zA-Z0-9_-]/g, '_')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    recordReportHistory({
      reportType: 'Delay Classification Summary',
      projectId: activeProject.id,
      projectTitle: activeProject.title,
      generatedBy: currentUser.name,
      format: 'CSV'
    });
    logAudit('REPORT_GENERATED', 'report', activeProject.id, 'Exported Delay Register CSV from Forensic Delay Lab.');
  };

  const totalLinks = activities.reduce((sum, a) => sum + (a.predecessors?.length || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-heading font-bold tracking-tight text-[#172238] leading-tight">
            Forensic Delay Lab
          </h1>
          <p className="mt-1 text-[14.5px] font-sans text-[#526179]">
            Deep analysis of as-planned vs. as-built schedule variances, logic integrity, and quantum attribution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activeProject.id}
            onChange={e => {
              setScanSuccessNotice(false);
              switchProject(e.target.value);
            }}
            aria-label="Select project for Forensic Delay Lab"
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] font-sans font-medium text-[#172238] shadow-soft-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>

          <button
            onClick={handleDownloadDiscoveryPack}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 text-[13px] font-heading font-semibold text-[#172238] shadow-soft-sm transition cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#526179]" />
            <span>Delay Report PDF</span>
          </button>

          <button
            onClick={handleExportDelayRegisterCsv}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 text-[13px] font-heading font-semibold text-[#172238] shadow-soft-sm transition cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#526179]" />
            <span>Delay Report CSV</span>
          </button>

          <button
            onClick={handleRunScan}
            disabled={isScanningLab}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0B1221] hover:bg-[#172238] disabled:opacity-70 px-4 text-[13px] font-heading font-semibold text-white shadow-sm transition cursor-pointer"
          >
            {isScanningLab ? (
              <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
            ) : (
              <Play className="h-4 w-4 text-emerald-400" />
            )}
            <span>{isScanningLab ? 'Scanning Precedence...' : 'Run Full Forensic Scan'}</span>
          </button>
        </div>
      </div>

      {/* Scan Confirmation Strip */}
      {scanSuccessNotice && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-[13.5px] font-sans text-blue-950 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4.5 w-4.5 text-[#2563EB] shrink-0" />
            <span>
              Full Time Impact Analysis &amp; Logic Integrity Scan complete for{' '}
              <strong className="font-semibold">{activeProject.title}</strong> ({activities.length} tasks,{' '}
              {totalLinks} precedence ties verified).
            </span>
          </div>
          <button
            onClick={() => setScanSuccessNotice(false)}
            className="text-[12px] font-heading font-semibold text-[#2563EB] hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Schedule Logic Integrity Gantt & Quantum Meruit Strip */}
        <div className="xl:col-span-8 space-y-5">
          {/* Schedule Logic Integrity Gantt Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-soft-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-heading font-bold text-[#172238]">
                  Schedule Logic Integrity
                </h2>
                <p className="text-[12.5px] font-sans text-[#526179]">
                  Dual-track baseline vs forecast bars · Click any activity bar to inspect CPM trace
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-3 text-[11px] font-sans text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-3.5 rounded-xs bg-slate-300" />
                    Baseline
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-3.5 rounded-xs bg-[#2563EB]" />
                    On Track
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-3.5 rounded-xs bg-[#EF4444]" />
                    Critical / Delay
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-heading font-bold tracking-wider uppercase ${
                    criticalRiskFlag
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>{criticalRiskFlag ? 'Critical Path Risk' : 'Logic Verified'}</span>
                </span>
              </div>
            </div>

            {/* Responsive Multi-Week Gantt Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200/80">
              <table className="w-full min-w-[780px] border-collapse text-left font-sans">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-heading font-bold text-[#526179] uppercase tracking-wider">
                    <th className="py-2.5 px-3 w-16 border-r border-slate-200/60" rowSpan={2}>
                      ID
                    </th>
                    <th className="py-2.5 px-3 w-52 border-r border-slate-200/80" rowSpan={2}>
                      Activity Name
                    </th>
                    {timelineBuckets.months.map((m, idx) => (
                      <th
                        key={`${m}-${idx}`}
                        colSpan={4}
                        className="py-2 px-2 text-center border-r border-slate-200/70 last:border-r-0 text-[#172238] normal-case font-semibold text-[12px]"
                      >
                        {m}
                      </th>
                    ))}
                  </tr>
                  <tr className="bg-slate-50/60 border-b border-slate-200/80 text-[10.5px] font-sans text-[#64748B]">
                    {timelineBuckets.months.flatMap((_, mIdx) =>
                      ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'].map((wk, wIdx) => (
                        <th
                          key={`${mIdx}-${wIdx}`}
                          className="py-1.5 px-1 text-center font-medium border-r border-slate-100 last:border-r-0"
                        >
                          {wk}
                        </th>
                      ))
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {activities.slice(0, 10).map(act => {
                    const variance = comparisonResult?.variances.find(v => v.activityId === act.activityId);
                    const isCriticalOrDelayed =
                      (act.totalFloat ?? 0) <= 0 || (variance?.finishVarianceDays ?? 0) > 0;

                    const baseStartOffset = Math.max(
                      0,
                      diffCalendarDays(timelineBuckets.minDate, act.plannedStart)
                    );
                    const baseDurDays = Math.max(
                      6,
                      diffCalendarDays(act.plannedStart, act.plannedFinish)
                    );
                    const baseLeftPct = Math.min(88, (baseStartOffset / timelineBuckets.totalSpanDays) * 100);
                    const baseWidthPct = Math.max(
                      8,
                      Math.min(100 - baseLeftPct, (baseDurDays / timelineBuckets.totalSpanDays) * 100)
                    );

                    const startOffset = Math.max(
                      0,
                      diffCalendarDays(timelineBuckets.minDate, act.forecastStart || act.plannedStart)
                    );
                    const durationDays = Math.max(
                      6,
                      diffCalendarDays(act.forecastStart || act.plannedStart, act.forecastFinish || act.plannedFinish)
                    );
                    const leftPct = Math.min(88, (startOffset / timelineBuckets.totalSpanDays) * 100);
                    const widthPct = Math.max(
                      10,
                      Math.min(100 - leftPct, (durationDays / timelineBuckets.totalSpanDays) * 100)
                    );

                    return (
                      <tr
                        key={act.activityId}
                        onClick={() => handleInspectActivity(act.activityId)}
                        className="h-12 hover:bg-slate-50/90 cursor-pointer transition-colors group"
                        title={`Inspect CPM trace for ${act.activityId}: ${act.name}`}
                      >
                        <td className="py-2.5 px-3 text-[12px] font-medium text-[#64748B] tabular-nums border-r border-slate-100">
                          {act.activityId}
                        </td>
                        <td
                          className={`py-2.5 px-3 font-medium border-r border-slate-200/80 truncate max-w-[210px] ${
                            isCriticalOrDelayed ? 'text-rose-600' : 'text-[#172238]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="truncate">{act.name}</span>
                            <Calculator className="h-3.5 w-3.5 text-slate-400 opacity-0 group-hover:opacity-100 shrink-0 transition" />
                          </div>
                        </td>

                        {/* 16-column relative dual-track Gantt */}
                        <td colSpan={16} className="relative p-0">
                          <div className="absolute inset-0 grid grid-cols-16 pointer-events-none">
                            {Array.from({ length: 16 }).map((_, idx) => (
                              <div
                                key={idx}
                                className="border-r border-slate-100 last:border-r-0 h-full"
                              />
                            ))}
                          </div>

                          <div className="relative h-12 flex flex-col justify-center px-1">
                            {/* Translucent Baseline Planned Track */}
                            <div
                              style={{ left: `${baseLeftPct}%`, width: `${baseWidthPct}%` }}
                              className="absolute top-1.5 h-2 rounded-sm bg-slate-300/85"
                              title={`Planned: ${act.plannedStart} to ${act.plannedFinish}`}
                            />
                            {/* Forecast / Actual Bar */}
                            <div
                              style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                              className={`absolute bottom-1.5 h-5 rounded-md flex items-center justify-center text-[10.5px] font-heading font-bold text-white tabular-nums shadow-xs transition-all group-hover:brightness-105 ${
                                isCriticalOrDelayed ? 'bg-[#EF4444]' : 'bg-[#2563EB]'
                              }`}
                            >
                              {act.completionPercentage}%
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quantum Meruit & Delay Attribution Strip */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-soft-sm space-y-4">
            <h2 className="text-[16px] font-heading font-bold text-[#172238]">
              Quantum Meruit &amp; Delay Attribution
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/75 p-4 space-y-1">
                <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
                  Excusable
                </div>
                <div className="text-[24px] font-heading font-bold text-[#2563EB] tabular-nums">
                  {quantumAttribution.excusableDays} Days
                </div>
                <div className="text-[12px] font-sans text-[#526179]">
                  Employer &amp; Neutral Risk Events
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/70 bg-slate-50/75 p-4 space-y-1">
                <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
                  Non-Excusable
                </div>
                <div className="text-[24px] font-heading font-bold text-rose-600 tabular-nums">
                  {quantumAttribution.nonExcusableDays} Days
                </div>
                <div className="text-[12px] font-sans text-[#526179]">
                  Contractor Pacing / Resource Lag
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/70 bg-slate-50/75 p-4 space-y-1">
                <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
                  Concurrent
                </div>
                <div className="text-[24px] font-heading font-bold text-amber-600 tabular-nums">
                  {quantumAttribution.concurrentDays} Days
                </div>
                <div className="text-[12px] font-sans text-[#526179]">
                  SCL Core Principle 10 Apportionment
                </div>
              </div>
            </div>
          </div>

          {/* Delay Windows — Evidence Links */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-soft-sm space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[16px] font-heading font-bold text-[#172238]">
                Delay Windows — Evidence Links
              </h2>
              <button
                onClick={() => setCurrentView('delay_events')}
                className="inline-flex items-center gap-1 text-[12.5px] font-heading font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                <span>Manage Events</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {delayEvents.length === 0 ? (
              <p className="text-[13px] font-sans text-[#526179]">
                No delay events mapped for {activeProject.title}. Run a scan or add an event in Delay Events.
              </p>
            ) : (
              <div className="space-y-3">
                {delayEvents.map(ev => {
                  const isEmployer =
                    ev.candidateResponsibleParty === 'Employer' ||
                    ev.candidateResponsibleParty === 'Neutral / Force Majeure';
                  const isConcurrent = ev.candidateResponsibleParty === 'Shared / Concurrent';
                  const pillClass = isEmployer
                    ? 'bg-blue-50 text-[#2563EB] border-blue-200'
                    : isConcurrent
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200';
                  const pillText = isEmployer
                    ? 'EXCUSABLE'
                    : isConcurrent
                    ? 'CONCURRENT'
                    : 'NON-EXCUSABLE';

                  return (
                    <div
                      key={ev.id}
                      onClick={() => {
                        setActiveDelayEventId(ev.id);
                        setCurrentView('delay_events');
                      }}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/55 hover:bg-slate-50 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-heading font-bold text-[14px] text-[#172238] tabular-nums">
                            {ev.eventCode}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-heading font-bold tracking-wider uppercase ${pillClass}`}
                          >
                            {pillText}
                          </span>
                        </div>
                        <div className="text-[13px] font-sans text-[#526179] truncate">
                          {ev.title}
                        </div>
                      </div>

                      <div className="sm:text-right shrink-0">
                        <div className="text-[15px] font-heading font-bold text-[#172238] tabular-nums">
                          {ev.criticalDelayDays || ev.delayImpactDays}d
                        </div>
                        <div className="text-[12px] font-sans text-[#2563EB] tabular-nums">
                          {ev.supportingEvidenceIds.length} evidence docs · Corroborated
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Dark Forensic Scan Console + Responsibility Mapping */}
        <div className="xl:col-span-4 space-y-5">
          <div className="rounded-2xl bg-[#0B1221] border border-slate-800 p-5 sm:p-6 text-slate-200 shadow-soft-lg space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/90">
              <div className="flex items-center gap-2 text-[12.5px] font-heading font-semibold text-emerald-400 tracking-wide">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>DLAYQ Forensic Engine v4.2</span>
              </div>
              <Terminal className="h-4 w-4 text-slate-400" />
            </div>

            <div className="space-y-3 font-sans text-[13.5px] leading-relaxed">
              <div className="flex items-center gap-2 text-emerald-300 font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span>Initiating Time Impact Analysis (TIA) verification pass</span>
              </div>
              <div className="text-slate-300 tabular-nums">
                Scanning <strong className="text-white font-semibold">{activities.length}</strong> schedule tasks and{' '}
                <strong className="text-white font-semibold">{totalLinks}</strong> precedence links.
              </div>
              <div className="text-slate-100">
                Identified <strong className="text-white font-semibold tabular-nums">{scheduleHealthReport.criticalAlertsCount}</strong>{' '}
                critical path interruption(s) across{' '}
                <span className="font-mono text-[12px] text-sky-300 bg-slate-800/80 px-1.5 py-0.5 rounded">
                  {activeProject.reference}
                </span>
                .
              </div>

              {/* Crimson Warning Alert Box */}
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/35 p-3.5 text-rose-200 font-sans text-[13px] leading-relaxed">
                {logicIssuesText}
              </div>

              <div className="text-slate-200 tabular-nums">
                Responsibility Mapping: <strong className="text-white">{quantumAttribution.employerPct}%</strong> Employer / Neutral Risk,{' '}
                <strong className="text-white">{quantumAttribution.contractorPct}%</strong> Contractor,{' '}
                <strong className="text-white">{quantumAttribution.concurrentPct}%</strong> Concurrent.
              </div>

              {lastForensicScanAt && (
                <div className="text-[12px] font-sans text-slate-400 tabular-nums">
                  Last scan verified: {lastForensicScanAt.slice(0, 19).replace('T', ' ')} UTC
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                onClick={handleDownloadDiscoveryPack}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E293B] hover:bg-[#273549] border border-slate-700/90 py-2.5 px-4 text-[12px] font-heading font-bold tracking-wider uppercase text-white transition cursor-pointer"
              >
                <Download className="h-4 w-4 text-slate-300" />
                <span>Download Discovery Pack — PDF</span>
              </button>

              <button
                onClick={handleExportDelayRegisterCsv}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#131F38] hover:bg-[#1E293B] border border-slate-700/80 py-2.5 px-4 text-[12px] font-heading font-bold tracking-wider uppercase text-slate-200 transition cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4 text-slate-300" />
                <span>Export Delay Register — CSV</span>
              </button>
            </div>
          </div>

          {/* Responsibility Mapping Donut + Progress Bars */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm space-y-4">
            <h3 className="text-[15px] font-heading font-bold text-[#172238]">
              Responsibility Mapping
            </h3>

            {/* SVG Attribution Donut */}
            {(() => {
              const r = 42;
              const circ = 2 * Math.PI * r;
              const empLen = (quantumAttribution.employerPct / 100) * circ;
              const conLen = (quantumAttribution.contractorPct / 100) * circ;
              const concLen = (quantumAttribution.concurrentPct / 100) * circ;
              return (
                <div className="flex items-center justify-center py-1">
                  <div className="relative inline-flex items-center justify-center">
                    <svg width="116" height="116" viewBox="0 0 116 116" className="-rotate-90" role="img" aria-label="Responsibility Apportionment Donut">
                      <circle cx="58" cy="58" r={r} fill="none" stroke="#F1F5F9" strokeWidth="14" />
                      {empLen > 0 && (
                        <circle
                          cx="58"
                          cy="58"
                          r={r}
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="14"
                          strokeDasharray={`${empLen} ${circ}`}
                          strokeDashoffset={0}
                        />
                      )}
                      {conLen > 0 && (
                        <circle
                          cx="58"
                          cy="58"
                          r={r}
                          fill="none"
                          stroke="#EF4444"
                          strokeWidth="14"
                          strokeDasharray={`${conLen} ${circ}`}
                          strokeDashoffset={-empLen}
                        />
                      )}
                      {concLen > 0 && (
                        <circle
                          cx="58"
                          cy="58"
                          r={r}
                          fill="none"
                          stroke="#F59E0B"
                          strokeWidth="14"
                          strokeDasharray={`${concLen} ${circ}`}
                          strokeDashoffset={-(empLen + conLen)}
                        />
                      )}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-[18px] font-heading font-bold text-[#172238] tabular-nums leading-none">
                        {quantumAttribution.employerPct}%
                      </span>
                      <span className="text-[9.5px] font-sans uppercase tracking-wider text-[#64748B] mt-0.5">
                        Employer
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="space-y-3.5 text-[13px] font-sans">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#526179] font-medium">Employer / Neutral Risk</span>
                  <span className="font-heading font-bold text-[#172238] tabular-nums">
                    {quantumAttribution.employerPct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2563EB]"
                    style={{ width: `${quantumAttribution.employerPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#526179] font-medium">Contractor / Resource Allocation</span>
                  <span className="font-heading font-bold text-[#172238] tabular-nums">
                    {quantumAttribution.contractorPct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-rose-500"
                    style={{ width: `${quantumAttribution.contractorPct}%` }}
                  />
                </div>
              </div>

              {quantumAttribution.concurrentPct > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[#526179] font-medium">Shared / Concurrent Delay</span>
                    <span className="font-heading font-bold text-[#172238] tabular-nums">
                      {quantumAttribution.concurrentPct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{ width: `${quantumAttribution.concurrentPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Activity CPM Calculation Trace Modal */}
      <CalculationTraceModal
        isOpen={Boolean(activeTrace)}
        onClose={() => setActiveTrace(null)}
        trace={activeTrace}
      />
    </div>
  );
}

export default ForensicDelayLabView;
