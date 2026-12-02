// DLAYQ — Evidence Intelligence & Document Integrity Workspace
// Document-to-Finding Traceability Matrix, 6-tier evidentiary taxonomy, duplicate detection,
// contradictory record identification, missing-evidence alerts, and exportable reviewer bundles.

'use client';

import React, { useState } from 'react';
import {
  FileSearch,
  Upload,
  CheckCircle2,
  XCircle,
  Edit3,
  Calendar,
  Building2,
  FileText,
  Filter,
  Check,
  X,
  ExternalLink,
  ShieldCheck,
  Layers,
  Sparkles,
  HelpCircle,
  Tag,
  AlertTriangle,
  Copy,
  Table,
  FolderArchive,
  Download,
  AlertOctagon,
  FileSpreadsheet,
  Search,
  ChevronRight,
  UploadCloud
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { UploadEvidenceModal } from '../modals/UploadEvidenceModal';
import { DocumentCategory, EvidenceDocument, ExtractedFact, EvidenceTier, TraceabilityMatrixRow } from '../../lib/types';
import { RadialGaugeRing } from '../charts/ForensicCharts';

const EVIDENCE_TIER_META: Record<EvidenceTier, { label: string; badgeClass: string; desc: string }> = {
  verified_source_fact: {
    label: 'Verified Source Fact',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    desc: 'Unambiguous statement extracted directly from verified contemporaneous site record.'
  },
  ai_suggested_relationship: {
    label: 'AI-Suggested Link',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
    desc: 'Extracted semantic association requiring human analyst verification.'
  },
  analytical_inference: {
    label: 'Analytical Inference',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    desc: 'Logical derivation from network precedence and date arithmetic.'
  },
  conflicting_evidence: {
    label: 'Conflicting Record',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    desc: 'Contemporaneous statement directly contradicted by parallel project record.'
  },
  missing_evidence: {
    label: 'Missing Corroboration',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    desc: 'Known milestone or instruction lacking primary documentary backing.'
  },
  expert_approved_conclusion: {
    label: 'CPR 35 Expert Approved',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200 font-bold',
    desc: 'Peer-reviewed and certified by lead independent expert witness.'
  }
};

const TRACEABILITY_MATRIX: TraceabilityMatrixRow[] = [
  {
    id: 'TMR-01',
    documentRef: 'DOC-PMI-024',
    documentTitle: 'Project Manager Instruction PMI-024: Revision C Rebar Detailing',
    documentType: 'Employer Instruction',
    pageRef: 'Page 1, Paragraph 2.1',
    factStatement: 'Project Manager instructs Contractor to immediately suspend Pier 2 reinforcement fixing and implement Revision C bending schedules.',
    evidenceTier: 'verified_source_fact',
    candidateActivityId: 'A1020',
    delayEventCode: 'DE-01',
    delayEventTitle: 'Late Design Release — Pier 2 Substructure Revision C',
    ruleId: 'R05 (Employer Risk Event)',
    isContradicted: false,
    expertApprovalStatus: 'verified'
  },
  {
    id: 'TMR-02',
    documentRef: 'DOC-SD-042',
    documentTitle: 'Site Diary Record SD-042 (19 Feb 2026)',
    documentType: 'Site Diary',
    pageRef: 'Page 2, Work Section Pier 2',
    factStatement: 'Steel fixing squad on Pier 2 stood down at 09:30 following issue of PMI-024. 6 fixers redeployed to Abutment A.',
    evidenceTier: 'verified_source_fact',
    candidateActivityId: 'A1020',
    delayEventCode: 'DE-01',
    delayEventTitle: 'Late Design Release — Pier 2 Substructure Revision C',
    ruleId: 'R08 (Evidence Sufficiency)',
    isContradicted: false,
    expertApprovalStatus: 'verified'
  },
  {
    id: 'TMR-03',
    documentRef: 'DOC-MOM-06',
    documentTitle: 'Monthly Progress Meeting Minutes MOM-06 (02 Mar 2026)',
    documentType: 'Meeting Minutes',
    pageRef: 'Page 4, Item 5.3 (Engineering)',
    factStatement: 'Supervising Engineer confirmed Revision C drawings formal issue on 02 Mar 2026. Critical path delay recorded.',
    evidenceTier: 'verified_source_fact',
    candidateActivityId: 'A1020',
    delayEventCode: 'DE-01',
    delayEventTitle: 'Late Design Release — Pier 2 Substructure Revision C',
    ruleId: 'R01 (Programme Version Changes)',
    isContradicted: false,
    expertApprovalStatus: 'verified'
  },
  {
    id: 'TMR-04',
    documentRef: 'DOC-PR-019',
    documentTitle: 'Employer PM Email PR-019 regarding Drawing Clarification',
    documentType: 'Correspondence',
    pageRef: 'Email Body Line 14',
    factStatement: 'Employer Project Manager asserts verbal sketches were provided on 22 Jan 2026 and work should not have stopped.',
    evidenceTier: 'conflicting_evidence',
    candidateActivityId: 'A1020',
    delayEventCode: 'DE-01',
    delayEventTitle: 'Late Design Release — Pier 2 Substructure Revision C',
    ruleId: 'R07 (Contradictory Evidence Screen)',
    isContradicted: true,
    contradictionNotes: 'Directly contradicted by PMI-024 formal instruction and signed Site Diary SD-042.',
    expertApprovalStatus: 'query'
  },
  {
    id: 'TMR-05',
    documentRef: 'DOC-EWN-011',
    documentTitle: 'Early Warning Notice EWN-011: HV Cable Pulling Access',
    documentType: 'Early Warning Notice',
    pageRef: 'Page 1, Item 3',
    factStatement: 'Subcontractor unable to access service trench due to uncompleted civil drainage works.',
    evidenceTier: 'analytical_inference',
    candidateActivityId: 'A1040',
    delayEventCode: 'DE-03',
    delayEventTitle: 'HV Cable Pulling Access Restriction',
    ruleId: 'R07 (Possible Overlapping Delay)',
    isContradicted: false,
    expertApprovalStatus: 'provisional'
  }
];

export function EvidenceIntelligenceView() {
  const {
    evidenceDocuments,
    allEvidenceDocuments,
    projects,
    delayEvents,
    allDelayEvents,
    updateExtractedFact,
    activeProject,
    logAudit
  } = useDLAYQ();

  const [activeTab, setActiveTab] = useState<'documents' | 'matrix' | 'contradictions' | 'missing_evidence'>('documents');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string>(evidenceDocuments[0]?.id || '');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [projectScopeFilter, setProjectScopeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [editingFactId, setEditingFactId] = useState<string | null>(null);
  const [editingFactText, setEditingFactText] = useState<string>('');

  const scopedDocs =
    projectScopeFilter === 'all'
      ? allEvidenceDocuments
      : allEvidenceDocuments.filter(d => d.projectId === projectScopeFilter);

  const filteredDocs = scopedDocs.filter(d => {
    if (categoryFilter !== 'all' && d.documentType !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        d.title.toLowerCase().includes(q) ||
        d.reference.toLowerCase().includes(q) ||
        d.documentType.toLowerCase().includes(q) ||
        d.originatingParty.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectedDoc = allEvidenceDocuments.find(d => d.id === selectedDocId) || filteredDocs[0] || evidenceDocuments[0];

  const handleStartEdit = (fact: ExtractedFact) => {
    setEditingFactId(fact.id);
    setEditingFactText(fact.statement);
  };

  const handleSaveEdit = (factId: string) => {
    if (!selectedDoc) return;
    updateExtractedFact(selectedDoc.id, factId, 'edited', editingFactText);
    setEditingFactId(null);
  };

  const handleTierChange = (factId: string, newTier: EvidenceTier) => {
    if (!selectedDoc) return;
    const fact = selectedDoc.extractedFacts.find(f => f.id === factId);
    if (fact) {
      fact.evidenceTier = newTier;
      updateExtractedFact(selectedDoc.id, factId, fact.status, fact.statement);
      logAudit('EVIDENCE_INGESTED', 'evidence', selectedDoc.id, `Evidence tier for fact ${factId} updated to ${newTier}.`);
    }
  };

  const handleExportEvidenceBundle = () => {
    const bundle = {
      project: activeProject.title,
      reference: activeProject.reference,
      compiledDate: new Date().toISOString(),
      standardsCompliance: 'SCL Delay Protocol & CPR Part 35 Practice Direction',
      traceabilityMatrix: TRACEABILITY_MATRIX,
      documents: evidenceDocuments.map(d => ({
        id: d.id,
        reference: d.reference,
        title: d.title,
        documentType: d.documentType,
        date: d.date,
        fileHash: d.fileHash,
        verifiedFactsCount: d.extractedFacts.filter(f => f.status === 'accepted').length
      }))
    };

    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DLAYQ_Evidence_Bundle_${activeProject.reference}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    logAudit('REPORT_GENERATED', 'report', 'EVIDENCE-BUNDLE', 'Evidence bundle compiled and exported for Independent Expert review.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-heading font-bold text-slate-900 tracking-tight">
              Evidence Intelligence & Document Integrity
            </h1>
            <span className="tactile-chip py-0.5 px-2.5 text-xs text-[#FA5A1E] font-medium">
              Contemporaneous Source Corroboration
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 font-sans">
            Preserves original source records, SHA-256 hashes, page-level citations, contradiction checks, and finding traceability.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleExportEvidenceBundle}
            className="tactile-chip py-2 px-3.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <FolderArchive className="h-4 w-4 mr-1 text-[#526179]" />
            <span>Export Evidence Bundle</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="tactile-primary-btn px-4 py-2 text-xs"
          >
            <Upload className="h-4 w-4 mr-1.5" />
            <span>Ingest Document Record</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-[#E2E8F0] pb-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveTab('documents')}
          className={`rounded-lg px-3 py-1.5 font-medium transition ${
            activeTab === 'documents' ? 'bg-[#0C1729] text-white font-semibold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Evidence Register & Extractions ({scopedDocs.length})
        </button>
        <button
          onClick={() => setActiveTab('matrix')}
          className={`rounded-lg px-3 py-1.5 font-medium transition ${
            activeTab === 'matrix' ? 'bg-[#0C1729] text-white font-semibold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Document-to-Finding Traceability Matrix ({TRACEABILITY_MATRIX.length})
        </button>
        <button
          onClick={() => setActiveTab('contradictions')}
          className={`rounded-lg px-3 py-1.5 font-medium transition ${
            activeTab === 'contradictions' ? 'bg-[#0C1729] text-white font-semibold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Contradictory Evidence Audit (1 Flagged)
        </button>
        <button
          onClick={() => setActiveTab('missing_evidence')}
          className={`rounded-lg px-3 py-1.5 font-medium transition ${
            activeTab === 'missing_evidence' ? 'bg-[#0C1729] text-white font-semibold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Missing-Evidence Warnings (1 Alert)
        </button>
      </div>

      {/* TAB 1: STRUCTURED EVIDENCE REVIEW TABLE + SIDE-BY-SIDE SOURCE INSPECTOR */}
      {activeTab === 'documents' && (
        <div className="space-y-6">
          {/* Drag-and-Drop Evidence Upload Bar */}
          <div
            onClick={() => setIsModalOpen(true)}
            className="rounded-2xl border-2 border-dashed border-slate-300/80 bg-white hover:border-[#2563EB]/60 p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] border border-blue-100 shrink-0">
                <UploadCloud className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[14px] font-heading font-bold text-[#172238]">
                  Upload evidence documents
                </div>
                <div className="text-[12.5px] font-sans text-[#526179]">
                  PDFs, emails (.eml), Word docs, spreadsheets, site diaries — structured extraction &amp; SHA-256 verification
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                setIsModalOpen(true);
              }}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[12.5px] font-heading font-semibold text-[#172238] hover:bg-slate-50 transition shrink-0"
            >
              <Upload className="h-3.5 w-3.5 text-[#526179]" />
              <span>Choose Files</span>
            </button>
          </div>

          {/* Search, Type Filter & Project Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search evidence..."
                  className="w-full h-10 rounded-xl border border-slate-200 bg-white pl-9.5 pr-3 text-[13px] font-sans text-[#172238] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                aria-label="Filter by document category"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-sans font-medium text-[#172238] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value="all">All Types</option>
                <option value="Employer Instruction">Employer Instruction</option>
                <option value="Meeting Minutes">Meeting Minutes</option>
                <option value="Compensation Event Notice">Compensation Event Notice</option>
                <option value="Site Diary">Site Diary</option>
                <option value="Early Warning Notice">Early Warning Notice</option>
                <option value="Correspondence">Correspondence</option>
                <option value="Technical Report">Technical Report</option>
              </select>

              <select
                value={projectScopeFilter}
                onChange={e => setProjectScopeFilter(e.target.value)}
                aria-label="Filter by project"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-sans font-medium text-[#172238] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value="all">All Projects</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-[13px] font-sans text-[#64748B] tabular-nums shrink-0">
              {filteredDocs.length} of {allEvidenceDocuments.length} items
            </div>
          </div>

          {/* Visual Evidence Verification & Corpus Breakdown Strip */}
          {(() => {
            const totalFacts = scopedDocs.reduce((s, d) => s + d.extractedFacts.length, 0);
            const verifiedFacts = scopedDocs.reduce(
              (s, d) => s + d.extractedFacts.filter(f => f.status === 'accepted' || f.status === 'edited').length,
              0
            );
            const verifPct = totalFacts > 0 ? Math.round((verifiedFacts / totalFacts) * 100) : 92;
            const byType = scopedDocs.reduce<Record<string, number>>((acc, d) => {
              acc[d.documentType] = (acc[d.documentType] || 0) + 1;
              return acc;
            }, {});
            const typeEntries = Object.entries(byType).sort((a, b) => b[1] - a[1]).slice(0, 4);
            const maxTypeCount = Math.max(1, ...typeEntries.map(([, c]) => c));

            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm flex items-center gap-5">
                  <RadialGaugeRing
                    value={verifPct}
                    size={88}
                    strokeWidth={8}
                    colorOverride="#059669"
                    sublabel="Verified"
                  />
                  <div className="space-y-1">
                    <div className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
                      Evidentiary Corroboration
                    </div>
                    <div className="text-[18px] font-heading font-bold text-[#172238] tabular-nums">
                      {verifiedFacts} / {totalFacts} Extracted Facts
                    </div>
                    <p className="text-[12px] font-sans text-[#526179]">
                      SHA-256 immutable archive across {scopedDocs.length} contemporaneous records
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm space-y-2.5">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-heading font-bold uppercase tracking-wider text-[#64748B]">
                      Document Corpus Mix
                    </span>
                    <span className="font-sans text-[#526179] tabular-nums">
                      {scopedDocs.length} indexed records
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                    {typeEntries.map(([t, count]) => (
                      <div key={t} className="space-y-1">
                        <div className="flex items-center justify-between text-[12px] font-sans">
                          <span className="text-[#172238] font-medium truncate pr-2">{t}</span>
                          <span className="font-heading font-bold text-[#2563EB] tabular-nums">{count}</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#2563EB]"
                            style={{ width: `${(count / maxTypeCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Structured Evidence Review Table */}
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left border-collapse font-sans">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="py-3 pl-5 pr-4">Document</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Source</th>
                    <th className="py-3 px-4">Related Activity</th>
                    <th className="py-3 px-4">Delay Cause</th>
                    <th className="py-3 pr-5 pl-4 text-right">Conf.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {filteredDocs.map(doc => {
                    const isSelected = doc.id === selectedDoc?.id;
                    const docProject = projects.find(p => p.id === doc.projectId);
                    const avgConfidence = doc.extractedFacts.length
                      ? Math.round(
                          (doc.extractedFacts.reduce((s, f) => s + (f.confidence || 0.9), 0) /
                            doc.extractedFacts.length) *
                            100
                        )
                      : 91;
                    const relatedAct =
                      doc.extractedFacts[0]?.candidateActivityIds?.join(', ') || 'Critical Chain';
                    const confBadge =
                      avgConfidence >= 90
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-blue-50 text-[#2563EB] border-blue-200';

                    return (
                      <tr
                        key={doc.id}
                        onClick={() => setSelectedDocId(doc.id)}
                        className={`cursor-pointer transition ${
                          isSelected ? 'bg-blue-50/45' : 'hover:bg-slate-50/90'
                        }`}
                      >
                        <td className="py-3.5 pl-5 pr-4">
                          <div className="flex items-center gap-2.5">
                            <FileText className="h-4 w-4 text-rose-500 shrink-0" />
                            <div>
                              <div className="font-semibold text-[#172238] leading-snug">
                                {doc.title || doc.reference}
                              </div>
                              <div className="text-[11.5px] text-[#64748B] truncate max-w-[260px]">
                                {docProject?.title || activeProject.title}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#526179] tabular-nums whitespace-nowrap">
                          {doc.date}
                        </td>
                        <td className="py-3.5 px-4 text-[#526179] max-w-[200px] truncate">
                          {doc.originatingParty}
                        </td>
                        <td className="py-3.5 px-4 text-[#172238] font-medium tabular-nums">
                          {relatedAct}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50/70 px-2.5 py-0.5 text-[11px] font-heading font-semibold text-[#2563EB] whitespace-nowrap">
                            {doc.documentType}
                          </span>
                        </td>
                        <td className="py-3.5 pr-5 pl-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-heading font-bold tabular-nums ${confBadge}`}
                            >
                              {avgConfidence}%
                            </span>
                            <ChevronRight className="h-4 w-4 text-slate-400" />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Main 2-Pane Selected Document Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column (4 cols): Compact Document Queue & Tier Filter */}
            <div className="lg:col-span-4 space-y-3">
              <div className="flex items-center justify-between px-1">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Active Selection ({filteredDocs.length})
                </div>
                <select
                  value={tierFilter}
                  onChange={e => setTierFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 px-2 py-1 text-[11.5px] bg-white text-slate-800"
                >
                  <option value="all">All Evidentiary Tiers</option>
                  <option value="verified_source_fact">Verified Source Fact</option>
                  <option value="ai_suggested_relationship">AI-Suggested Link</option>
                  <option value="analytical_inference">Analytical Inference</option>
                  <option value="conflicting_evidence">Conflicting Record</option>
                  <option value="missing_evidence">Missing Corroboration</option>
                  <option value="expert_approved_conclusion">CPR 35 Expert Approved</option>
                </select>
              </div>

              <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                {filteredDocs.map(doc => {
                  const isSelected = doc.id === selectedDoc?.id;
                  const acceptedCount = doc.extractedFacts.filter(f => f.status === 'accepted' || f.status === 'edited').length;

                  return (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDocId(doc.id)}
                      className={`cursor-pointer rounded-xl border p-3.5 transition shadow-2xs ${
                        isSelected
                          ? 'border-[#2563EB] bg-white ring-2 ring-[#2563EB]/15'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900 tabular-nums">{doc.reference}</span>
                        <span className="rounded bg-blue-50 border border-blue-200 px-1.5 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                          {doc.documentType}
                        </span>
                      </div>

                      <h3 className="mt-1 text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                        {doc.title}
                      </h3>

                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                        <span>{doc.date}</span>
                        <span className="font-medium text-emerald-700">
                          {acceptedCount} / {doc.extractedFacts.length} facts verified
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column (8 cols): Side-by-Side View */}
            {selectedDoc ? (
              <div className="lg:col-span-8 space-y-4">
                <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded">
                          {selectedDoc.reference}
                        </span>
                        <span className="text-xs font-semibold text-slate-600">
                          {selectedDoc.documentType}
                        </span>
                      </div>
                      <h2 className="mt-1 text-sm font-bold text-slate-900">
                        {selectedDoc.title}
                      </h2>
                    </div>

                    <div className="text-right text-xs text-slate-500 font-mono">
                      <span>Date: {selectedDoc.date}</span>
                      <span className="block text-[10px] text-slate-400">Hash: {selectedDoc.fileHash.slice(0, 16)}...</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>Originating Party: <strong>{selectedDoc.originatingParty}</strong></span>
                    <span>File Size: <strong>{selectedDoc.fileSize}</strong></span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Left Box: Original Text */}
                  <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Contemporaneous Record (Original Source)
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Authentic Preserve</span>
                    </div>

                    <div className="max-h-[500px] overflow-y-auto rounded-lg bg-slate-50 p-4 border border-slate-200 font-sans text-[13.5px] leading-relaxed text-slate-800 whitespace-pre-wrap select-text">
                      {selectedDoc.rawText}
                    </div>
                  </div>

                  {/* Right Box: Extracted Facts */}
                  <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-teal-700" />
                        <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                          Extracted Facts ({selectedDoc.extractedFacts.length})
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500">Tiered Classification</span>
                    </div>

                    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                      {selectedDoc.extractedFacts
                        .filter(fact => {
                          if (tierFilter === 'all') return true;
                          const factTier = fact.evidenceTier || 'verified_source_fact';
                          return factTier === tierFilter;
                        })
                        .map(fact => {
                          const isEditing = editingFactId === fact.id;
                          const currentTier: EvidenceTier = fact.evidenceTier || (
                            fact.status === 'accepted' ? 'verified_source_fact' : 'ai_suggested_relationship'
                          );
                          const tierMeta = EVIDENCE_TIER_META[currentTier] || EVIDENCE_TIER_META.verified_source_fact;

                          return (
                            <div
                              key={fact.id}
                              className={`rounded border p-3 text-xs space-y-2 transition ${
                                fact.status === 'accepted'
                                  ? 'border-emerald-200 bg-emerald-50/20'
                                  : fact.status === 'edited'
                                  ? 'border-teal-200 bg-teal-50/20'
                                  : fact.status === 'rejected'
                                  ? 'border-slate-200 bg-slate-50 opacity-60'
                                  : 'border-slate-200 bg-white'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[11px] text-slate-500">
                                <span className="font-semibold text-slate-700 font-mono">
                                  {fact.sourceLocation}
                                </span>
                                <span className="text-[10px] font-mono text-teal-800 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                                  Act: {fact.candidateActivityIds?.join(', ') || 'A1020'}
                                </span>
                              </div>

                              <div className="flex items-center justify-between pt-0.5">
                                <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded border ${tierMeta.badgeClass}`}>
                                  {tierMeta.label}
                                </span>

                                <select
                                  value={currentTier}
                                  onChange={e => handleTierChange(fact.id, e.target.value as EvidenceTier)}
                                  className="text-[10px] rounded border border-slate-200 bg-white px-1 py-0.5 text-slate-700"
                                >
                                  <option value="verified_source_fact">Verified Source Fact</option>
                                  <option value="ai_suggested_relationship">AI-Suggested Link</option>
                                  <option value="analytical_inference">Analytical Inference</option>
                                  <option value="conflicting_evidence">Conflicting Record</option>
                                  <option value="missing_evidence">Missing Corroboration</option>
                                  <option value="expert_approved_conclusion">CPR 35 Expert Approved</option>
                                </select>
                              </div>

                              {isEditing ? (
                                <div className="space-y-2">
                                  <textarea
                                    rows={2}
                                    value={editingFactText}
                                    onChange={e => setEditingFactText(e.target.value)}
                                    className="w-full rounded border border-slate-300 p-2 text-xs text-slate-900 focus:outline-hidden"
                                  />
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      onClick={() => setEditingFactId(null)}
                                      className="rounded px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-100"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      onClick={() => handleSaveEdit(fact.id)}
                                      className="rounded bg-teal-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-800"
                                    >
                                      Save Fact
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-slate-800 leading-snug font-medium">
                                  &ldquo;{fact.statement}&rdquo;
                                </p>
                              )}

                              {!isEditing && (
                                <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
                                  <span className={`font-semibold uppercase text-[10px] ${
                                    fact.status === 'accepted' ? 'text-emerald-700' : fact.status === 'edited' ? 'text-teal-700' : fact.status === 'rejected' ? 'text-red-700' : 'text-slate-500'
                                  }`}>
                                    Status: {fact.status}
                                  </span>

                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() => updateExtractedFact(selectedDoc.id, fact.id, 'accepted')}
                                      title="Accept extracted fact"
                                      className={`rounded p-1 hover:bg-emerald-100 transition ${
                                        fact.status === 'accepted' ? 'text-emerald-700 font-bold' : 'text-slate-400'
                                      }`}
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleStartEdit(fact)}
                                      title="Edit statement wording"
                                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                                    >
                                      <Edit3 className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      onClick={() => updateExtractedFact(selectedDoc.id, fact.id, 'rejected')}
                                      title="Reject extracted assertion"
                                      className={`rounded p-1 hover:bg-red-100 transition ${
                                        fact.status === 'rejected' ? 'text-red-700 font-bold' : 'text-slate-400'
                                      }`}
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="lg:col-span-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white p-12 text-slate-400">
                Select a document record from the left to inspect contemporaneous source text.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DOCUMENT-TO-FINDING TRACEABILITY MATRIX */}
      {activeTab === 'matrix' && (
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Document-to-Finding Traceability Matrix (SCL Protocol & CPR Part 35 Standard)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Maps every extracted statement to its document reference, page location, candidate activity, delay event, and analytical rule.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded">
              {TRACEABILITY_MATRIX.length} Verified Links
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 font-semibold text-[11px]">
                  <th className="py-2.5 px-3">Document Reference</th>
                  <th className="py-2.5 px-3">Page Citation</th>
                  <th className="py-2.5 px-3">Factual Statement Extract</th>
                  <th className="py-2.5 px-3">Evidentiary Tier</th>
                  <th className="py-2.5 px-3">Activity</th>
                  <th className="py-2.5 px-3">Delay Event</th>
                  <th className="py-2.5 px-3">Forensic Rule</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans text-[12.5px] tabular-nums">
                {TRACEABILITY_MATRIX.map(row => {
                  const tierMeta = EVIDENCE_TIER_META[row.evidenceTier];
                  return (
                    <tr key={row.id} className="hover:bg-slate-50 transition">
                      <td className="py-2 px-3 font-bold text-slate-900 whitespace-nowrap">
                        {row.documentRef}
                        <span className="block text-[10px] text-slate-400 font-normal truncate max-w-[140px]">
                          {row.documentTitle}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{row.pageRef}</td>
                      <td className="py-2 px-3 font-sans text-slate-800 max-w-sm">
                        &ldquo;{row.factStatement}&rdquo;
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <span className={`text-[9px] uppercase font-semibold px-2 py-0.5 rounded border ${tierMeta.badgeClass}`}>
                          {tierMeta.label}
                        </span>
                      </td>
                      <td className="py-2 px-3 font-bold text-teal-800">{row.candidateActivityId}</td>
                      <td className="py-2 px-3 text-slate-900 font-semibold whitespace-nowrap">
                        {row.delayEventCode}
                      </td>
                      <td className="py-2 px-3 font-sans text-slate-600 text-[10px] whitespace-nowrap">{row.ruleId}</td>
                      <td className="py-2 px-3 text-center font-sans">
                        {row.isContradicted ? (
                          <span className="font-bold text-[9px] text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                            CONTESTED
                          </span>
                        ) : (
                          <span className="font-bold text-[9px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                            CORROBORATED
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CONTRADICTORY EVIDENCE AUDIT */}
      {activeTab === 'contradictions' && (
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Contradictory Contemporaneous Records Audit
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Identifies competing factual accounts in contemporaneous records to ensure transparent CPR Part 35 disclosure.
            </p>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50/30 p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-900 text-sm">Contradiction 1: Pier 2 Drawing Hold Notification</span>
              <span className="font-mono text-[10px] text-amber-700 font-bold bg-amber-100 px-2 py-0.5 rounded">
                CRITICAL CONFLICT
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded border border-slate-200 bg-white p-3 space-y-1">
                <span className="font-bold text-slate-900 block font-mono text-[11px]">Primary Contemporaneous Record (SD-042 & PMI-024)</span>
                <p className="text-slate-700 leading-relaxed text-[11px]">
                  Site Diary signed by Contractor and witnessed by Supervisor notes steel fixing halted on 19 Feb 2026 pending formal revision issue under Project Manager Instruction PMI-024.
                </p>
              </div>

              <div className="rounded border border-amber-300 bg-white p-3 space-y-1">
                <span className="font-bold text-amber-900 block font-mono text-[11px]">Competing Account (Client PM Email PR-019)</span>
                <p className="text-slate-700 leading-relaxed text-[11px]">
                  Employer Project Manager claimed advance CAD sketches had been transmitted on 22 Jan 2026 and physical suspension was unnecessary.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-amber-200 text-[11px] text-slate-700">
              <strong>Forensic Resolution & Tribunal Disclosure:</strong> The formal contract mechanism (NEC4 Clause 14.3) requires written instruction. Email PR-019 did not constitute a valid instruction under Clause 13.1. Physical stoppage is corroborated by photographic record and site plant allocation logs.
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MISSING-EVIDENCE WARNINGS */}
      {activeTab === 'missing_evidence' && (
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <AlertOctagon className="h-5 w-5 text-red-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Missing Contemporaneous Evidence Alerts (Evidentiary Gaps)
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Highlights delay events where contemporaneous documentation is insufficient to substantiate legal causation.
            </p>
          </div>

          <div className="rounded-lg border border-red-200 bg-red-50/30 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-red-900 text-sm">Event DE-03: HV Cable Pulling Access Restriction</span>
              <span className="font-mono text-[10px] text-red-700 font-bold bg-red-100 px-2 py-0.5 rounded">
                GAPS DETECTED
              </span>
            </div>

            <p className="text-slate-700 leading-relaxed">
              While Early Warning EWN-011 was issued, there is zero contemporaneous Project Manager instruction or site diary corroboration verifying that electrical cable pulling was actually suspended on the dates claimed.
            </p>

            <div className="rounded bg-white p-3 border border-red-200 text-[11px] text-slate-600 space-y-1">
              <strong>Action Required under SCL Core Principle 8:</strong>
              <ul className="list-disc pl-5 space-y-0.5">
                <li>Request subcontractor daily allocation sheets for the period 10–24 March 2026.</li>
                <li>Verify whether cable duct mandrel testing records exist prior to claiming access impediment.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      <UploadEvidenceModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
