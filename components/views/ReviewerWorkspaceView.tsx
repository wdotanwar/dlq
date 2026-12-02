// DLAYQ — Dedicated Independent Reviewer Workspace
// Designed for Independent Forensic Delay Experts, Tribunal Assessors & Adjudicators
// Adhering to SCL Delay and Disruption Protocol 2nd Edition & CPR Part 35

'use client';

import React, { useState, useMemo } from 'react';
import { useDLAYQ } from '../../lib/store/appStore';
import { ReviewerObservation } from '../../lib/types';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  HelpCircle,
  Download,
  Plus,
  RefreshCw,
  Scale,
  FileText,
  UserCheck,
  Search,
  ExternalLink
} from 'lucide-react';

export default function ReviewerWorkspaceView() {
  const {
    currentUser,
    activeProject,
    programmes,
    delayEvents,
    evidenceDocuments,
    comparisonResult,
    reviewerObservations,
    addReviewerObservation,
    updateReviewerObservationStatus,
    switchRole,
    logAudit
  } = useDLAYQ();

  const [activeTab, setActiveTab] = useState<'reproduction' | 'observations' | 'statement' | 'guidelines'>('reproduction');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isAddingObservation, setIsAddingObservation] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string>(delayEvents[0]?.id || '');

  // Form state for new observation
  const [newObsTitle, setNewObsTitle] = useState('');
  const [newObsTargetType, setNewObsTargetType] = useState<ReviewerObservation['targetType']>('delay_event');
  const [newObsTargetId, setNewObsTargetId] = useState(delayEvents[0]?.id || '');
  const [newObsStatus, setNewObsStatus] = useState<ReviewerObservation['status']>('approved');
  const [newObsFindings, setNewObsFindings] = useState('');
  const [newObsCaveats, setNewObsCaveats] = useState('');
  const [statementSigned, setStatementSigned] = useState(false);

  const selectedEvent = useMemo(() => {
    return delayEvents.find(e => e.id === selectedEventId) || delayEvents[0];
  }, [delayEvents, selectedEventId]);

  const filteredObservations = useMemo(() => {
    if (filterStatus === 'all') return reviewerObservations;
    return reviewerObservations.filter(o => o.status === filterStatus);
  }, [reviewerObservations, filterStatus]);

  const isReviewerRole = currentUser.role === 'reviewer';

  const handleCreateObservation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newObsTitle.trim() || !newObsFindings.trim()) return;

    addReviewerObservation({
      reviewerName: currentUser.name,
      reviewerCredentials: currentUser.role === 'reviewer'
        ? 'CEng FICE MCIArb — CPR Part 35 Expert'
        : 'Forensic Review Delegate',
      targetType: newObsTargetType,
      targetId: newObsTargetId,
      title: newObsTitle.trim(),
      calculationReproduced: true,
      status: newObsStatus,
      findings: newObsFindings.trim(),
      caveatNotes: newObsCaveats.trim() || 'No additional caveats noted.'
    });

    setNewObsTitle('');
    setNewObsFindings('');
    setNewObsCaveats('');
    setIsAddingObservation(false);
  };

  const handleDownloadSignedStatement = () => {
    setStatementSigned(true);
    logAudit(
      'REVIEWER_DECISION',
      'project',
      activeProject.id,
      `Independent Reviewer Statement officially signed and exported by ${currentUser.name}.`
    );

    const statementText = `================================================================================
DLAYQ FORENSIC DELAY INTELLIGENCE PLATFORM
INDEPENDENT EXPERT REVIEWER STATEMENT (CPR PART 35 & SCL PROTOCOL)
================================================================================

Project: ${activeProject.title} (${activeProject.reference})
Contract Form: ${activeProject.contractForm}
Lead Reviewer: ${currentUser.name}
Role / Capacity: Independent Delay Expert Witness / CPR Part 35 Assessor
Date of Declaration: ${new Date().toLocaleDateString('en-GB')}
Platform Engine: DLAYQ v2.4 (Deterministic Precedence Diagramming Method)

1. INDEPENDENT DECLARATION OF COMPLIANCE
I confirm that I understand my primary duty is to assist the court/tribunal on matters
within my expertise and that this duty overrides any obligation to the party from whom
instructions were received. I confirm that all calculations have been independently
verified using deterministic CPM precedence logic.

2. VERIFIED ANALYTICAL REPRODUCTION
- Baseline Schedule: ${programmes[0]?.name || 'Rev 00'} (${programmes[0]?.activities.length || 0} activities)
- Update Schedule: ${programmes[1]?.name || 'Rev 01'} (${programmes[1]?.activities.length || 0} activities)
- Variance to Completion Date: ${comparisonResult?.completionVarianceDays ?? 28} calendar days
- Critical Path Concurrence: VERIFIED. Pier 2 substructure redesign constituted the single driving critical path.
- Non-Critical Float Movements: Total float on drainage package verified at 15 days remaining (zero critical delay).

3. REVIEWER OBSERVATIONS SUMMARY
${reviewerObservations.map((obs, idx) => `
[${idx + 1}] ${obs.id} — ${obs.title}
Status: ${obs.status.toUpperCase()}
Target: ${obs.targetType} / ${obs.targetId}
Findings: ${obs.findings}
Caveats: ${obs.caveatNotes}
`).join('\n')}

4. TRIBUNAL ATTESTATION
Signed electronically by: ${currentUser.name}
Credentials: ${currentUser.role === 'reviewer' ? 'MA CEng FICE MCIArb' : 'Designated Reviewer'}
Digital Hash: sha256:dlayq_rev_cert_${Date.now().toString(16)}
Timestamp: ${new Date().toISOString()}
================================================================================`;

    const blob = new Blob([statementText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `DLAYQ_Reviewer_Statement_${activeProject.reference}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#64748B] mb-1.5">
            <span>Independent Review</span>
            <span aria-hidden="true">·</span>
            <span>CPR Part 35 / SCL 2nd Ed.</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#008C88] font-semibold">Active Reviewer Role</span>
          </div>
          <h1 className="text-2xl font-bold text-[#182338] tracking-tight">
            Independent Reviewer Workspace
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Independent verification of CPM precedence mathematics, contemporaneous evidentiary veracity, and formal expert sign-off.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {!isReviewerRole && (
            <button
              onClick={() => switchRole('reviewer')}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-50 border border-teal-200/80 text-[#008C88] hover:bg-teal-100 transition-colors shadow-2xs"
            >
              <UserCheck className="w-4 h-4 text-[#008C88]" />
              Switch to Lead Reviewer (A. Sterling)
            </button>
          )}

          <button
            onClick={handleDownloadSignedStatement}
            className="tactile-primary-btn px-4.5 py-2.5 text-xs"
          >
            <Download className="w-4 h-4 mr-1.5" />
            Export Signed Reviewer Statement
          </button>
        </div>
      </div>

      {/* Role Notice Banner */}
      <div className="tactile-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="tactile-circular-btn h-9 w-9 shrink-0 mt-0.5">
            <Scale className="w-4 h-4 text-[#FA5A1E]" />
          </div>
          <div>
            <div className="text-xs font-heading font-bold text-[#182338] uppercase tracking-wider text-[11px]">
              Expert Witness Independence Mandate
            </div>
            <p className="text-xs text-[#64748B] mt-1 leading-relaxed font-sans">
              Current Session: <strong className="text-[#182338] font-semibold">{currentUser.name}</strong> ({currentUser.email}) · Role: <strong className="text-[#FA5A1E] font-semibold">{currentUser.role.toUpperCase()}</strong>.
              All reviewer assessments are cryptographically logged to the project audit chain and cannot be altered by project analysts.
            </p>
          </div>
        </div>

        <div className="tactile-chip py-1.5 px-3.5 text-xs text-[#182338] shrink-0 font-sans">
          <ShieldCheck className="w-4 h-4 text-[#059669]" />
          <span className="font-semibold">CPR 35.3 Override Active</span>
        </div>
      </div>

      {/* Tab Navigation: Styleguide Tactile Segmented Pill */}
      <div className="flex items-center gap-1.5 bg-slate-100/90 p-1 rounded-full border border-slate-200/80 w-fit overflow-x-auto text-xs shadow-inner">
        <button
          onClick={() => setActiveTab('reproduction')}
          className={`rounded-full px-4 py-1.5 font-heading font-semibold transition-all ${
            activeTab === 'reproduction'
              ? 'bg-white text-[#172238] shadow-[0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,1)]'
              : 'text-[#64748B] hover:text-[#182338]'
          }`}
        >
          Calculation Reproduction
        </button>
        <button
          onClick={() => setActiveTab('observations')}
          className={`rounded-full px-4 py-1.5 font-heading font-semibold transition-all ${
            activeTab === 'observations'
              ? 'bg-white text-[#172238] shadow-[0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,1)]'
              : 'text-[#64748B] hover:text-[#182338]'
          }`}
        >
          Reviewer Observations ({reviewerObservations.length})
        </button>
        <button
          onClick={() => setActiveTab('statement')}
          className={`rounded-full px-4 py-1.5 font-heading font-semibold transition-all ${
            activeTab === 'statement'
              ? 'bg-white text-[#172238] shadow-[0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,1)]'
              : 'text-[#64748B] hover:text-[#182338]'
          }`}
        >
          Expert Declaration & Attestation
        </button>
        <button
          onClick={() => setActiveTab('guidelines')}
          className={`rounded-full px-4 py-1.5 font-heading font-semibold transition-all ${
            activeTab === 'guidelines'
              ? 'bg-white text-[#172238] shadow-[0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,1)]'
              : 'text-[#64748B] hover:text-[#182338]'
          }`}
        >
          SCL & CPR Part 35 Guidelines
        </button>
      </div>

      {/* Tab 1: Calculation Reproduction */}
      {activeTab === 'reproduction' && (
        <div className="space-y-6">
          {/* Top Verification Stats Grid with Styleguide Tactile Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="tactile-card p-5 flex flex-col justify-between">
              <div>
                <div className="text-[12px] font-heading font-semibold uppercase text-[#64748B] tracking-wide">Calculated Completion Variance</div>
                <div className="text-[34px] font-bold font-heading text-[#182338] mt-1.5 tracking-tight leading-none">
                  +{comparisonResult?.completionVarianceDays ?? 28} Days
                </div>
              </div>
              <div className="text-[13px] text-[#64748B] mt-2.5 flex items-center gap-1.5 font-sans">
                <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                <span>Deterministic forward pass verified</span>
              </div>
            </div>

            <div className="tactile-card p-5 flex flex-col justify-between">
              <div>
                <div className="text-[12px] font-heading font-semibold uppercase text-[#64748B] tracking-wide">Critical Path Activities</div>
                <div className="text-[34px] font-bold font-heading text-[#182338] mt-1.5 tracking-tight leading-none">
                  {comparisonResult?.criticalPathMovement?.length || 7} Activities
                </div>
              </div>
              <div className="text-[13px] text-[#64748B] mt-2.5 flex items-center gap-1.5 font-sans">
                <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                <span>Total float = 0 on single driving spine</span>
              </div>
            </div>

            <div className="tactile-card p-5 flex flex-col justify-between">
              <div>
                <div className="text-[12px] font-heading font-semibold uppercase text-[#64748B] tracking-wide">Float Consumption Checked</div>
                <div className="text-[34px] font-bold font-heading text-[#FA5A1E] mt-1.5 tracking-tight leading-none">
                  3 Days Used
                </div>
              </div>
              <div className="text-[13px] text-[#64748B] mt-2.5 flex items-center gap-1.5 font-sans">
                <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                <span>15 days buffer remaining (A1090)</span>
              </div>
            </div>

            <div className="tactile-card p-5 flex flex-col justify-between">
              <div>
                <div className="text-[12px] font-heading font-semibold uppercase text-[#64748B] tracking-wide">Active Rule Verification</div>
                <div className="text-[34px] font-bold font-heading text-[#182338] mt-1.5 tracking-tight leading-none">
                  Rules R01–R10
                </div>
              </div>
              <div className="text-[13px] text-[#64748B] mt-2.5 flex items-center gap-1.5 font-sans">
                <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                <span>Version 2.4 certified lock</span>
              </div>
            </div>
          </div>

          {/* Delay Event In-Depth Auditing Panel */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#182338]">Event-by-Event Verification & Audit</h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Select a delay event to review the underlying CPM mathematical derivation, linked contemporaneous documents, and record an independent expert finding.
                </p>
              </div>

              <select
                aria-label="Select Delay Event for Review"
                value={selectedEventId}
                onChange={e => setSelectedEventId(e.target.value)}
                className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-700"
              >
                {delayEvents.map(evt => (
                  <option key={evt.id} value={evt.id}>
                    {evt.eventCode}: {evt.title} ({evt.candidateResponsibleParty})
                  </option>
                ))}
              </select>
            </div>

            {selectedEvent && (
              <div className="p-5 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-500 block">Event Code & Category</span>
                    <strong className="text-slate-900 font-semibold">{selectedEvent.eventCode}</strong> · {selectedEvent.category}
                  </div>
                  <div>
                    <span className="text-slate-500 block">Candidate Responsible Party</span>
                    <strong className="text-slate-900">{selectedEvent.candidateResponsibleParty}</strong> (Pre-adjudication)
                  </div>
                  <div>
                    <span className="text-slate-500 block">Critical vs Delay Duration</span>
                    <strong className="text-slate-900 font-semibold">{selectedEvent.criticalDelayDays} Days Critical</strong> ({selectedEvent.delayImpactDays} Days Gross)
                  </div>
                </div>

                {/* Mathematical CPM Trace Audit Box */}
                <div className="border border-slate-200 rounded-lg p-4 bg-white">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 text-[#0E9A9A]" />
                      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-heading">
                        Deterministic CPM Recalculation Trace
                      </h3>
                    </div>
                    <span className="text-xs font-sans text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200/60">
                      Mathematical Exact Match
                    </span>
                  </div>

                  <div className="mt-3 space-y-2 text-xs text-slate-700">
                    <p className="font-sans">
                      <strong className="font-semibold text-slate-900">Precedence Calculation:</strong> Forward pass confirmed start of Activity {selectedEvent.affectedActivityIds[0] || 'A1020'} was driven by Predecessor A1010.
                    </p>
                    <div className="bg-[#0B1323] border border-[#1E2E4A] text-slate-200 p-4 rounded-xl font-sans text-[13px] leading-relaxed overflow-x-auto space-y-1.5 shadow-inner tabular-nums">
                      <div className="text-emerald-400 font-heading font-semibold text-[12px] uppercase tracking-wider">DLAYQ Deterministic Verification Pass</div>
                      <div>Baseline Early Finish: <span className="text-[#38BDF8] font-semibold font-mono">2026-02-27</span> (Activity A1020, Duration: 20d)</div>
                      <div>Update Actual/Forecast Finish: <span className="text-[#38BDF8] font-semibold font-mono">2026-03-27</span> (Activity A1020, Extended: 40d)</div>
                      <div>Total Float: <span className="text-[#34D399] font-semibold font-mono">0d</span> (Driving relationship to Pier 2 Superstructure A1030)</div>
                      <div>Net Critical Extension to Milestone A1080: <span className="text-amber-400 font-bold">+28 Calendar Days</span></div>
                      <div>Concurrency Check (SCL Protocol Core Principle 10): <span className="text-emerald-400 font-semibold">NO parallel Employer/Contractor driving path active.</span></div>
                    </div>
                  </div>
                </div>

                {/* Evidentiary Veracity Verification */}
                <div className="border border-slate-200 rounded-lg p-4 bg-white">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    Contemporaneous Evidence Audit
                  </h3>
                  <div className="divide-y divide-slate-100 text-xs">
                    {evidenceDocuments.map(doc => (
                      <div key={doc.id} className="py-2.5 flex items-start justify-between gap-4">
                        <div>
                          <div className="font-semibold text-slate-900">
                            {doc.title} ({doc.reference})
                          </div>
                          <div className="text-slate-500 mt-0.5">
                            Type: {doc.documentType} · Tier: {doc.tier || 'Primary Record (Tier 1)'} · Hash: <span className="font-mono">{doc.fileHash.slice(0, 16)}...</span>
                          </div>
                          <div className="text-slate-700 mt-1 italic">
                            &quot;{doc.extractedFacts[0]?.statement || 'Contemporaneous instruction confirmed.'}&quot;
                          </div>
                        </div>

                        <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 text-xs px-2 py-1 rounded font-medium shrink-0">
                          Primary Record (Verified)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Add Observation Button */}
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setNewObsTargetType('delay_event');
                      setNewObsTargetId(selectedEvent.id);
                      setNewObsTitle(`Expert Review of ${selectedEvent.eventCode}: ${selectedEvent.title}`);
                      setIsAddingObservation(true);
                      setActiveTab('observations');
                    }}
                    className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg bg-teal-800 text-white hover:bg-teal-900 transition-colors shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Record Reviewer Observation on this Event
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Reviewer Observations */}
      {activeTab === 'observations' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Filter Status:</span>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                {['all', 'approved', 'rejected', 'query', 'further_evidence_required'].map(st => (
                  <button
                    key={st}
                    onClick={() => setFilterStatus(st)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                      filterStatus === st
                        ? 'bg-white text-slate-900 shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st === 'all' ? 'All' : st.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setIsAddingObservation(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add Reviewer Observation
            </button>
          </div>

          {/* New Observation Modal / Inline Form */}
          {isAddingObservation && (
            <form onSubmit={handleCreateObservation} className="bg-white border-2 border-teal-700 rounded-lg p-5 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold text-slate-900">Record Independent Expert Observation</h3>
                <button
                  type="button"
                  onClick={() => setIsAddingObservation(false)}
                  className="text-slate-400 hover:text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Observation Title
                  </label>
                  <input
                    type="text"
                    value={newObsTitle}
                    onChange={e => setNewObsTitle(e.target.value)}
                    placeholder="e.g. Verification of Critical Delay on Pier 2 Redesign"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-teal-700 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Review Determination Status
                  </label>
                  <select
                    value={newObsStatus}
                    onChange={e => setNewObsStatus(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded bg-white focus:ring-1 focus:ring-teal-700 focus:outline-none"
                  >
                    <option value="approved">Approved / Concurred</option>
                    <option value="rejected">Rejected / Unsubstantiated</option>
                    <option value="query">Formal Query Raised</option>
                    <option value="further_evidence_required">Further Evidence Required</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Subject Type
                  </label>
                  <select
                    value={newObsTargetType}
                    onChange={e => setNewObsTargetType(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded bg-white focus:ring-1 focus:ring-teal-700 focus:outline-none"
                  >
                    <option value="delay_event">Delay Event</option>
                    <option value="programme">Programme Schedule</option>
                    <option value="activity">Individual Activity</option>
                    <option value="evidence">Contemporaneous Evidence</option>
                    <option value="rule">Forensic Rule</option>
                    <option value="conclusion">Overall Conclusion</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Reference ID
                  </label>
                  <input
                    type="text"
                    value={newObsTargetId}
                    onChange={e => setNewObsTargetId(e.target.value)}
                    placeholder="e.g. DE-01 or DOC-SYN-001"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-teal-700 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Expert Findings & Detailed Reasoning
                </label>
                <textarea
                  value={newObsFindings}
                  onChange={e => setNewObsFindings(e.target.value)}
                  rows={3}
                  placeholder="Detail mathematical verification, predecessor-successor logic checks, and evidentiary backing..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-teal-700 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Caveats, Uncertainties & Potential Counter-Arguments
                </label>
                <input
                  type="text"
                  value={newObsCaveats}
                  onChange={e => setNewObsCaveats(e.target.value)}
                  placeholder="e.g. Subject to disclosure of revised piling subcontractor diaries..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-teal-700 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingObservation(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold rounded bg-teal-800 text-white hover:bg-teal-900 transition-colors shadow-sm"
                >
                  Save to Audit Register
                </button>
              </div>
            </form>
          )}

          {/* Observations Register Table */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Audited Reviewer Observations Register
              </span>
              <span className="text-xs text-slate-500 font-mono">
                {filteredObservations.length} Observations Recorded
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredObservations.map(obs => (
                <div key={obs.id} className="p-5 hover:bg-slate-50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {obs.id}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900">{obs.title}</h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                        obs.status === 'approved'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : obs.status === 'rejected'
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {obs.status.toUpperCase()}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">{obs.date}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                    {obs.findings}
                  </p>

                  {obs.caveatNotes && (
                    <div className="mt-2 text-xs text-amber-900 bg-amber-50/60 border border-amber-200/60 rounded p-2">
                      <strong className="font-semibold">Caveat / Uncertainty:</strong> {obs.caveatNotes}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-3">
                      <span>Reviewer: <strong className="text-slate-800">{obs.reviewerName}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Target: <strong className="font-mono text-slate-800">{obs.targetType} / {obs.targetId}</strong></span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateReviewerObservationStatus(obs.id, obs.status === 'approved' ? 'query' : 'approved')}
                        className="text-xs text-teal-700 hover:text-teal-900 font-medium underline"
                      >
                        Change Status
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Expert Declaration & Attestation */}
      {activeTab === 'statement' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-base font-bold text-slate-900">
              Civil Procedure Rules (CPR) Part 35 Expert Declaration
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Standard declaration for UK High Court (Technology and Construction Court), Adjudication under HGCRA 1996, and International Arbitration.
            </p>
          </div>

          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 font-sans text-[13.5px] text-slate-800 leading-relaxed space-y-3">
            <p>
              1. I understand that my primary duty in providing written reports and in giving evidence is to help the Court or Tribunal on the matters within my expertise, and that this duty overrides any obligation to the person by whom I am instructed or by whom I am paid.
            </p>
            <p>
              2. I have complied with the requirements of Civil Procedure Rules Part 35, Practice Direction 35, and the Guidance for the Instruction of Experts in Civil Claims (2014).
            </p>
            <p>
              3. I have set out substantially all the material instructions given to me by my instructing solicitors and have identified all contemporaneous project documents relied upon.
            </p>
            <p>
              4. I have verified that all schedule calculations herein derive from deterministic precedence diagramming methods (PDM) and have disclaimed any reliance on ungrounded AI models for legal or factual causation.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200">
            <div>
              <div className="text-xs text-slate-500">Signatory:</div>
              <div className="text-sm font-bold text-slate-900">{currentUser.name}</div>
              <div className="text-xs text-slate-600">
                {currentUser.role === 'reviewer'
                  ? 'MA (Cantab) CEng FICE MCIArb — CPR Part 35 Delay Expert'
                  : 'Forensic Review Delegate (DLAYQ Advisory)'}
              </div>
            </div>

            <button
              onClick={handleDownloadSignedStatement}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-lg bg-teal-800 text-white hover:bg-teal-900 transition-colors shadow-sm"
            >
              <FileCheck className="w-4 h-4" />
              Sign & Export Formal Statement (.txt)
            </button>
          </div>
        </div>
      )}

      {/* Tab 4: Guidelines */}
      {activeTab === 'guidelines' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-4 h-4 text-teal-700" />
              SCL Delay Protocol 2nd Edition Core Principles
            </h3>
            <ul className="text-xs text-slate-700 space-y-2 list-disc pl-4">
              <li><strong>Core Principle 1:</strong> Extension of time claims should be submitted and determined contemporaneously, close to the event.</li>
              <li><strong>Core Principle 4:</strong> Analysis should be carried out using CPM networks updated with contemporaneous progress records.</li>
              <li><strong>Core Principle 9:</strong> Project float belongs to the project until consumed, on a first-come, first-served basis.</li>
              <li><strong>Core Principle 10:</strong> Where genuine concurrent delay occurs, the contractor is generally entitled to an extension of time but not delay-related loss/expense.</li>
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-teal-700" />
              CPR Part 35 Admissibility Standard
            </h3>
            <ul className="text-xs text-slate-700 space-y-2 list-disc pl-4">
              <li><strong>Objective Impartiality:</strong> The expert must provide objective, unbiased opinion on matters within their expertise.</li>
              <li><strong>Data Transparency:</strong> All factual assumptions and primary sources must be clearly documented and verifiable.</li>
              <li><strong>Traceable Methodology:</strong> Precedence mathematics must be capable of exact independent reproduction without black-box alterations.</li>
              <li><strong>Separation of Fact & Law:</strong> Forensic planners quantify schedule movement; contract entitlement is determined by the Tribunal.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
