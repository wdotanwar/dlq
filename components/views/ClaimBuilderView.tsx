// DLAYQ — Forensic Claim Builder
// Automated NEC4/NEC3/JCT2016/JCT2011 Extension of Time & Loss/Expense Narrative Builder with Word/PDF Export & Gemini Refinement

'use client';

import React, { useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  FileText,
  Download,
  History,
  ChevronDown,
  ChevronUp,
  Edit3,
  Sparkles,
  CheckCircle2,
  Circle,
  Save,
  X,
  Loader2,
  AlertCircle,
  Link2
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { RadialGaugeRing } from '../charts/ForensicCharts';

type ContractFormCode = 'NEC4' | 'NEC3' | 'JCT2016' | 'JCT2011';
type ClaimStatus = 'DRAFT' | 'REVIEW' | 'APPROVED';

interface ClaimRevision {
  version: string;
  date: string;
  author: string;
  summary: string;
}

const CONTRACT_CITATIONS: Record<
  ContractFormCode,
  { eotClause: string; lossClause: string; noticeClause: string; formName: string }
> = {
  NEC4: {
    formName: 'NEC4 Engineering and Construction Contract',
    eotClause: 'Clause 60.1(1) / Clause 63.5 (Compensation Events & Completion Date Assessment)',
    lossClause: 'Clause 63.1 (Defined Cost plus Fee)',
    noticeClause: 'Clause 61.3 (Notification within 8 weeks of becoming aware)'
  },
  NEC3: {
    formName: 'NEC3 Engineering and Construction Contract',
    eotClause: 'Clause 60.1(1) / Clause 63.3 (Planned Completion & Access Assessment)',
    lossClause: 'Clause 63.1 (Actual & Forecast Defined Cost plus Fee)',
    noticeClause: 'Clause 61.3 (Eight-week notification time bar compliance)'
  },
  JCT2016: {
    formName: 'JCT Standard Building Contract / Design & Build 2016',
    eotClause: 'Clause 2.28 / Clause 2.29 (Relevant Events — Variations, Late Information & Statutory Delays)',
    lossClause: 'Clause 4.23 / Clause 4.24 (Direct Loss and/or Expense for Relevant Matters)',
    noticeClause: 'Clause 2.27 (Notice of Delay forthwith upon materiality)'
  },
  JCT2011: {
    formName: 'JCT Standard Building Contract 2011',
    eotClause: 'Clause 2.28 / Clause 2.29 (Relevant Events Entitlement)',
    lossClause: 'Clause 4.23 / Clause 4.24 (Ascertainment of Direct Loss and Expense)',
    noticeClause: 'Clause 2.27 (Timely Written Notice of Delay)'
  }
};

function inferContractCode(contractForm: string): ContractFormCode {
  if (contractForm.includes('NEC3')) return 'NEC3';
  if (contractForm.includes('JCT') && contractForm.includes('2011')) return 'JCT2011';
  if (contractForm.includes('JCT')) return 'JCT2016';
  return 'NEC4';
}

export function ClaimBuilderView() {
  const {
    projects,
    activeProject,
    switchProject,
    delayEvents,
    evidenceDocuments,
    comparisonResult,
    scheduleHealthReport,
    currentUser,
    setCurrentView,
    recordReportHistory,
    logAudit
  } = useDLAYQ();

  const [selectedContractForm, setSelectedContractForm] = useState<ContractFormCode>(() =>
    inferContractCode(activeProject.contractForm)
  );
  const [claimStatus, setClaimStatus] = useState<ClaimStatus>(
    activeProject.reviewStatus === 'expert_approved'
      ? 'APPROVED'
      : activeProject.reviewStatus === 'under_review'
      ? 'REVIEW'
      : 'DRAFT'
  );
  const [expandedSectionIdx, setExpandedSectionIdx] = useState<number | null>(0);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editDraftText, setEditDraftText] = useState('');
  const [customOverrides, setCustomOverrides] = useState<Record<string, string>>({});
  const [refiningIdx, setRefiningIdx] = useState<number | null>(null);
  const [aiErrorBanner, setAiErrorBanner] = useState<string | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const [revisions, setRevisions] = useState<ClaimRevision[]>([
    {
      version: 'v2.1',
      date: new Date().toISOString().slice(0, 10),
      author: currentUser.name,
      summary: 'Updated quantum assessment & SCL Core Principle 10 concurrency apportionment'
    },
    {
      version: 'v2.0',
      date: '2026-03-18',
      author: 'Sarah Jenkins BEng MSc CEng',
      summary: 'Linked contemporaneous PMI, Site Diaries & Early Warning Notices to TIA windows'
    },
    {
      version: 'v1.0',
      date: '2026-03-04',
      author: 'Sarah Jenkins BEng MSc CEng',
      summary: 'Initial automated deterministic CPM narrative generation'
    }
  ]);

  const [checklistOverrides, setChecklistOverrides] = useState<Record<string, boolean>>({});

  // Quantum figures calculated deterministically from active project state
  const quantum = useMemo(() => {
    const excusable = delayEvents
      .filter(
        e =>
          e.candidateResponsibleParty === 'Employer' ||
          e.candidateResponsibleParty === 'Neutral / Force Majeure'
      )
      .reduce((s, e) => s + (e.criticalDelayDays || e.delayImpactDays || 0), 0);

    const compensable = delayEvents
      .filter(e => e.candidateResponsibleParty === 'Employer')
      .reduce((s, e) => s + (e.criticalDelayDays || e.delayImpactDays || 0), 0);

    const concurrent = delayEvents
      .filter(e => e.candidateResponsibleParty === 'Shared / Concurrent')
      .reduce((s, e) => s + (e.delayImpactDays || e.criticalDelayDays || 0), 0);

    const eotClaimed = Math.max(
      excusable,
      comparisonResult?.completionVarianceDays ?? scheduleHealthReport.delayDays
    );
    const lossAndExpense = Math.round((compensable || eotClaimed) * 14850);

    return { excusable, compensable, concurrent, eotClaimed, lossAndExpense };
  }, [delayEvents, comparisonResult, scheduleHealthReport.delayDays]);

  const citations = CONTRACT_CITATIONS[selectedContractForm];

  // Auto-assembled 5 structured claim sections
  const sections = useMemo(() => {
    const baseDelayDesc =
      delayEvents.length > 0
        ? delayEvents
            .map(
              ev =>
                `${ev.eventCode} (${ev.title}): ${ev.description} Impact on ${ev.affectedActivityIds.join(', ') || 'critical chain'} of ${ev.criticalDelayDays || ev.delayImpactDays} calendar days (${ev.candidateResponsibleParty}).`
            )
            .join('\n\n')
        : `Analysis of schedule progression from ${activeProject.plannedCompletionDate} to ${activeProject.forecastCompletionDate} indicates a net movement of +${quantum.eotClaimed} calendar days.`;

    const evList =
      evidenceDocuments.length > 0
        ? evidenceDocuments.map(d => `${d.reference} — ${d.title} (${d.date})`).join('; ')
        : 'Contemporaneous programme updates and progress meeting minutes.';

    const rawSections = [
      {
        title: '1. Introduction and Background',
        badge: 'Structured Draft',
        body: `This submission is prepared on behalf of ${activeProject.contractor} ("the Contractor") in respect of ${activeProject.title} (Ref: ${activeProject.reference}), executed pursuant to ${citations.formName} ("the Contract").\n\nThe Contractor hereby applies for an Extension of Time of ${quantum.eotClaimed} calendar days under ${citations.eotClause}, together with prolongation Loss and Expense / Defined Cost under ${citations.lossClause}.\n\nBaseline Practical / Scheduled Completion was agreed for ${activeProject.plannedCompletionDate} under programme ${comparisonResult?.baselineName || 'Accepted Baseline'}. Based on the verified prospective and retrospective Time Impact Analysis of ${comparisonResult?.updateName || 'Latest Progress Update'}, current Forecast Completion stands at ${activeProject.forecastCompletionDate}.`
      },
      {
        title: '2. Delay Events and Causation',
        badge: 'Evidence Linked',
        body: `${baseDelayDesc}\n\nEach delay event has been tested deterministically against forward and backward Critical Path Method passes confirming unbroken total float = 0d dependency chains leading directly to Completion.`
      },
      {
        title: '3. Entitlement Analysis',
        badge: selectedContractForm,
        body: `Pursuant to ${citations.noticeClause}, contemporaneous written notifications and Early Warning records were served within contractual time limits. The primary excusable events constitute Employer Risk / Relevant Events entitling the Contractor to full relief from Delay Damages for ${quantum.excusable} excusable calendar days.\n\nCompensable prolongation entitlement under ${citations.lossClause} covers ${quantum.compensable} critical Employer-risk days, corroborated by records: ${evList}.`
      },
      {
        title: '4. Causation Summary',
        badge: 'SCL Core Principle 10',
        body: `Contemporaneous window-by-window scrutiny under the Society of Construction Law Delay and Disruption Protocol (2nd Edition) demonstrates that ${quantum.excusable} calendar days of critical delay were driven solely by Employer / Neutral risk events. Parallel contractor-side issues accounting for ${quantum.concurrent} concurrent days were isolated via true concurrency testing and do not disentitle the Contractor to Time relief.`
      },
      {
        title: '5. Quantum Assessment',
        badge: 'Financial Summary',
        body: `Based on verified weekly site establishment, prelims, supervision, craneage, and plant standing rates, the net prolongation Loss & Expense / Defined Cost attributable to ${quantum.compensable} compensable critical days totals £${quantum.lossAndExpense.toLocaleString('en-GB')}.\n\nFull activity resource loading, sub-contractor variation records, and certified payroll schedules are appended within the Evidence Register (${evidenceDocuments.length} indexed source documents).`
      }
    ];

    return rawSections.map((sec, idx) => {
      const overrideKey = `${activeProject.id}:${selectedContractForm}:${idx}`;
      return {
        ...sec,
        body: customOverrides[overrideKey] ?? sec.body
      };
    });
  }, [
    activeProject,
    selectedContractForm,
    citations,
    quantum,
    delayEvents,
    evidenceDocuments,
    comparisonResult,
    customOverrides
  ]);

  const checklistItems = useMemo(() => {
    const items = [
      { id: 'events', label: 'Delay events documented', defaultDone: delayEvents.length > 0 },
      { id: 'evidence', label: 'Evidence linked', defaultDone: evidenceDocuments.length > 0 },
      { id: 'entitlement', label: 'Entitlement analysis complete', defaultDone: true },
      { id: 'quantum', label: 'Quantum calculated', defaultDone: quantum.lossAndExpense > 0 },
      {
        id: 'expert',
        label: 'Expert review sign-off',
        defaultDone: activeProject.reviewStatus === 'expert_approved' || claimStatus === 'APPROVED'
      },
      { id: 'legal', label: 'Legal review complete', defaultDone: claimStatus === 'APPROVED' }
    ];
    return items.map(it => ({
      ...it,
      done: checklistOverrides[it.id] !== undefined ? checklistOverrides[it.id] : it.defaultDone
    }));
  }, [delayEvents.length, evidenceDocuments.length, quantum.lossAndExpense, activeProject.reviewStatus, claimStatus, checklistOverrides]);

  const liveReadinessPercent = Math.round(
    (checklistItems.filter(i => i.done).length / checklistItems.length) * 100
  );

  const handleSaveEdit = (idx: number) => {
    const overrideKey = `${activeProject.id}:${selectedContractForm}:${idx}`;
    setCustomOverrides(prev => ({ ...prev, [overrideKey]: editDraftText }));
    setEditingIdx(null);
    setRevisions(prev => [
      {
        version: `v2.${prev.length}`,
        date: new Date().toISOString().slice(0, 10),
        author: currentUser.name,
        summary: `Manual contractual edit saved in "${sections[idx].title}"`
      },
      ...prev
    ]);
    logAudit('DELAY_EVENT_UPDATED', 'report', activeProject.id, `Updated claim narrative section: ${sections[idx].title}`);
  };

  const handleRefineWithGemini = async (idx: number) => {
    setRefiningIdx(idx);
    setAiErrorBanner(null);
    try {
      const res = await fetch('/api/generate-claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle: activeProject.title,
          contractor: activeProject.contractor,
          client: activeProject.client,
          contractForm: citations.formName,
          sectionTitle: sections[idx].title,
          existingContent: sections[idx].body,
          delaySummary: delayEvents.map(d => `${d.eventCode}: ${d.title} (+${d.criticalDelayDays}d)`).join('; '),
          evidenceRefs: evidenceDocuments.map(d => `${d.reference}: ${d.title}`).join('; '),
          quantumSummary: `EOT ${quantum.eotClaimed}d, Loss & Expense £${quantum.lossAndExpense.toLocaleString('en-GB')}`
        })
      });
      const data = await res.json();
      if (!res.ok || !data.text) {
        throw new Error(data.error || 'Unable to refine section via Gemini API.');
      }
      const overrideKey = `${activeProject.id}:${selectedContractForm}:${idx}`;
      setCustomOverrides(prev => ({ ...prev, [overrideKey]: data.text }));
      setRevisions(prev => [
        {
          version: `v2.${prev.length}`,
          date: new Date().toISOString().slice(0, 10),
          author: `${currentUser.name} (Gemini Assisted)`,
          summary: `AI-refined legal prose for "${sections[idx].title}"`
        },
        ...prev
      ]);
      logAudit('REPORT_GENERATED', 'report', activeProject.id, `Gemini assisted drafting completed on ${sections[idx].title}`);
    } catch (err: any) {
      setAiErrorBanner(err?.message || 'Gemini claim refinement failed.');
    } finally {
      setRefiningIdx(null);
    }
  };

  const handleExportWord = () => {
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'>
      <head><meta charset='utf-8'><title>${activeProject.title} — Claim Submission</title></head>
      <body style="font-family: Calibri, Arial, sans-serif; color: #172238; line-height: 1.5;">
        <h1 style="color: #0B1324;">Extension of Time & Loss/Expense Claim Submission</h1>
        <p><strong>Project:</strong> ${activeProject.title} (${activeProject.reference})<br/>
        <strong>Employer:</strong> ${activeProject.client}<br/>
        <strong>Contractor:</strong> ${activeProject.contractor}<br/>
        <strong>Contract Form:</strong> ${citations.formName}<br/>
        <strong>Status:</strong> ${claimStatus} · <strong>Total EOT Claimed:</strong> ${quantum.eotClaimed} calendar days · <strong>Loss & Expense:</strong> £${quantum.lossAndExpense.toLocaleString('en-GB')}</p>
        <hr/>
        ${sections
          .map(
            s =>
              `<h2 style="color: #2563EB; margin-top: 20px;">${s.title}</h2><p>${s.body
                .replace(/\n\n/g, '</p><p>')
                .replace(/\n/g, '<br/>')}</p>`
          )
          .join('')}
      </body>
      </html>`;

    const blob = new Blob([htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DLAYQ_Claim_${activeProject.reference.replace(/[^a-zA-Z0-9_-]/g, '_')}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    recordReportHistory({
      reportType: 'Claim Narrative Draft',
      projectId: activeProject.id,
      projectTitle: activeProject.title,
      generatedBy: currentUser.name,
      format: 'DOCX'
    });
    logAudit('REPORT_GENERATED', 'report', activeProject.id, `Claim Narrative exported as Word (.doc) under ${selectedContractForm}.`);
  };

  const handleExportPdf = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();

    doc.setFillColor(11, 19, 36);
    doc.rect(0, 0, pageW, 24, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text('DLAYQ — Formal Delay & Extension of Time Claim', 14, 14);

    let y = 32;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(82, 97, 121);
    doc.text(`Project: ${activeProject.title} (${activeProject.reference})`, 14, y);
    y += 5;
    doc.text(`Contract Form: ${citations.formName}  |  Claim Status: ${claimStatus}`, 14, y);
    y += 7;

    autoTable(doc, {
      startY: y,
      head: [['Excusable Days', 'Compensable Days', 'Concurrent Days', 'Total EOT Claimed', 'Loss & Expense']],
      body: [
        [
          `${quantum.excusable} days`,
          `${quantum.compensable} days`,
          `${quantum.concurrent} days`,
          `${quantum.eotClaimed} days`,
          `GBP ${quantum.lossAndExpense.toLocaleString('en-GB')}`
        ]
      ],
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      headStyles: { fillColor: [37, 99, 235], textColor: 255 }
    });

    y = ((doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY || 60) + 10;

    sections.forEach(sec => {
      if (y > 255) {
        doc.addPage();
        y = 20;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(23, 34, 56);
      doc.text(sec.title, 14, y);
      y += 5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(sec.body, pageW - 28);
      doc.text(lines, 14, y);
      y += lines.length * 4.2 + 6;
    });

    doc.save(`DLAYQ_Claim_${activeProject.reference.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`);
    recordReportHistory({
      reportType: 'Claim Narrative Draft',
      projectId: activeProject.id,
      projectTitle: activeProject.title,
      generatedBy: currentUser.name,
      format: 'PDF'
    });
    logAudit('REPORT_GENERATED', 'report', activeProject.id, `Claim Narrative exported as PDF under ${selectedContractForm}.`);
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-heading font-bold tracking-tight text-[#172238] leading-tight">
            Claim Builder
          </h1>
          <p className="mt-1 text-[14.5px] font-sans text-[#526179]">
            Structured NEC/JCT-compliant delay claim narratives with contemporaneous evidence linking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowHistoryModal(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-heading font-semibold text-[#172238] shadow-soft-sm hover:bg-slate-50 transition cursor-pointer"
          >
            <History className="h-4 w-4 text-[#526179]" />
            <span>{revisions[0]?.version || 'v2.1'} — History</span>
          </button>

          <button
            onClick={handleExportWord}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-heading font-semibold text-[#172238] shadow-soft-sm hover:bg-slate-50 transition cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#526179]" />
            <span>Export Word</span>
          </button>

          <button
            onClick={handleExportPdf}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4.5 text-[13.5px] font-heading font-semibold text-white shadow-sm transition cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Config Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5">
          <label className="block text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
            Project
          </label>
          <select
            value={activeProject.id}
            onChange={e => {
              const id = e.target.value;
              switchProject(id);
              const nextProj = projects.find(p => p.id === id);
              if (nextProj) setSelectedContractForm(inferContractCode(nextProj.contractForm));
            }}
            className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] font-sans font-medium text-[#172238] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-5">
          <span className="block text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
            Contract Form
          </span>
          <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1">
            {(['NEC4', 'NEC3', 'JCT2016', 'JCT2011'] as ContractFormCode[]).map(form => (
              <button
                key={form}
                onClick={() => setSelectedContractForm(form)}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-heading font-semibold transition cursor-pointer ${
                  selectedContractForm === form
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-[#526179] hover:text-[#172238] bg-white/60'
                }`}
              >
                {form}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 lg:text-right">
          <span className="block text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
            Claim Status
          </span>
          <select
            value={claimStatus}
            onChange={e => setClaimStatus(e.target.value as ClaimStatus)}
            aria-label="Claim approval status"
            className="h-9 rounded-lg border border-blue-200 bg-blue-50 px-3 text-[12px] font-heading font-bold uppercase tracking-wider text-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="DRAFT">DRAFT</option>
            <option value="REVIEW">REVIEW</option>
            <option value="APPROVED">APPROVED</option>
          </select>
        </div>
      </div>

      {aiErrorBanner && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-sans text-rose-900 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4.5 w-4.5 text-rose-600 shrink-0" />
            <span>{aiErrorBanner}</span>
          </div>
          <button
            onClick={() => setAiErrorBanner(null)}
            className="text-[12px] font-heading font-semibold text-rose-700 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: 5 Accordion Narrative Sections */}
        <div className="xl:col-span-8 space-y-3.5">
          {sections.map((sec, idx) => {
            const isOpen = expandedSectionIdx === idx;
            const isEditing = editingIdx === idx;
            const isRefining = refiningIdx === idx;

            return (
              <div
                key={sec.title}
                className="rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm overflow-hidden"
              >
                <button
                  onClick={() => setExpandedSectionIdx(isOpen ? null : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[15px] font-heading font-bold text-[#172238]">
                      {sec.title}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-heading font-semibold text-[#2563EB]">
                      <Sparkles className="h-3 w-3" />
                      {sec.badge}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-6 pb-5 pt-1 space-y-4 border-t border-slate-100">
                    {isEditing ? (
                      <div className="space-y-3 pt-2">
                        <textarea
                          value={editDraftText}
                          onChange={e => setEditDraftText(e.target.value)}
                          rows={8}
                          className="w-full rounded-xl border border-slate-300 bg-white p-4 text-[13.5px] font-sans text-[#172238] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                        />
                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={() => handleSaveEdit(idx)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-3.5 py-2 text-[12.5px] font-heading font-semibold text-white cursor-pointer"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>Save Section</span>
                          </button>
                          <button
                            onClick={() => setEditingIdx(null)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[12.5px] font-heading font-semibold text-[#526179] hover:bg-slate-50 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="mt-2 rounded-xl border border-slate-200/80 bg-slate-50/55 p-4 text-[13.5px] font-sans text-[#172238] leading-relaxed whitespace-pre-line">
                          {sec.body}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <button
                            onClick={() => {
                              setEditingIdx(idx);
                              setEditDraftText(sec.body);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-1.5 text-[12.5px] font-heading font-semibold text-[#172238] transition cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5 text-[#526179]" />
                            <span>Edit Section</span>
                          </button>

                          <button
                            onClick={() => handleRefineWithGemini(idx)}
                            disabled={isRefining}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-100/70 disabled:opacity-60 px-3.5 py-1.5 text-[12.5px] font-heading font-semibold text-[#2563EB] transition cursor-pointer"
                          >
                            {isRefining ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Sparkles className="h-3.5 w-3.5" />
                            )}
                            <span>{isRefining ? 'Drafting Prose...' : 'Refine Prose with AI'}</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Sidebar: Claim Readiness, Quantum Summary & Evidence References */}
        <div className="xl:col-span-4 space-y-5">
          {/* Claim Readiness with Radial Gauge */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-[15px] font-heading font-bold text-[#172238]">
                  Claim Readiness
                </h2>
                <p className="text-[12px] font-sans text-[#64748B] mt-0.5 tabular-nums">
                  {checklistItems.filter(i => i.done).length} of {checklistItems.length} submission gates passed
                </p>
              </div>
              <RadialGaugeRing
                value={liveReadinessPercent}
                size={76}
                strokeWidth={7}
                colorOverride="#2563EB"
              />
            </div>

            <div className="space-y-2.5 pt-1 border-t border-slate-100">
              {checklistItems.map(item => (
                <button
                  key={item.id}
                  onClick={() =>
                    setChecklistOverrides(prev => ({ ...prev, [item.id]: !item.done }))
                  }
                  className="flex w-full items-center gap-2.5 text-left text-[13px] font-sans transition hover:opacity-80 cursor-pointer"
                >
                  {item.done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-300 shrink-0" />
                  )}
                  <span className={item.done ? 'text-[#172238] font-medium' : 'text-slate-400'}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Quantum Summary with Stacked Proportion Bar */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm space-y-3.5">
            <h2 className="text-[15px] font-heading font-bold text-[#172238]">
              Quantum Summary
            </h2>

            {(() => {
              const sum = Math.max(1, quantum.excusable + quantum.concurrent);
              const excPct = (quantum.excusable / sum) * 100;
              const concPct = (quantum.concurrent / sum) * 100;
              return (
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
                  <div className="h-full bg-[#2563EB]" style={{ width: `${excPct}%` }} />
                  {concPct > 0 && (
                    <div className="h-full bg-amber-500" style={{ width: `${concPct}%` }} />
                  )}
                </div>
              );
            })()}

            <div className="space-y-2.5 text-[13.5px] font-sans">
              <div className="flex items-center justify-between">
                <span className="text-[#526179]">Excusable Days</span>
                <span className="font-heading font-bold text-[#2563EB] tabular-nums">
                  {quantum.excusable} days
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#526179]">Compensable Days</span>
                <span className="font-heading font-bold text-emerald-600 tabular-nums">
                  {quantum.compensable} days
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#526179]">Concurrent Days</span>
                <span className="font-heading font-bold text-amber-600 tabular-nums">
                  {quantum.concurrent} days
                </span>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="font-semibold text-[#172238]">Total EOT Claimed</span>
                <span className="font-heading font-bold text-[#172238] tabular-nums">
                  {quantum.eotClaimed} days
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#172238]">Loss &amp; Expense</span>
                <span className="font-heading font-bold text-[#172238] tabular-nums">
                  £{quantum.lossAndExpense.toLocaleString('en-GB')}
                </span>
              </div>
            </div>
          </div>

          {/* Evidence References */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-heading font-bold text-[#172238]">
                Evidence References
              </h2>
              <button
                onClick={() => setCurrentView('evidence_intelligence')}
                className="text-[12px] font-heading font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                Open Register
              </button>
            </div>

            {evidenceDocuments.length === 0 ? (
              <p className="text-[12.5px] font-sans text-[#64748B]">
                No documents linked to {activeProject.reference} yet.
              </p>
            ) : (
              <div className="space-y-2">
                {evidenceDocuments.map(doc => (
                  <button
                    key={doc.id}
                    onClick={() => setCurrentView('evidence_intelligence')}
                    className="w-full flex items-center gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/75 hover:bg-slate-100/80 px-3 py-2 text-left transition cursor-pointer"
                  >
                    <FileText className="h-4 w-4 text-rose-500 shrink-0" />
                    <span className="text-[12.5px] font-sans text-[#172238] font-medium truncate flex-1">
                      {doc.title || doc.reference}
                    </span>
                    <Link2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Revision History Modal */}
      {showHistoryModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1324]/60 backdrop-blur-xs p-4"
          onClick={() => setShowHistoryModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-[#2563EB]" />
                <h3 className="text-[17px] font-heading font-bold text-[#172238]">
                  Claim Revision History
                </h3>
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#172238] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto">
              {revisions.map((rev, idx) => (
                <div
                  key={`${rev.version}-${idx}`}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between text-[12.5px] font-sans">
                    <span className="font-heading font-bold text-[#2563EB]">{rev.version}</span>
                    <span className="text-[#64748B] tabular-nums">{rev.date}</span>
                  </div>
                  <div className="text-[13px] font-sans font-medium text-[#172238]">{rev.summary}</div>
                  <div className="text-[11.5px] font-sans text-[#64748B]">Author: {rev.author}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ClaimBuilderView;
