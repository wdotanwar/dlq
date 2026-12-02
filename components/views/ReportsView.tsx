// DLAYQ — Forensic Programme and Delay Evidence Report & Export Generator
// Produces the complete 11-section formal report compliant with UK SCL Protocol and CPR Part 35, with true downloadable PDF export

'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  FileText,
  Printer,
  Download,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Building2,
  Clock,
  Layers,
  FileSpreadsheet,
  FileCode,
  FileCheck,
  Eye,
  RefreshCw,
  Box,
  Activity,
  Briefcase
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import {
  generateForensicDiscoveryPDF,
  generateScheduleHealthPDF,
  generateDelayClassificationPDF,
  generateEvidenceRegisterPDF,
  generateClaimNarrativePDF,
  generatePilotEvaluationPDF,
  generateSubscriptionsReportPDF,
  generateRbacPolicyPDF
} from '../../lib/reports/pdfGenerator';

export function ReportsView() {
  const {
    projects,
    activeProject,
    switchProject,
    comparisonResult,
    scheduleHealthReport,
    delayEvents,
    evidenceDocuments,
    forensicRules,
    ruleEvaluationResults,
    auditLogs,
    currentUser,
    commercialPilots,
    annualSubscriptions,
    contractChecklist,
    rolePermissions,
    teamMembers,
    reviewerObservations,
    reportHistory,
    recordReportHistory,
    setCurrentView,
    logAudit
  } = useDLAYQ();

  const [activeReportType, setActiveReportType] = useState<'REPORT_A' | 'REPORT_B' | 'REPORT_C' | 'REPORT_D'>('REPORT_A');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [centerNotice, setCenterNotice] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<'ALL' | 'PDF' | 'DATA'>('ALL');
  const reportDate = new Date().toISOString().slice(0, 10);
  const isExpertApproved = activeProject.reviewStatus === 'expert_approved';

  const handlePrint = () => {
    logAudit(
      'REPORT_GENERATED',
      'report',
      `REP-${activeProject.reference}`,
      `Forensic Programme & Delay Evidence Report generated in browser print view. Review status: ${activeProject.reviewStatus.toUpperCase()}`
    );
    window.print();
  };

  const handleDownloadPDF = (reportKind?: string) => {
    setIsGeneratingPdf(true);
    try {
      let filename = '';
      if (reportKind === 'Schedule Health Audit' || (!reportKind && activeReportType === 'REPORT_C')) {
        filename = generateScheduleHealthPDF(activeProject, scheduleHealthReport);
      } else if (reportKind === 'Delay Classification Summary') {
        filename = generateDelayClassificationPDF(activeProject, delayEvents);
      } else if (reportKind === 'Evidence Register') {
        filename = generateEvidenceRegisterPDF(activeProject, evidenceDocuments);
      } else if (reportKind === 'Claim Narrative Draft' || (!reportKind && activeReportType === 'REPORT_B')) {
        filename = generateClaimNarrativePDF(activeProject, delayEvents, scheduleHealthReport, contractChecklist);
      } else if (reportKind?.includes('Report D') || (!reportKind && activeReportType === 'REPORT_D')) {
        const pilot = commercialPilots[0];
        filename = pilot
          ? generatePilotEvaluationPDF(pilot, annualSubscriptions)
          : generateSubscriptionsReportPDF(annualSubscriptions);
      } else if (reportKind === 'Annual Subscriptions & ARR Report') {
        filename = generateSubscriptionsReportPDF(annualSubscriptions);
      } else if (reportKind === 'RBAC Roles & Permissions Policy') {
        filename = generateRbacPolicyPDF(teamMembers, rolePermissions);
      } else {
        filename = generateForensicDiscoveryPDF({
          project: activeProject,
          comparison: comparisonResult,
          delayEvents,
          evidenceDocuments,
          ruleEvaluationResults,
          reportTitle: reportKind || 'Forensic Programme and Delay Evidence Report'
        });
      }

      logAudit(
        'REPORT_GENERATED',
        'report',
        `PDF-${activeProject.reference}`,
        `Generated and downloaded PDF report: ${filename}`
      );
      setCenterNotice(`Generated and downloaded PDF report: ${filename}`);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDownloadCSVDelayRegister = () => {
    const headers = [
      'Event Code',
      'Title',
      'Category',
      'Responsible Party',
      'Start Date',
      'End Date',
      'Gross Delay (days)',
      'Critical Delay (days)',
      'Affected Activities',
      'Review Status',
      'Causation Established',
      'Supporting Evidence References'
    ];

    const rows = delayEvents.map(e => [
      `"${e.eventCode}"`,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.category}"`,
      `"${e.candidateResponsibleParty}"`,
      e.startDate,
      e.endDate,
      e.delayImpactDays,
      e.criticalDelayDays,
      `"${e.affectedActivityIds.join(';')}"`,
      `"${e.reviewStatus}"`,
      e.causationEstablished ? 'YES' : 'NO',
      `"${e.supportingEvidenceIds.join(';')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    downloadFile(csvContent, `DLAYQ_Delay_Register_${activeProject.reference}.csv`, 'text/csv');
    logAudit('REPORT_GENERATED', 'report', 'CSV-DELAY-REG', 'Delay register exported to CSV format.');
  };

  const handleDownloadJSONAuditPackage = () => {
    const auditPackage = {
      platform: 'DLAYQ — Forensic Delay Intelligence Platform',
      version: '1.4.0-UK',
      exportDate: new Date().toISOString(),
      project: activeProject,
      comparisonResult,
      delayEvents,
      evidenceDocuments,
      forensicRulesUsed: forensicRules.map(r => ({ id: r.id, version: r.version, title: r.title })),
      ruleEvaluationResults,
      auditLogs
    };

    const jsonStr = JSON.stringify(auditPackage, null, 2);
    downloadFile(jsonStr, `DLAYQ_Audit_Package_${activeProject.reference}.json`, 'application/json');
    logAudit('REPORT_GENERATED', 'report', 'JSON-AUDIT-PKG', 'Full audit package exported to JSON format.');
  };

  const handleExportEvidenceCSV = () => {
    const header = ['Reference', 'Title', 'Type', 'Date', 'Originating Party', 'SHA-256 Hash', 'Facts Extracted'];
    const rows = evidenceDocuments.map(d => [
      d.reference,
      d.title,
      d.documentType,
      d.date,
      d.originatingParty,
      d.fileHash,
      String(d.extractedFacts.length)
    ]);
    const csv = [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadFile(csv, `DLAYQ_Evidence_Register_${activeProject.reference}.csv`, 'text/csv');
    recordReportHistory({
      reportType: 'Evidence Register',
      projectId: activeProject.id,
      projectTitle: activeProject.title,
      generatedBy: currentUser.name,
      format: 'CSV'
    });
    logAudit('REPORT_GENERATED', 'report', 'CSV-EVIDENCE', 'Evidence register exported to CSV.');
  };

  const handleExportHealthCSV = () => {
    const header = ['Check ID', 'Metric', 'Current (%)', 'Target', 'Status', 'Recommendation'];
    const rows = scheduleHealthReport.metrics.map(m => [
      m.id,
      m.title,
      String(m.currentPercent),
      m.targetLabel,
      m.status,
      m.recommendation
    ]);
    const csv = [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadFile(csv, `DLAYQ_Schedule_Health_${activeProject.reference}.csv`, 'text/csv');
    recordReportHistory({
      reportType: 'Schedule Health Audit',
      projectId: activeProject.id,
      projectTitle: activeProject.title,
      generatedBy: currentUser.name,
      format: 'CSV'
    });
    logAudit('REPORT_GENERATED', 'report', 'CSV-HEALTH', 'Schedule health audit exported to CSV.');
  };

  const handleExportClaimWord = () => {
    const html = `<html><head><meta charset="utf-8"></head><body style="font-family: Calibri, Arial, sans-serif;"><h1>Claim Narrative Draft — ${activeProject.title}</h1><p>Contract: ${activeProject.contractForm}<br/>Contractor: ${activeProject.contractor}<br/>Employer: ${activeProject.client}<br/>Delay Impact: +${scheduleHealthReport.delayDays} calendar days</p><h2>Delay Events</h2><ul>${delayEvents.map(e => `<li><strong>${e.eventCode}: ${e.title}</strong> (${e.criticalDelayDays}d critical · ${e.candidateResponsibleParty}) — ${e.description}</li>`).join('')}</ul></body></html>`;
    downloadFile(html, `DLAYQ_Claim_Draft_${activeProject.reference}.doc`, 'application/msword');
    recordReportHistory({
      reportType: 'Claim Narrative Draft',
      projectId: activeProject.id,
      projectTitle: activeProject.title,
      generatedBy: currentUser.name,
      format: 'DOCX'
    });
    logAudit('REPORT_GENERATED', 'report', 'DOCX-CLAIM', 'Claim Narrative Draft exported to Word (.doc).');
  };

  const REPORT_PACKS = [
    {
      id: 'health',
      title: 'Schedule Health Audit',
      tag: 'Schedule',
      desc: 'DCMA 14-Point assessment results, engineering recommendations, quality trend analysis, and logic integrity findings.',
      lastDate: reportDate,
      pages: '14 pages',
      formats: ['PDF', 'CSV'] as const,
      icon: Activity,
      onGenerate: () => {
        recordReportHistory({
          reportType: 'Schedule Health Audit',
          projectId: activeProject.id,
          projectTitle: activeProject.title,
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Schedule Health Audit');
      },
      onPreview: () => setCurrentView('schedule_health'),
      onPdf: () => {
        recordReportHistory({
          reportType: 'Schedule Health Audit',
          projectId: activeProject.id,
          projectTitle: activeProject.title,
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Schedule Health Audit');
      },
      onSecondary: handleExportHealthCSV,
      secondaryLabel: 'CSV'
    },
    {
      id: 'delay',
      title: 'Delay Classification Summary',
      tag: 'Delays',
      desc: 'Full register of identified delay events, causal classification (excusable/non-excusable/concurrent), and responsibility mapping.',
      lastDate: reportDate,
      pages: '9 pages',
      formats: ['PDF', 'CSV'] as const,
      icon: AlertTriangle,
      onGenerate: () => {
        recordReportHistory({
          reportType: 'Delay Classification Summary',
          projectId: activeProject.id,
          projectTitle: activeProject.title,
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Delay Classification Summary');
      },
      onPreview: () => setActiveReportType('REPORT_A'),
      onPdf: () => {
        recordReportHistory({
          reportType: 'Delay Classification Summary',
          projectId: activeProject.id,
          projectTitle: activeProject.title,
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Delay Classification Summary');
      },
      onSecondary: () => {
        handleDownloadCSVDelayRegister();
        recordReportHistory({
          reportType: 'Delay Classification Summary',
          projectId: activeProject.id,
          projectTitle: activeProject.title,
          generatedBy: currentUser.name,
          format: 'CSV'
        });
      },
      secondaryLabel: 'CSV'
    },
    {
      id: 'evidence',
      title: 'Evidence Register',
      tag: 'Evidence',
      desc: 'Complete index of all uploaded evidence documents with extracted facts, confidence scores, and delay linkages.',
      lastDate: reportDate,
      pages: '22 pages',
      formats: ['PDF', 'CSV'] as const,
      icon: FileCheck,
      onGenerate: () => {
        recordReportHistory({
          reportType: 'Evidence Register',
          projectId: activeProject.id,
          projectTitle: activeProject.title,
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Evidence Register');
      },
      onPreview: () => setCurrentView('evidence_intelligence'),
      onPdf: () => {
        recordReportHistory({
          reportType: 'Evidence Register',
          projectId: activeProject.id,
          projectTitle: activeProject.title,
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Evidence Register');
      },
      onSecondary: handleExportEvidenceCSV,
      secondaryLabel: 'CSV'
    },
    {
      id: 'claim',
      title: 'Claim Narrative Draft',
      tag: 'Claims',
      desc: 'Full NEC/JCT-compliant claim document including introduction, delay events, entitlement analysis, causation, and quantum.',
      lastDate: reportDate,
      pages: '31 pages',
      formats: ['PDF', 'DOCX'] as const,
      icon: FileText,
      onGenerate: () => {
        recordReportHistory({
          reportType: 'Claim Narrative Draft',
          projectId: activeProject.id,
          projectTitle: activeProject.title,
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Claim Narrative Draft');
      },
      onPreview: () => setCurrentView('claim_builder'),
      onPdf: () => {
        recordReportHistory({
          reportType: 'Claim Narrative Draft',
          projectId: activeProject.id,
          projectTitle: activeProject.title,
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Claim Narrative Draft');
      },
      onSecondary: handleExportClaimWord,
      secondaryLabel: 'DOCX'
    },
    {
      id: 'discovery',
      title: 'Forensic Discovery Pack',
      tag: 'Full Pack',
      desc: 'Comprehensive forensic package including all findings, evidence index, delay windows, responsibility mapping, and claim draft.',
      lastDate: reportDate,
      pages: '87 pages',
      formats: ['PDF'] as const,
      icon: Box,
      onGenerate: () => {
        recordReportHistory({
          reportType: 'Forensic Discovery Pack',
          projectId: activeProject.id,
          projectTitle: activeProject.title,
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Forensic Discovery Pack');
      },
      onPreview: () => {
        setActiveReportType('REPORT_A');
        document.getElementById('formal-report-document')?.scrollIntoView({ behavior: 'smooth' });
      },
      onPdf: () => {
        recordReportHistory({
          reportType: 'Forensic Discovery Pack',
          projectId: activeProject.id,
          projectTitle: activeProject.title,
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Forensic Discovery Pack');
      },
      onSecondary: null,
      secondaryLabel: ''
    },
    {
      id: 'pilot_arr',
      title: 'Commercial Pilot & ARR Report',
      tag: 'Report D',
      desc: 'Executive pilot deliverables sign-off, technical acceptance criteria, stakeholder feedback, and annual SaaS ARR schedule.',
      lastDate: reportDate,
      pages: '12 pages',
      formats: ['PDF'] as const,
      icon: Briefcase,
      onGenerate: () => {
        recordReportHistory({
          reportType: 'Report D: Pilot Evaluation Pack',
          projectId: activeProject.id,
          projectTitle: commercialPilots[0]?.customerOrg || activeProject.title,
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Report D: Pilot Evaluation Pack');
      },
      onPreview: () => setCurrentView('commercial_pilots'),
      onPdf: () => {
        recordReportHistory({
          reportType: 'Report D: Pilot Evaluation Pack',
          projectId: activeProject.id,
          projectTitle: commercialPilots[0]?.customerOrg || activeProject.title,
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Report D: Pilot Evaluation Pack');
      },
      onSecondary: () => {
        recordReportHistory({
          reportType: 'Annual Subscriptions & ARR Report',
          projectId: activeProject.id,
          projectTitle: 'UK Enterprise Portfolio',
          generatedBy: currentUser.name,
          format: 'PDF'
        });
        handleDownloadPDF('Annual Subscriptions & ARR Report');
      },
      secondaryLabel: 'ARR PDF'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Reports Center Header & Active Matter Strip (no-print) */}
      <div className="no-print space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-heading font-bold tracking-tight text-[#172238] leading-tight">
              Reports Center
            </h1>
            <p className="mt-1 text-[14.5px] font-sans text-[#526179]">
              Generate, preview, and download forensic reports, audit packs, and claim documents.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-[13px] font-sans text-[#64748B]">Project:</span>
            <select
              value={activeProject.id}
              onChange={e => switchProject(e.target.value)}
              aria-label="Select project for report generation"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] font-sans font-medium text-[#172238] shadow-soft-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Project Summary Banner */}
        <div className="rounded-2xl border border-blue-200/80 bg-blue-50/55 px-5 py-3.5 flex items-center gap-3.5 text-[13px] font-sans">
          <FileText className="h-5 w-5 text-[#2563EB] shrink-0" />
          <div>
            <div className="font-heading font-bold text-[#172238] text-[14px]">
              {activeProject.title}
            </div>
            <div className="text-[#2563EB] tabular-nums mt-0.5">
              Contract: {activeProject.contractForm.split('(')[0].trim()} · Employer: {activeProject.client} · Days Late: +{scheduleHealthReport.delayDays}d · Health: {scheduleHealthReport.overallHealthScore}/100
            </div>
          </div>
        </div>

        {centerNotice && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 px-4 py-3 text-[13px] font-sans text-emerald-950 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
              <span>{centerNotice}</span>
            </div>
            <button
              onClick={() => setCenterNotice(null)}
              className="text-[12px] font-heading font-semibold text-emerald-800 hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 5-Pack Reports Center Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {REPORT_PACKS.map(pack => {
            const PackIcon = pack.icon;
            return (
              <div
                key={pack.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] border border-blue-100 shrink-0">
                      <PackIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[15px] font-heading font-bold text-[#172238]">
                          {pack.title}
                        </h2>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-heading font-semibold text-[#526179]">
                          {pack.tag}
                        </span>
                      </div>
                      <p className="mt-1 text-[12.5px] font-sans text-[#526179] leading-relaxed">
                        {pack.desc}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between text-[12px] font-sans text-[#64748B] tabular-nums border-t border-slate-100 pt-3">
                    <span>
                      Last: {pack.lastDate} · {pack.pages}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {pack.formats.map(fmt => (
                        <span
                          key={fmt}
                          className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10.5px] font-heading font-bold text-[#526179]"
                        >
                          {fmt}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={pack.onGenerate}
                      className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 text-[12.5px] font-heading font-semibold text-[#172238] transition cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-[#526179]" />
                      <span>Generate</span>
                    </button>
                    <button
                      onClick={pack.onPreview}
                      className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 text-[12.5px] font-heading font-semibold text-[#172238] transition cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#526179]" />
                      <span>Preview</span>
                    </button>
                    <button
                      onClick={pack.onPdf}
                      className="inline-flex h-8.5 items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-3 text-[12.5px] font-heading font-semibold text-white transition cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </button>
                    {pack.onSecondary && (
                      <button
                        onClick={pack.onSecondary}
                        className="inline-flex h-8.5 items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-3 text-[12.5px] font-heading font-semibold text-white transition cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>{pack.secondaryLabel}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Generated Reports Table */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4.5 w-4.5 text-[#526179]" />
              <h2 className="text-[16px] font-heading font-bold text-[#172238]">
                Generated Reports &amp; PDF Archive ({reportHistory.length})
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              {(['ALL', 'PDF', 'DATA'] as const).map(fmt => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setHistoryFilter(fmt)}
                  className={`rounded-lg px-2.5 py-1 text-[11.5px] font-heading font-semibold transition cursor-pointer ${
                    historyFilter === fmt
                      ? 'bg-[#0B1324] text-white'
                      : 'bg-slate-100 text-[#526179] hover:bg-slate-200'
                  }`}
                >
                  {fmt === 'ALL' ? 'All Formats' : fmt === 'PDF' ? 'PDF Only' : 'CSV / DOCX'}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left border-collapse font-sans">
              <thead>
                <tr className="border-b border-slate-200/80 text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-2.5 pr-4">Report Type</th>
                  <th className="py-2.5 px-4">Project / Scope</th>
                  <th className="py-2.5 px-4">Generated By</th>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Format</th>
                  <th className="py-2.5 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {reportHistory
                  .filter(item => {
                    if (historyFilter === 'PDF') return item.format === 'PDF';
                    if (historyFilter === 'DATA') return item.format !== 'PDF';
                    return true;
                  })
                  .slice(0, 12)
                  .map(item => (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 pr-4 font-semibold text-[#172238]">{item.reportType}</td>
                      <td className="py-3 px-4 text-[#526179]">{item.projectTitle}</td>
                      <td className="py-3 px-4 text-[#526179]">{item.generatedBy}</td>
                      <td className="py-3 px-4 text-[#526179] tabular-nums">{item.date}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-heading font-bold ${
                            item.format === 'PDF'
                              ? 'border-blue-200 bg-blue-50 text-[#2563EB]'
                              : 'border-slate-200 bg-slate-50 text-[#526179]'
                          }`}
                        >
                          {item.format}
                        </span>
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <button
                          onClick={() => {
                            if (item.format === 'CSV') handleDownloadCSVDelayRegister();
                            else if (item.format === 'DOCX') handleExportClaimWord();
                            else handleDownloadPDF(item.reportType);
                          }}
                          className="inline-flex items-center gap-1 text-[12.5px] font-heading font-semibold text-[#2563EB] hover:underline cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download {item.format}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Action Toolbar (no-print) */}
      <div id="formal-report-document" className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5 pt-2">
        <div>
          <h2 className="text-xl font-heading font-bold text-[#182338] tracking-tight">Formal CPR Part 35 &amp; SCL Report Preview</h2>
          <p className="text-sm text-[#64748B] mt-1">
            Export client-side PDF dossiers, CSV registers, and JSON audit packages across all 4 formal DLAYQ reporting standards.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleDownloadCSVDelayRegister}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#182338] hover:bg-slate-50 transition shadow-2xs cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#059669]" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleDownloadJSONAuditPackage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#182338] hover:bg-slate-50 transition shadow-2xs cursor-pointer"
          >
            <FileCode className="h-4 w-4 text-[#008C88]" />
            <span>Export JSON Audit</span>
          </button>

          <button
            onClick={() => handleDownloadPDF()}
            disabled={isGeneratingPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#008C88] hover:bg-[#007370] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 transition shadow-xs cursor-pointer"
          >
            <Download className="h-4 w-4 text-white" />
            <span>{isGeneratingPdf ? 'Generating PDF...' : `Download ${activeReportType.replace('_', ' ')} PDF`}</span>
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0C1729] hover:bg-[#182338] px-4 py-2 text-xs font-semibold text-white transition shadow-xs"
          >
            <Printer className="h-4 w-4" />
            <span>Print View</span>
          </button>
        </div>
      </div>

      {/* Report Type Selector Tabs (no-print) */}
      <div className="no-print flex items-center gap-1.5 border-b border-[#E2E8F0] pb-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveReportType('REPORT_A')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeReportType === 'REPORT_A'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          Report A: Forensic Delay Analysis
        </button>
        <button
          onClick={() => setActiveReportType('REPORT_B')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeReportType === 'REPORT_B'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          Report B: Contract Event Review
        </button>
        <button
          onClick={() => setActiveReportType('REPORT_C')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeReportType === 'REPORT_C'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          Report C: Technical Validation (15 Cases)
        </button>
        <button
          onClick={() => setActiveReportType('REPORT_D')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeReportType === 'REPORT_D'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          Report D: Pilot Evaluation & Sign-off
        </button>
      </div>

      {/* Certification Warning Notice (no-print) */}
      {!isExpertApproved && (
        <div className="no-print rounded-xl border border-amber-200/80 bg-amber-50/60 p-4 text-xs text-amber-950 flex items-start gap-3.5">
          <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold uppercase tracking-wider block text-[11px] text-amber-900">
              Provisional Status Warning (Rule R10 Enforcement)
            </span>
            <p className="mt-1 leading-relaxed text-amber-800 text-xs">
              This report contains provisional analyst findings and has not received final Independent Reviewer peer sign-off. In compliance with CPR Part 35 and Rule R10, this report will carry the official watermark: <strong>&ldquo;DRAFT — NOT EXPERT CERTIFIED&rdquo;</strong> until approved by an Independent Reviewer.
            </p>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FORMAL 11-SECTION REPORT DOCUMENT CONTAINER (PRINTABLE)                    */}
      {/* ========================================================================= */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 sm:p-12 shadow-sm text-[#182338] space-y-10 max-w-5xl mx-auto">
        {/* Provisional Watermark Bar */}
        <div className={`p-3 text-center text-xs font-bold uppercase tracking-widest rounded-lg border ${
          isExpertApproved
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}>
          {isExpertApproved ? 'CONFIRMED INDEPENDENT EXPERT REPORT (CPR PART 35)' : 'DRAFT REPORT — NOT EXPERT CERTIFIED (SUBJECT TO PEER REVIEW)'}
        </div>

        {/* SECTION 1: REPORT COVER & PROJECT DETAILS */}
        <section className="border-b border-slate-200 pb-8 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-3">
              <Image
                src="/dlayq.png"
                alt="DLAYQ"
                width={112}
                height={28}
                referrerPolicy="no-referrer"
                className="h-8 w-auto object-contain"
                priority
              />
              <span className="font-bold tracking-wider uppercase text-slate-700 text-[11px] border-l border-slate-200 pl-3">
                Forensic Intelligence Platform
              </span>
            </div>
            <span className="font-mono">Ref: {activeProject.reference} · Issued: {reportDate}</span>
          </div>

          <div className="py-4">
            <span className="text-xs uppercase font-semibold text-teal-800 tracking-wider block">
              Forensic Construction Delay Analysis & Contractual Evidence
            </span>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              DLAYQ — Forensic Programme and Delay Evidence Report
            </h1>
            <p className="text-sm font-medium text-slate-600 mt-2">
              Contemporaneous As-Planned vs Forecast Time-Impact Analysis (SCL Delay & Disruption Protocol 2nd Edition)
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs bg-slate-50 p-4 rounded border border-slate-200">
            <div>
              <span className="text-slate-400 block text-[11px]">Project Title</span>
              <span className="font-bold text-slate-900 block truncate">{activeProject.title}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Client Authority</span>
              <span className="font-semibold text-slate-800 block truncate">{activeProject.client}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Main Contractor</span>
              <span className="font-semibold text-slate-800 block truncate">{activeProject.contractor}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Contract Form</span>
              <span className="font-semibold text-slate-800 block truncate">{activeProject.contractForm.split(' ')[0]}</span>
            </div>
          </div>
        </section>

        {/* SECTION 2: EXECUTIVE ANALYSIS SUMMARY */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wider text-xs text-teal-900">
            1. Executive Analysis Summary
          </h2>
          <p className="text-xs text-slate-700 leading-relaxed">
            This forensic report presents a deterministic comparative analysis of the construction programme for <strong>{activeProject.title}</strong>, evaluating progress movement between the baseline accepted programme and current forecast updates.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-3.5 rounded border border-slate-200 font-mono">
            <div>
              <span className="text-slate-500 font-sans block text-[11px]">Planned Completion (Baseline):</span>
              <span className="font-bold text-slate-900">{activeProject.plannedCompletionDate}</span>
            </div>
            <div>
              <span className="text-slate-500 font-sans block text-[11px]">Forecast Completion (Update):</span>
              <span className="font-bold text-amber-800">{activeProject.forecastCompletionDate}</span>
            </div>
            <div>
              <span className="text-slate-500 font-sans block text-[11px]">Net Critical Path Slippage:</span>
              <span className="font-bold text-red-700">+{comparisonResult?.completionVarianceDays ?? 28} calendar days</span>
            </div>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            The primary critical delay driver is identified as <strong>Event DE-01: Late Design Release (Pier 2 Substructure Revision C)</strong>, instructed under Project Manager Instruction PMI-024. Secondary events on parallel branches have been investigated for concurrency in accordance with SCL Protocol Core Principle 10.
          </p>
        </section>

        {/* SECTION 3: SCHEDULE SOURCES & ASSUMPTIONS */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wider text-xs text-teal-900">
            2. Schedule Sources & Calculation Assumptions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="border border-slate-200 p-3 rounded">
              <span className="font-bold text-slate-800 block mb-1">Baseline Programme:</span>
              <span className="font-mono text-[11px] block text-slate-700">{comparisonResult?.baselineName || 'Rev 00 Baseline'}</span>
              <span className="text-[10px] text-slate-500 font-mono block">Data Date: 05 Jan 2026 · Target End: {activeProject.plannedCompletionDate}</span>
            </div>
            <div className="border border-slate-200 p-3 rounded">
              <span className="font-bold text-slate-800 block mb-1">Update Programme:</span>
              <span className="font-mono text-[11px] block text-slate-700">{comparisonResult?.updateName || 'Rev 01 Update'}</span>
              <span className="text-[10px] text-slate-500 font-mono block">Data Date: {comparisonResult?.dataDate} · Forecast End: {activeProject.forecastCompletionDate}</span>
            </div>
          </div>
          <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
            {comparisonResult?.calculationAssumptions.map((ass, i) => (
              <li key={i}>{ass}</li>
            ))}
          </ul>
        </section>

        {/* SECTION 4: PROGRAMME COMPARISON FINDINGS */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wider text-xs text-teal-900">
            3. Programme Comparison Findings
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-800 text-[11px]">
                  <th className="p-2 border border-slate-200">Activity ID</th>
                  <th className="p-2 border border-slate-200">Activity Description</th>
                  <th className="p-2 border border-slate-200">Baseline Finish</th>
                  <th className="p-2 border border-slate-200">Forecast Finish</th>
                  <th className="p-2 border border-slate-200 text-right">Finish Variance</th>
                  <th className="p-2 border border-slate-200 text-right">Float</th>
                  <th className="p-2 border border-slate-200">Party</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono text-[11px]">
                {comparisonResult?.variances.slice(0, 8).map(v => (
                  <tr key={v.activityId}>
                    <td className="p-2 border border-slate-200 font-bold">{v.activityId}</td>
                    <td className="p-2 border border-slate-200 font-sans">{v.name}</td>
                    <td className="p-2 border border-slate-200 text-slate-500">{v.baselineFinish}</td>
                    <td className="p-2 border border-slate-200 font-semibold">{v.updateFinish}</td>
                    <td className={`p-2 border border-slate-200 text-right font-bold ${v.finishVarianceDays > 0 ? 'text-red-700' : 'text-slate-700'}`}>
                      {v.finishVarianceDays > 0 ? `+${v.finishVarianceDays}d` : `${v.finishVarianceDays}d`}
                    </td>
                    <td className="p-2 border border-slate-200 text-right">{v.updateFloat}d</td>
                    <td className="p-2 border border-slate-200 font-sans">{v.responsibleParty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 5: DELAY-EVENT REGISTER */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wider text-xs text-teal-900">
            4. Delay Event Register
          </h2>
          <div className="space-y-3">
            {delayEvents.map(ev => (
              <div key={ev.id} className="border border-slate-200 rounded p-3 text-xs space-y-1.5 bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{ev.eventCode}</span>
                    <span className="font-bold text-slate-900">{ev.title}</span>
                  </div>
                  <span className="font-semibold uppercase text-[10px] px-2 py-0.5 rounded bg-white border border-slate-200">
                    Status: {ev.reviewStatus.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-slate-700">{ev.description}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1 border-t border-slate-200">
                  <span>Candidate Party: <strong>{ev.candidateResponsibleParty}</strong></span>
                  <span>Gross Impact: <strong>{ev.delayImpactDays}d</strong> | Critical: <strong className="text-red-700">{ev.criticalDelayDays}d</strong></span>
                  <span>Causation Established: <strong>{ev.causationEstablished ? 'YES' : 'NO'}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 6: EVIDENCE CHRONOLOGY */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wider text-xs text-teal-900">
            5. Contemporaneous Evidence Chronology
          </h2>
          <div className="space-y-2 text-xs">
            {evidenceDocuments.map(doc => (
              <div key={doc.id} className="rounded-lg border border-slate-200/80 bg-slate-50/60 px-3.5 py-2 space-y-0.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-bold text-slate-900">{doc.date}</span>
                  <span className="font-mono text-slate-500">Ref: {doc.reference} ({doc.documentType})</span>
                </div>
                <span className="font-semibold text-slate-800 block">{doc.title}</span>
                <p className="text-slate-600 text-[11px]">
                  Originator: {doc.originatingParty} · {doc.extractedFacts.length} verified factual statements.
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 7: ANALYTICAL METHODOLOGY & FORENSIC RULE VERSIONS */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wider text-xs text-teal-900">
            6. Analytical Methodology & Decision Rule Versions
          </h2>
          <p className="text-xs text-slate-700">
            Analysis executed using deterministic mathematical algorithms conforming to SCL Protocol 2nd Edition principles. The following version-controlled forensic rules were applied:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
            {forensicRules.map(r => (
              <div key={r.id} className="border border-slate-200 p-2 rounded bg-slate-50">
                <span className="font-bold text-slate-900 block">{r.id} (v{r.version})</span>
                <span className="font-sans text-[10px] text-slate-600 truncate block">{r.title}</span>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 8: CONTRACT REVIEW ISSUES */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wider text-xs text-teal-900">
            7. Contractual Review Issues & Time-Bar Evaluation
          </h2>
          <div className="rounded border border-slate-200 p-3 text-xs space-y-2 bg-slate-50/50">
            <div className="flex items-center justify-between font-bold">
              <span>NEC4 Clause 61.3 Notice Compliance Review</span>
              <span className="font-mono text-emerald-700">Event DE-01: COMPLIANT (15 Days Elapsed &lt; 56 Days)</span>
            </div>
            <p className="text-slate-700 leading-relaxed text-[11px]">
              Notice of compensation event CEN-014 was served within 15 calendar days of receipt of Project Manager Instruction PMI-024. Entitlement is not barred under Clause 61.3. For Event DE-03, notice submission remains pending.
            </p>
          </div>
        </section>

        {/* SECTION 9: EXCEPTIONS & LIMITATIONS */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wider text-xs text-teal-900">
            8. Exceptions and Limitations
          </h2>
          <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
            <li>Analysis is limited to contemporaneous documents disclosed to date; subsequent disclosure may alter findings.</li>
            <li>Calculations assume standard 5-day UK working calendars. Unforeseen statutory undertaker deviations are not modeled.</li>
            <li>Concurrency on Event DE-03 remains subject to day-by-day window analysis prior to final tribunal submission.</li>
          </ul>
        </section>

        {/* SECTION 10: REVIEWER FINDINGS & SIGN-OFF */}
        <section className="space-y-3 border-t border-slate-200 pt-6">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wider text-xs text-teal-900">
            9. Independent Reviewer Findings & Certification
          </h2>
          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800">Lead Independent Reviewer Determination:</span>
              <span className="font-mono text-slate-500">Status: {activeProject.reviewStatus.toUpperCase()}</span>
            </div>
            <p className="text-slate-800 leading-relaxed italic">
              &ldquo;{activeProject.reviewerNotes || 'Provisional analysis concluded. Critical delay of 28 calendar days substantiated for Pier 2 redesign.'}&rdquo;
            </p>
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
              <span>Lead Delay Expert: <strong>{activeProject.reviewerName || 'Alistair Sterling MA CEng FICE MCIArb'}</strong></span>
              <span>Review Date: <strong>{activeProject.reviewerDate || reportDate}</strong></span>
            </div>
          </div>
        </section>

        {/* SECTION 11: EVIDENCE APPENDIX & STATEMENT OF TRUTH */}
        <section className="space-y-3 border-t border-slate-200 pt-6">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wider text-xs text-teal-900">
            10. Evidence Appendix & CPR Part 35 Statement
          </h2>
          <div className="text-[11px] text-slate-600 space-y-2 leading-relaxed bg-slate-50 p-4 rounded border border-slate-200">
            <p className="font-bold text-slate-800">Statement of Truth (Civil Procedure Rules Part 35 & Practice Direction 35):</p>
            <p>
              &ldquo;I confirm that I have made clear which facts and matters referred to in this report are within my own knowledge and which are not. Those that are within my own knowledge I confirm to be true. The opinions I have expressed represent my true and complete professional opinions on the matters to which they refer.&rdquo;
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
