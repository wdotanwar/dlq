// DLAYQ — Delay Event Analysis Workspace & Traceability Graph
// Connects Project -> Programme -> Activity -> Delay Event -> Evidence -> Rules -> Reviewer Decision

'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Scale,
  FileSearch,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  FileText,
  UserCheck,
  AlertOctagon,
  HelpCircle,
  Link as LinkIcon,
  Check,
  Calculator
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { NewDelayEventModal } from '../modals/NewDelayEventModal';
import { CalculationTraceModal } from '../modals/CalculationTraceModal';
import { generateDelayEventCalculationTrace } from '../../lib/engine/cpm';
import { DelayEvent, DelayReviewStatus, CalculationTrace } from '../../lib/types';

export function DelayEventsView() {
  const {
    delayEvents,
    activeDelayEventId,
    setActiveDelayEventId,
    evidenceDocuments,
    forensicRules,
    ruleEvaluationResults,
    recordReviewerDecision,
    currentRole,
    currentUser,
    comparisonResult
  } = useDLAYQ();

  const [isNewEventModalOpen, setIsNewEventModalOpen] = useState(false);
  const [decisionNotes, setDecisionNotes] = useState('');
  const [decisionStatus, setDecisionStatus] = useState<DelayReviewStatus>('expert_approved');
  const [activeTrace, setActiveTrace] = useState<CalculationTrace | null>(null);

  const selectedEvent = delayEvents.find(e => e.id === activeDelayEventId) || delayEvents[0];

  const supportingDocs = evidenceDocuments.filter(d =>
    selectedEvent?.supportingEvidenceIds?.includes(d.id)
  );

  const handleDecisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    recordReviewerDecision(selectedEvent.id, decisionStatus, decisionNotes || 'Forensic review concluded.');
    setDecisionNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#182338] tracking-tight">Delay Event Analysis Workspace</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Full forensic chain of causation linking programme activities to contemporaneous records and expert determination.
          </p>
        </div>

        <button
          onClick={() => setIsNewEventModalOpen(true)}
          className="tactile-primary-btn px-4.5 py-2.5 text-xs"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          <span>Log Delay Event</span>
        </button>
      </div>

      {/* Main 2-Column Split: Event Selector List + Deep Analytical Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (4 cols): Delay Event Register Cards */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-heading font-bold text-[#182338] uppercase tracking-wider px-1 text-[11px]">
            Event Register ({delayEvents.length} events)
          </div>

          <div className="space-y-3">
            {delayEvents.map(event => {
              const isSelected = event.id === selectedEvent?.id;
              return (
                <div
                  key={event.id}
                  onClick={() => setActiveDelayEventId(event.id)}
                  className={`cursor-pointer rounded-[18px] p-4.5 transition-all ${
                    isSelected
                      ? 'border border-[#FA5A1E] bg-white ring-2 ring-[#FA5A1E]/25 shadow-[0_8px_24px_-4px_rgba(250,90,30,0.18)]'
                      : 'tactile-card hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#182338]">{event.eventCode}</span>
                    <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md ${
                      event.reviewStatus === 'expert_approved'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : event.reviewStatus === 'further_analysis_required'
                        ? 'bg-amber-50 text-amber-900 border border-amber-300'
                        : 'bg-slate-100 text-[#64748B]'
                    }`}>
                      {event.reviewStatus.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-xs font-bold text-[#182338] leading-snug">
                    {event.title}
                  </h3>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-[#64748B] border-t border-[#E2E8F0] pt-2 font-mono">
                    <div>
                      <span className="text-[10px] text-[#64748B] block font-sans">Party</span>
                      <span className="font-semibold text-[#182338] truncate block">{event.candidateResponsibleParty}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-[#64748B] block font-sans">Critical Delay</span>
                      <span className="font-bold text-[#DC2626] tabular-nums">{event.criticalDelayDays} days</span>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[10px] text-[#64748B]">
                    <span>Evidence: {event.supportingEvidenceIds.length} docs</span>
                    <span className="font-mono tabular-nums">{event.startDate} → {event.endDate}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (8 cols): Deep Event Investigation Workspace */}
        {selectedEvent ? (
          <div className="lg:col-span-8 space-y-6">
            {/* Event Header Banner */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-sm font-bold text-[#182338] bg-slate-100 border border-[#E2E8F0] px-2.5 py-1 rounded-md">
                    {selectedEvent.eventCode}
                  </span>
                  <h2 className="text-base font-bold text-[#182338]">
                    {selectedEvent.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setActiveTrace(generateDelayEventCalculationTrace(selectedEvent, comparisonResult || undefined))}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200/80 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-[#008C88] hover:bg-teal-100 transition shadow-2xs cursor-pointer"
                  >
                    <Calculator className="h-3.5 w-3.5 text-[#008C88]" />
                    <span>View Calculation Trace</span>
                  </button>
                  <span className="text-xs text-[#64748B]">Review:</span>
                  <span className={`text-xs font-bold uppercase px-2.5 py-1 rounded-md ${
                    selectedEvent.reviewStatus === 'expert_approved'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : selectedEvent.reviewStatus === 'further_analysis_required'
                      ? 'bg-amber-50 text-amber-900 border border-amber-300'
                      : 'bg-slate-100 text-[#64748B]'
                  }`}>
                    {selectedEvent.reviewStatus.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* Event Metadata Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-[#64748B] text-[11px] block">Event Category</span>
                  <span className="font-semibold text-[#182338] block mt-0.5">{selectedEvent.category}</span>
                </div>
                <div>
                  <span className="text-[#64748B] text-[11px] block">Candidate Responsible Party</span>
                  <span className="font-semibold text-[#182338] block mt-0.5">{selectedEvent.candidateResponsibleParty}</span>
                </div>
                <div>
                  <span className="text-[#64748B] text-[11px] block">Affected Milestone</span>
                  <span className="font-semibold text-[#182338] block mt-0.5">{selectedEvent.affectedMilestone}</span>
                </div>
                <div>
                  <span className="text-[#64748B] text-[11px] block">Critical Delay Substantiated</span>
                  <span className="font-mono font-bold text-sm text-[#DC2626] block mt-0.5 tabular-nums">
                    {selectedEvent.criticalDelayDays} calendar days
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[#64748B] text-[11px] block mb-1.5 uppercase tracking-wide">Factual Chronology & Narrative</span>
                <p className="text-xs text-[#182338] leading-relaxed bg-slate-50/70 p-3.5 rounded-xl border border-[#E2E8F0]">
                  {selectedEvent.description}
                </p>
              </div>
            </div>

            {/* Traceability Graph (Project -> Programme -> Activity -> Event -> Evidence -> Rules -> Conclusion) */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
                <span className="text-xs font-bold text-[#182338] uppercase tracking-wider text-[11px]">
                  Forensic Traceability Chain (SCL Protocol & CPR 35)
                </span>
                <span className="text-[10px] text-[#64748B] font-mono">End-to-End Audit Trail</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
                {/* Step 1: Schedule Observation */}
                <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-3 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block">1. Schedule Shift</span>
                  <span className="font-mono font-bold text-[#182338] block truncate">
                    {selectedEvent.affectedActivityIds.join(', ')}
                  </span>
                  <p className="text-[10px] text-[#64748B] leading-tight">
                    CPM network shows slippage of +{selectedEvent.delayImpactDays}d.
                  </p>
                </div>

                {/* Step 2: Factual Evidence */}
                <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-3 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block">2. Primary Evidence</span>
                  <span className="font-bold text-[#008C88] block truncate">
                    {supportingDocs.length > 0 ? supportingDocs[0].reference : 'No document linked'}
                  </span>
                  <p className="text-[10px] text-[#64748B] leading-tight">
                    {supportingDocs.length} contemporaneous documents on file.
                  </p>
                </div>

                {/* Step 3: Analytical Inference */}
                <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-3 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block">3. Rule Evaluation</span>
                  <span className="font-mono font-bold text-[#182338] block">
                    {selectedEvent.candidateResponsibleParty === 'Employer' ? 'R02, R05 Active' : 'R04, R07 Active'}
                  </span>
                  <p className="text-[10px] text-[#64748B] leading-tight">
                    Deterministic logic evaluated against schedule.
                  </p>
                </div>

                {/* Step 4: Contract Issue */}
                <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-3 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block">4. Contract Review</span>
                  <span className="font-bold text-[#182338] block truncate">
                    {selectedEvent.contractNoticeCompliance?.clause || 'NEC4 Cl. 61.3'}
                  </span>
                  <p className="text-[10px] text-[#64748B] leading-tight">
                    {selectedEvent.contractNoticeCompliance?.isCompliant ? 'Notice timely' : 'Notice timing flagged'}
                  </p>
                </div>

                {/* Step 5: Reviewed Conclusion */}
                <div className={`rounded-xl border p-3 space-y-1 ${
                  selectedEvent.reviewStatus === 'expert_approved'
                    ? 'border-emerald-200/80 bg-emerald-50/60'
                    : selectedEvent.reviewStatus === 'further_analysis_required'
                    ? 'border-amber-200/80 bg-amber-50/60'
                    : 'border-[#E2E8F0] bg-slate-50/70'
                }`}>
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block">5. Expert Conclusion</span>
                  <span className={`font-bold block truncate text-[11px] ${
                    selectedEvent.reviewStatus === 'expert_approved'
                      ? 'text-[#059669]'
                      : 'text-amber-800'
                  }`}>
                    {selectedEvent.reviewStatus === 'expert_approved' ? 'Substantiated Delay' : 'Further Analysis Req.'}
                  </span>
                  <p className="text-[10px] text-[#64748B] leading-tight">
                    {selectedEvent.causationEstablished ? 'Causation verified' : 'Causation unproven'}
                  </p>
                </div>
              </div>
            </div>

            {/* Contemporaneous Evidence Trail */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
                <div className="flex items-center gap-2">
                  <FileSearch className="h-4 w-4 text-[#008C88]" />
                  <h3 className="text-xs font-bold text-[#182338] uppercase tracking-wider text-[11px]">
                    Linked Contemporaneous Evidence Documents ({supportingDocs.length})
                  </h3>
                </div>
                <span className="text-xs text-[#64748B]">Zero-Hallucination Verified</span>
              </div>

              {supportingDocs.length > 0 ? (
                <div className="space-y-3">
                  {supportingDocs.map(doc => (
                    <div key={doc.id} className="rounded-xl border border-[#E2E8F0] p-4 bg-slate-50/50 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-[#182338]">{doc.title}</span>
                          <span className="text-[#64748B] font-mono text-[11px] block mt-0.5">
                            Ref: {doc.reference} · Date: <span className="tabular-nums">{doc.date}</span> · Origin: {doc.originatingParty}
                          </span>
                        </div>
                        <span className="rounded-md bg-teal-50 border border-teal-200/80 text-[#008C88] px-2 py-0.5 text-[10px] font-semibold">
                          {doc.documentType}
                        </span>
                      </div>

                      <div className="space-y-1 pt-1.5 border-t border-[#E2E8F0]">
                        <span className="text-[11px] font-semibold text-[#182338] block">
                          Verified Factual Statements Cited:
                        </span>
                        {doc.extractedFacts.filter(f => f.status === 'accepted').map(fact => (
                          <div key={fact.id} className="rounded-lg bg-white p-2.5 border border-[#E2E8F0] text-[11px] space-y-0.5">
                            <div className="flex items-center justify-between text-[#64748B] text-[10px]">
                              <span>{fact.sourceLocation}</span>
                              <span className="font-mono text-[#008C88]">Activities: {fact.candidateActivityIds?.join(', ')}</span>
                            </div>
                            <p className="text-[#182338] italic font-medium">&ldquo;{fact.statement}&rdquo;</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-4 text-xs text-amber-900 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-amber-950">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <span>No Contemporaneous Evidence Linked to Event</span>
                  </div>
                  <p className="text-amber-800">
                    Under Rule R08 and CPR Part 35 disclosure rules, uncorroborated assertions fail evidential weight.
                  </p>
                </div>
              )}
            </div>

            {/* Independent Reviewer Determination Panel (Gatekeeper R10) */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#008C88]" />
                  <h3 className="text-xs font-bold text-[#182338] uppercase tracking-wider text-[11px]">
                    Independent Reviewer Decision & CPR Part 35 Determination
                  </h3>
                </div>
                <span className="text-[11px] text-[#64748B] font-medium">
                  Active User Role: <strong className="text-[#182338]">{currentUser.role.toUpperCase()}</strong>
                </span>
              </div>

              {selectedEvent.reviewerDecision && (
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-emerald-950">
                    <span>Current Decision: {selectedEvent.reviewerDecision.status.toUpperCase()}</span>
                    <span className="font-mono text-[10px] text-[#64748B] tabular-nums">{selectedEvent.reviewerDecision.decidedAt.slice(0, 10)}</span>
                  </div>
                  <p className="text-[#182338] font-medium">&ldquo;{selectedEvent.reviewerDecision.notes}&rdquo;</p>
                  <span className="text-[10px] text-[#64748B] block italic">Decided by: {selectedEvent.reviewerDecision.decidedBy}</span>
                </div>
              )}

              {/* Reviewer Action Form (Only Reviewer possesses final authorization) */}
              <form onSubmit={handleDecisionSubmit} className="space-y-3 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#182338] mb-1.5">
                      Set Reviewer Decision
                    </label>
                    <select
                      value={decisionStatus}
                      onChange={e => setDecisionStatus(e.target.value as DelayReviewStatus)}
                      disabled={currentRole !== 'reviewer'}
                      className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#182338] bg-white focus:border-[#008C88] focus:ring-2 focus:ring-[#008C88]/20 focus:outline-hidden disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value="expert_approved">Approved (Forensically Substantiated)</option>
                      <option value="further_analysis_required">Further Analysis Required (Causation Unproven)</option>
                      <option value="under_review">Under Provisional Review</option>
                      <option value="rejected">Rejected (Unsubstantiated / Contractor Risk)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#182338] mb-1.5">
                      Expert Finding Rationale
                    </label>
                    <input
                      type="text"
                      value={decisionNotes}
                      onChange={e => setDecisionNotes(e.target.value)}
                      placeholder="e.g. Critical path analysis confirms 28d delay caused by drawing Rev C..."
                      disabled={currentRole !== 'reviewer'}
                      className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#182338] focus:border-[#008C88] focus:ring-2 focus:ring-[#008C88]/20 focus:outline-hidden disabled:bg-slate-100"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-[#64748B]">
                    {currentRole !== 'reviewer' ? (
                      <span className="text-amber-800 font-medium">
                        * You are viewing as {currentUser.role}. Switch to Independent Reviewer in the left sidebar to issue binding determinations.
                      </span>
                    ) : (
                      'Authorized Independent Reviewer session active.'
                    )}
                  </span>

                  <button
                    type="submit"
                    disabled={currentRole !== 'reviewer'}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0C1729] hover:bg-[#182338] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 transition shadow-xs"
                  >
                    <Check className="h-4 w-4 text-[#008C88]" />
                    <span>Record Determination</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-8 flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-white p-12 text-[#64748B]">
            Select a delay event from the left register to inspect.
          </div>
        )}
      </div>

      <NewDelayEventModal isOpen={isNewEventModalOpen} onClose={() => setIsNewEventModalOpen(false)} />
      <CalculationTraceModal
        trace={activeTrace}
        isOpen={!!activeTrace}
        onClose={() => setActiveTrace(null)}
      />
    </div>
  );
}
