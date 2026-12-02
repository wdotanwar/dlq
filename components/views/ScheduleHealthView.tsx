// DLAYQ — Schedule Health (Automated DCMA 14-Point Assessment & Logic Integrity Audit)
// Enterprise diagnostic workspace with live deterministic remediation and PDF export

'use client';

import React, { useRef, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Download,
  Wand2,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
  Activity,
  ShieldCheck,
  UploadCloud,
  FileSpreadsheet
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { DcmaMetricResult } from '../../lib/engine/scheduleHealth';
import {
  parseCSVSchedule,
  parseJSONSchedule,
  parseXLSXSchedule
} from '../../lib/services/scheduleImporter';
import { ImportProgrammeModal } from '../modals/ImportProgrammeModal';
import { RadialGaugeRing, DcmaRadarChart } from '../charts/ForensicCharts';

export function ScheduleHealthView() {
  const {
    projects,
    activeProject,
    switchProject,
    scheduleHealthReport,
    fixScheduleLogic,
    lastFixesApplied,
    programmes,
    importProgramme,
    currentUser,
    recordReportHistory,
    logAudit
  } = useDLAYQ();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAllTwelve, setShowAllTwelve] = useState(false);
  const [isFixing, setIsFixing] = useState(false);
  const [fixFeedbackBanner, setFixFeedbackBanner] = useState<string[] | null>(null);
  const [uploadFeedback, setUploadFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [expandedMetricId, setExpandedMetricId] = useState<string | null>(null);
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState<number | null>(null);

  const displayedMetrics = showAllTwelve
    ? scheduleHealthReport.metrics
    : scheduleHealthReport.metrics.filter(m => m.isCoreSix);

  const passCount = scheduleHealthReport.metrics.filter(m => m.status === 'PASS').length;
  const warnCount = scheduleHealthReport.metrics.filter(m => m.status === 'WARNING').length;
  const failCount = scheduleHealthReport.metrics.filter(m => m.status === 'FAIL').length;

  const currentProgramme =
    programmes.find(p => p.id === activeProject.currentProgrammeId) ||
    programmes[programmes.length - 1] ||
    programmes[0];

  const handleFixAllLogic = async () => {
    setIsFixing(true);
    try {
      const result = await fixScheduleLogic();
      setFixFeedbackBanner(result.fixesApplied.length > 0 ? result.fixesApplied : lastFixesApplied);
    } finally {
      setIsFixing(false);
    }
  };

  const handleExportAuditPdf = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(23, 34, 56);
    doc.text('DLAYQ — DCMA 14-Point Schedule Health Audit Report', 14, 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(82, 97, 121);
    doc.text(`Project: ${activeProject.title} (${activeProject.reference})`, 14, 26);
    doc.text(`Programme: ${scheduleHealthReport.programmeName}`, 14, 31);
    doc.text(
      `Health Index: ${scheduleHealthReport.overallHealthScore}%  |  Feasibility: ${scheduleHealthReport.feasibilityScore}/100  |  SPI: ${scheduleHealthReport.spi.toFixed(2)}  |  Logic Breaks: ${scheduleHealthReport.logicBreaksCount}`,
      14,
      36
    );
    doc.text(`Evaluated: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`, 14, 41);

    autoTable(doc, {
      startY: 47,
      head: [['Check', 'DCMA Diagnostic Metric', 'Current', 'Threshold', 'Status', 'Affected Tasks', 'Engineering Recommendation']],
      body: scheduleHealthReport.metrics.map((m: DcmaMetricResult) => [
        m.id,
        m.title,
        `${m.currentPercent}%`,
        m.targetLabel,
        m.status,
        m.affectedActivityIds.length > 0 ? m.affectedActivityIds.join(', ') : 'None',
        m.recommendation
      ]),
      styles: { fontSize: 8, cellPadding: 2.5 },
      headStyles: { fillColor: [16, 27, 48], textColor: 255, fontStyle: 'bold' },
      columnStyles: {
        0: { cellWidth: 18 },
        1: { cellWidth: 34 },
        2: { cellWidth: 15 },
        3: { cellWidth: 18 },
        4: { cellWidth: 16 },
        5: { cellWidth: 26 },
        6: { cellWidth: 55 }
      }
    });

    doc.save(`DLAYQ_Schedule_Health_${activeProject.reference.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`);
    recordReportHistory({
      reportType: 'Schedule Health Audit',
      projectId: activeProject.id,
      projectTitle: activeProject.title,
      generatedBy: currentUser.name,
      format: 'PDF'
    });
    logAudit('REPORT_GENERATED', 'report', activeProject.id, 'Exported DCMA 14-Point Schedule Health PDF.');
  };

  const handleExportAuditCsv = () => {
    const header = ['Check ID', 'Metric', 'Description', 'Current (%)', 'Target', 'Status', 'Affected Count', 'Affected Tasks', 'Recommendation'];
    const rows = scheduleHealthReport.metrics.map(m => [
      m.id,
      m.title,
      m.description,
      String(m.currentPercent),
      m.targetLabel,
      m.status,
      String(m.affectedCount),
      m.affectedActivityIds.join(' | ') || 'None',
      m.recommendation
    ]);
    const csv = [header, ...rows]
      .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DLAYQ_Schedule_Health_${activeProject.reference.replace(/[^a-zA-Z0-9_-]/g, '_')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    recordReportHistory({
      reportType: 'Schedule Health Audit',
      projectId: activeProject.id,
      projectTitle: activeProject.title,
      generatedBy: currentUser.name,
      format: 'CSV'
    });
    logAudit('REPORT_GENERATED', 'report', activeProject.id, 'Exported DCMA 14-Point Schedule Health CSV.');
  };

  const handleScheduleFileIngest = (file: File) => {
    setUploadFeedback(null);
    const lower = file.name.toLowerCase();
    const progName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
    const dataDate = new Date().toISOString().slice(0, 10);

    if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
      const reader = new FileReader();
      reader.onload = ev => {
        const buffer = ev.target?.result as ArrayBuffer;
        const res = parseXLSXSchedule(buffer, progName, 'update', dataDate, file.name);
        if (res.programme && res.parseErrors.length === 0) {
          importProgramme(res.programme);
          setUploadFeedback({
            type: 'success',
            msg: `Ingested Excel schedule "${file.name}" (${res.programme.activityCount} activities). DCMA audit recalculated.`
          });
        } else {
          setUploadFeedback({
            type: 'error',
            msg: res.parseErrors[0] || `Could not parse ${file.name}. Use Import Wizard to map columns.`
          });
        }
      };
      reader.readAsArrayBuffer(file);
      return;
    }

    if (lower.endsWith('.csv') || lower.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = ev => {
        const text = String(ev.target?.result || '');
        const res = lower.endsWith('.json')
          ? parseJSONSchedule(text, progName, 'update', dataDate, file.name)
          : parseCSVSchedule(text, progName, 'update', dataDate, file.name);
        if (res.programme && res.parseErrors.length === 0) {
          importProgramme(res.programme);
          setUploadFeedback({
            type: 'success',
            msg: `Ingested schedule "${file.name}" (${res.programme.activityCount} activities). DCMA audit recalculated.`
          });
        } else {
          setUploadFeedback({
            type: 'error',
            msg: res.parseErrors[0] || `Schema validation reported issues in ${file.name}.`
          });
        }
      };
      reader.readAsText(file);
      return;
    }

    // For XER/MPP/XML, route seamlessly to ImportProgrammeModal with guided mapping
    setIsImportModalOpen(true);
  };

  // Build SVG coordinates for Quality Trend chart
  const trendData = scheduleHealthReport.qualityTrend;
  const chartW = 1000;
  const chartH = 220;
  const padL = 44;
  const padR = 24;
  const padT = 16;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const points = trendData.map((pt, i) => {
    const x = padL + (trendData.length > 1 ? (i / (trendData.length - 1)) * innerW : innerW / 2);
    const y = padT + innerH - (Math.max(0, Math.min(100, pt.score)) / 100) * innerH;
    return { x, y, ...pt };
  });

  // Smooth cubic bezier path
  const linePath = points.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = points[idx - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${padT + innerH} L ${points[0].x} ${padT + innerH} Z`
      : '';

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-heading font-bold tracking-tight text-[#172238] leading-tight">
            Schedule Health
          </h1>
          <p className="mt-1 text-[14.5px] font-sans text-[#526179]">
            Automated DCMA 14-Point Assessment &amp; Logic Integrity Audit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Active Project Selector */}
          <select
            value={activeProject.id}
            onChange={e => {
              setFixFeedbackBanner(null);
              switchProject(e.target.value);
            }}
            aria-label="Select project to audit"
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] font-sans font-medium text-[#172238] shadow-soft-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>

          <button
            onClick={handleExportAuditPdf}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-heading font-semibold text-[#172238] shadow-soft-sm hover:bg-slate-50 transition cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#526179]" />
            <span>Export PDF</span>
          </button>

          <button
            onClick={handleExportAuditCsv}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-heading font-semibold text-[#172238] shadow-soft-sm hover:bg-slate-50 transition cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#526179]" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleFixAllLogic}
            disabled={isFixing}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-70 px-4.5 text-[13.5px] font-heading font-semibold text-white shadow-sm transition cursor-pointer"
          >
            {isFixing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4" />
            )}
            <span>{isFixing ? 'Remediating Logic...' : 'Fix All Logic'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Schedule File Dropzone */}
      <div
        onDragOver={e => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={e => {
          e.preventDefault();
          setIsDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleScheduleFileIngest(f);
        }}
        className={`rounded-2xl border-2 border-dashed p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
          isDragging
            ? 'border-[#2563EB] bg-blue-50/70'
            : 'border-slate-300/80 bg-white hover:border-[#2563EB]/60'
        }`}
      >
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-3.5 cursor-pointer"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] border border-blue-100 shrink-0">
            <UploadCloud className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[14px] font-heading font-bold text-[#172238]">
              Drop your schedule file here or click to upload
            </div>
            <div className="text-[12.5px] font-sans text-[#526179]">
              Supports CSV, JSON, Excel (.xlsx), Primavera P6 (.xer) &amp; MS Project (.xml)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json,.xlsx,.xls,.xer,.mpp,.xml"
            className="hidden"
            onChange={e => {
              const f = e.target.files?.[0];
              if (f) handleScheduleFileIngest(f);
              e.target.value = '';
            }}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-[12.5px] font-heading font-semibold text-[#172238] hover:bg-slate-50 transition cursor-pointer"
          >
            <UploadCloud className="h-3.5 w-3.5 text-[#526179]" />
            <span>Choose File</span>
          </button>
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 text-[12.5px] font-heading font-semibold text-[#2563EB] hover:bg-blue-100/70 transition cursor-pointer"
          >
            <span>Import Wizard</span>
          </button>
        </div>
      </div>

      {uploadFeedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-[13px] font-sans flex items-center justify-between gap-3 ${
            uploadFeedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <span>{uploadFeedback.msg}</span>
          <button
            onClick={() => setUploadFeedback(null)}
            className="text-[12px] font-heading font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Remediation Feedback Banner */}
      {fixFeedbackBanner && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-[13.5px] font-sans text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-heading font-semibold text-emerald-950">
                Automated Precedence Logic Remediation Complete ({fixFeedbackBanner.length} adjustments)
              </div>
              <ul className="mt-1 space-y-0.5 text-[13px] text-emerald-800 list-disc list-inside">
                {fixFeedbackBanner.slice(0, 4).map((fix, i) => (
                  <li key={i}>{fix}</li>
                ))}
              </ul>
            </div>
          </div>
          <button
            onClick={() => setFixFeedbackBanner(null)}
            className="self-start sm:self-center text-[12.5px] font-heading font-semibold text-emerald-800 hover:text-emerald-950 px-3 py-1 rounded-lg bg-white/80 border border-emerald-200 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Visual DCMA Diagnostic Cockpit: Health Gauge + Pass/Warn/Fail Bar + Radar Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Health Gauge & Stacked Distribution */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft-sm flex flex-col justify-between space-y-5">
          <div className="flex items-center gap-5">
            <RadialGaugeRing
              value={scheduleHealthReport.overallHealthScore}
              size={118}
              strokeWidth={11}
              sublabel="Health Index"
            />
            <div className="space-y-2 flex-1 min-w-0">
              <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#2563EB]">
                DCMA 14-Point Composite
              </div>
              <h2 className="text-[18px] font-heading font-bold text-[#172238] leading-snug truncate">
                {scheduleHealthReport.programmeName}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-[13px] font-sans tabular-nums">
                <div>
                  <span className="text-[#64748B]">Anomalies: </span>
                  <strong className="text-[#172238]">{scheduleHealthReport.logicBreaksCount}</strong>
                </div>
                <div>
                  <span className="text-[#64748B]">SPI: </span>
                  <strong className="text-[#172238]">{scheduleHealthReport.spi.toFixed(2)}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Stacked Pass / Warn / Fail Distribution Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[12px] font-sans tabular-nums">
              <span className="font-semibold text-[#172238]">Audit Check Distribution</span>
              <span className="text-[#526179]">
                <strong className="text-emerald-700">{passCount} Pass</strong> ·{' '}
                <strong className="text-amber-700">{warnCount} Warn</strong> ·{' '}
                <strong className="text-rose-700">{failCount} Fail</strong>
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden flex">
              {passCount > 0 && (
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${(passCount / Math.max(1, scheduleHealthReport.metrics.length)) * 100}%` }}
                />
              )}
              {warnCount > 0 && (
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${(warnCount / Math.max(1, scheduleHealthReport.metrics.length)) * 100}%` }}
                />
              )}
              {failCount > 0 && (
                <div
                  className="h-full bg-rose-500 transition-all duration-300"
                  style={{ width: `${(failCount / Math.max(1, scheduleHealthReport.metrics.length)) * 100}%` }}
                />
              )}
            </div>
          </div>

          {/* Toggle Core vs All DCMA Checks */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
            <span className="text-[12px] font-sans text-[#64748B]">Scope View</span>
            <div className="inline-flex items-center rounded-xl bg-slate-100 p-1">
              <button
                onClick={() => setShowAllTwelve(false)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-heading font-semibold transition cursor-pointer ${
                  !showAllTwelve
                    ? 'bg-white text-[#172238] shadow-soft-sm'
                    : 'text-[#526179] hover:text-[#172238]'
                }`}
              >
                Core 9 Metrics
              </button>
              <button
                onClick={() => setShowAllTwelve(true)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-heading font-semibold transition cursor-pointer ${
                  showAllTwelve
                    ? 'bg-white text-[#172238] shadow-soft-sm'
                    : 'text-[#526179] hover:text-[#172238]'
                }`}
              >
                All {scheduleHealthReport.metrics.length} Checks
              </button>
            </div>
          </div>
        </div>

        {/* Right: DCMA 6-Axis Integrity Radar Chart */}
        <div className="xl:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-[16px] font-heading font-bold text-[#172238]">
                Logic Integrity Radar Envelope
              </h2>
              <p className="text-[12.5px] font-sans text-[#526179]">
                Actual schedule integrity (%) plotted against DCMA 14-point pass benchmark (hover vertices)
              </p>
            </div>
          </div>

          <DcmaRadarChart
            axes={scheduleHealthReport.metrics.slice(0, 6).map(m => {
              const thresholdNum = parseInt(m.targetLabel.replace(/[^0-9]/g, ''), 10) || 10;
              return {
                id: m.id,
                label: m.title,
                shortLabel: m.title.split('(')[0].trim().slice(0, 14),
                actualPercent: m.currentPercent,
                integrityScore: Math.max(15, 100 - m.currentPercent * 2),
                thresholdScore: Math.max(55, 100 - thresholdNum * 2),
                status: m.status
              };
            })}
          />
        </div>
      </div>

      {/* DCMA Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {displayedMetrics.map(metric => {
          const isPass = metric.status === 'PASS';
          const isWarn = metric.status === 'WARNING';
          const barColor = isPass
            ? 'bg-emerald-500'
            : isWarn
            ? 'bg-amber-500'
            : 'bg-rose-500';
          const badgeStyle = isPass
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : isWarn
            ? 'bg-amber-50 text-amber-700 border-amber-200'
            : 'bg-rose-50 text-rose-700 border-rose-200';
          const StatusIcon = isPass
            ? CheckCircle2
            : isWarn
            ? AlertTriangle
            : XCircle;

          const barWidth = Math.max(4, Math.min(100, metric.currentPercent));
          const thresholdPct = Math.min(96, Math.max(5, parseInt(metric.targetLabel.replace(/[^0-9]/g, ''), 10) || 10));
          const isExpanded = expandedMetricId === metric.id;

          return (
            <div
              key={metric.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-4">
                {/* Title & Status */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[16px] font-heading font-bold text-[#172238] leading-snug">
                      {metric.title}
                    </h2>
                    <p className="mt-0.5 text-[13px] font-sans text-[#526179]">
                      {metric.description}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-heading font-bold tracking-wide shrink-0 ${badgeStyle}`}
                  >
                    <StatusIcon className="h-3 w-3" />
                    <span>{metric.status}</span>
                  </span>
                </div>

                {/* Progress Bar & Threshold Tick */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[13px] font-sans">
                    <span className="text-[#526179] font-medium">Current Value</span>
                    <span className="font-heading font-bold text-[#172238] tabular-nums">
                      {metric.currentPercent}%
                    </span>
                  </div>
                  <div className="relative h-2.5 w-full rounded-full bg-slate-100 overflow-visible">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${barWidth}%` }}
                    />
                    <div
                      className="absolute -top-0.5 -bottom-0.5 w-0.5 bg-[#172238]/70 rounded-full"
                      style={{ left: `${thresholdPct}%` }}
                      title={`Target Threshold: ${metric.targetLabel}`}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[12px] font-sans text-[#64748B] tabular-nums">
                    <span>Target Threshold: {metric.targetLabel}</span>
                    <span>
                      {metric.affectedCount} of {metric.totalEvaluated} evaluated
                    </span>
                  </div>
                </div>
              </div>

              {/* Recessed Recommendation Box */}
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-heading font-bold tracking-wider uppercase text-[#2563EB]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Engineering Recommendation
                  </span>
                  {metric.affectedActivityIds.length > 0 && (
                    <button
                      onClick={() => setExpandedMetricId(isExpanded ? null : metric.id)}
                      className="inline-flex items-center gap-1 text-[11.5px] font-heading font-semibold text-[#172238] hover:text-[#2563EB] cursor-pointer"
                    >
                      <span>{metric.affectedActivityIds.length} tasks</span>
                      {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                    </button>
                  )}
                </div>

                <p className="text-[12.5px] font-sans text-[#526179] leading-relaxed italic">
                  &ldquo;{metric.recommendation}&rdquo;
                </p>

                {isExpanded && metric.affectedActivityIds.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/80 flex flex-wrap gap-1.5">
                    {metric.affectedActivityIds.map(id => {
                      const act = currentProgramme?.activities.find(a => a.activityId === id);
                      return (
                        <span
                          key={id}
                          title={act?.name || id}
                          className="inline-flex items-center rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11.5px] font-sans font-semibold text-[#172238] tabular-nums"
                        >
                          {id}{act ? ` · ${act.name.slice(0, 22)}${act.name.length > 22 ? '…' : ''}` : ''}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quality Trend Over Time SVG Area Chart */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="h-5 w-5 text-emerald-600" />
            <div>
              <h2 className="text-[18px] font-heading font-bold text-[#172238]">
                Quality Trend over Time
              </h2>
              <p className="text-[13px] font-sans text-[#526179]">
                DCMA composite schedule integrity score across reporting windows ({scheduleHealthReport.programmeName})
              </p>
            </div>
          </div>

          <div className="text-[13px] font-sans text-[#526179] tabular-nums">
            Current Score:{' '}
            <strong className="font-heading font-bold text-emerald-700 text-[15px]">
              {scheduleHealthReport.overallHealthScore}%
            </strong>
          </div>
        </div>

        <div className="relative w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full h-[210px] overflow-visible"
            role="img"
            aria-label="Schedule Quality Trend Over Time"
          >
            <defs>
              <linearGradient id="dlayqQualityAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Y-axis Gridlines & Labels */}
            {[0, 25, 50, 75, 100].map(val => {
              const y = padT + innerH - (val / 100) * innerH;
              return (
                <g key={val}>
                  <line
                    x1={padL}
                    x2={chartW - padR}
                    y1={y}
                    y2={y}
                    stroke="#F1F5F9"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#64748B"
                    className="tabular-nums font-sans"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* 80% Healthy Target Threshold Line */}
            {(() => {
              const targetY = padT + innerH - (80 / 100) * innerH;
              return (
                <g>
                  <line
                    x1={padL}
                    x2={chartW - padR}
                    y1={targetY}
                    y2={targetY}
                    stroke="#2563EB"
                    strokeWidth="1.2"
                    strokeDasharray="5 4"
                    opacity="0.65"
                  />
                  <text
                    x={chartW - padR - 4}
                    y={targetY - 5}
                    textAnchor="end"
                    fontSize="10"
                    fontWeight="600"
                    fill="#2563EB"
                    className="font-sans"
                  >
                    80% DCMA Target Benchmark
                  </text>
                </g>
              );
            })()}

            {/* Area Fill & Curve */}
            {areaPath && <path d={areaPath} fill="url(#dlayqQualityAreaGrad)" />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="#059669"
                strokeWidth="2.75"
                strokeLinecap="round"
              />
            )}

            {/* Data Points & X-Axis Labels */}
            {points.map((pt, i) => {
              const isHovered = hoveredTrendIdx === i;
              return (
                <g
                  key={pt.month}
                  onMouseEnter={() => setHoveredTrendIdx(i)}
                  onMouseLeave={() => setHoveredTrendIdx(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 6 : 4}
                    fill={isHovered ? '#059669' : '#FFFFFF'}
                    stroke="#059669"
                    strokeWidth="2.5"
                  />
                  <text
                    x={pt.x}
                    y={chartH - 8}
                    textAnchor="middle"
                    fontSize="11.5"
                    fill={isHovered ? '#172238' : '#64748B'}
                    fontWeight={isHovered ? '600' : '400'}
                    className="font-sans"
                  >
                    {pt.month}
                  </text>
                  {isHovered && (
                    <g>
                      <rect
                        x={pt.x - 28}
                        y={pt.y - 34}
                        width={56}
                        height={24}
                        rx={6}
                        fill="#101B30"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 18}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="600"
                        fill="#FFFFFF"
                        className="tabular-nums font-heading"
                      >
                        {pt.score}%
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <ImportProgrammeModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} />
    </div>
  );
}

export default ScheduleHealthView;
