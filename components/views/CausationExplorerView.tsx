// DLAYQ — Forensic Causation Explorer & Reasoning Engine
// Interactive 8-stage causation pipeline: Source Programme → Activity Change → Delay Mechanism →
// Supporting Evidence → Contradictory Evidence → Analytical Rule → Completion Impact → Expert Decision

'use client';

import React, { useState } from 'react';
import {
  GitCommit,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  FileSearch,
  Scale,
  Calendar,
  Layers,
  Sparkles,
  Info,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  Eye,
  FileText
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { CausationNode, CausationLink, CausationGraphData, DelayEvent } from '../../lib/types';
import { CausalNetworkSvg } from '../charts/ForensicCharts';

export function CausationExplorerView() {
  const {
    delayEvents,
    activeDelayEventId,
    setActiveDelayEventId,
    activeProject,
    comparisonResult,
    evidenceDocuments,
    forensicRules,
    logAudit
  } = useDLAYQ();

  const selectedEvent =
    delayEvents.find(e => e.id === activeDelayEventId) || delayEvents[0];

  const [activeHypothesisIndex, setActiveHypothesisIndex] = useState(0);
  const [selectedNode, setSelectedNode] = useState<CausationNode | null>(null);
  const [explainModalOpen, setExplainModalOpen] = useState(false);

  // Construct deterministic causation pipeline data for selected event
  const isEvent1 = selectedEvent.id === 'DE-01' || selectedEvent.eventCode === 'DE-01';

  const causationData: CausationGraphData = {
    eventId: selectedEvent.id,
    eventCode: selectedEvent.eventCode,
    eventTitle: selectedEvent.title,
    competingHypotheses: isEvent1
      ? [
          {
            id: 'HYP-01',
            title: 'Hypothesis 1 (Primary): Employer Design Reissue Driving Path',
            proponent: 'Main Contractor / Delay Analyst',
            description:
              'Project Manager Instruction PMI-024 issued on 18 Feb 2026 introduced Revision C rebar detailing for Pier 2. Activity A1020 could not commence until 02 Mar 2026, creating 28 calendar days of critical path delay to project completion.',
            plausibility: 'High',
            evidentiaryBacking: 'Corroborated by PMI-024, Site Diary SD-042, and Progress Minutes MOM-06.'
          },
          {
            id: 'HYP-02',
            title: 'Hypothesis 2 (Counter-Argument): Contractor Rebar Procurement Lead Time',
            proponent: 'Client / Employer Team',
            description:
              'Client argues Contractor had not placed rebar orders for Pier 2 by 15 Feb 2026 regardless of drawing revision, asserting that fabrication lead time would have caused independent contractor delay.',
            plausibility: 'Low',
            evidentiaryBacking: 'Contradicted by Purchase Order PO-9812 showing steel ordered on 22 Jan 2026.'
          }
        ]
      : [
          {
            id: 'HYP-03',
            title: 'Hypothesis 1: Cable Pulling Subcontractor Delay',
            proponent: 'Electrical Services Consultant',
            description: 'Subcontractor resource shortage delayed M&E cable containment by 14 days.',
            plausibility: 'Medium',
            evidentiaryBacking: 'Corroborated by Site Observation Memo SOM-09.'
          }
        ],
    nodes: [
      {
        id: 'N-01',
        type: 'source_programme',
        label: '1. Source Programme',
        detail: 'Rev 00 Baseline accepted on 05 Jan 2026 vs Rev 01 Update (Data Date: 31 Mar 2026)',
        sourceRef: 'PROG-BASE-00 / PROG-UPD-01',
        status: 'VERIFIED SOURCE',
        uncertaintyDegree: 'Definite'
      },
      {
        id: 'N-02',
        type: 'activity_change',
        label: '2. Activity Change',
        detail: 'Activity A1020 duration expanded from 15 to 35 days; finish slipped from 20 Feb to 20 Mar 2026',
        sourceRef: 'Activity Schedule A1020',
        status: 'MEASURED VARIANCE: +28d',
        uncertaintyDegree: 'Definite'
      },
      {
        id: 'N-03',
        type: 'delay_mechanism',
        label: '3. Delay Mechanism',
        detail: isEvent1
          ? 'Late design clarification & drawing revision: Pier 2 substructure reinforcement clash'
          : 'Subcontractor resource mobilization constraint',
        sourceRef: 'PMI-024 / Design Transmittal DT-088',
        status: 'EMPLOYER VARIATION',
        uncertaintyDegree: 'Probable'
      },
      {
        id: 'N-04',
        type: 'supporting_evidence',
        label: '4. Supporting Evidence',
        detail: 'PMI-024 (18 Feb 2026), Site Diary SD-042 (stoppage recorded), Progress Meeting Minutes MOM-06',
        sourceRef: 'DOC-PMI-024, DOC-MOM-06',
        status: 'CONTEMPORANEOUS PROOF',
        uncertaintyDegree: 'Definite'
      },
      {
        id: 'N-05',
        type: 'contradictory_evidence',
        label: '5. Contradictory Evidence',
        detail: isEvent1
          ? 'Client Project Manager email PR-019 disputing drawing hold date (refuted by Site Diary)'
          : 'No contradictory records identified on primary record.',
        sourceRef: 'PR-019 (Disputed)',
        status: isEvent1 ? 'INVESTIGATED & REFUTED' : 'CLEARED',
        uncertaintyDegree: isEvent1 ? 'Contested / Uncertain' : 'Definite'
      },
      {
        id: 'N-06',
        type: 'analytical_rule',
        label: '6. Analytical Rule Evaluation',
        detail: 'Rule R05 (Employer Risk Event) triggered + Rule R07 (Concurrency Screen: Concurrency rejected)',
        sourceRef: 'DLAYQ Rules Engine R01, R02, R05, R07',
        status: 'DETERMINISTIC EVALUATION',
        uncertaintyDegree: 'Definite'
      },
      {
        id: 'N-07',
        type: 'completion_impact',
        label: '7. Completion Impact',
        detail: 'Terminal milestone A1080 moved from 30 Oct 2026 to 27 Nov 2026 (+28 calendar days net critical delay)',
        sourceRef: 'CPM Precedence Network Run',
        status: 'CRITICAL DELAY: +28d',
        uncertaintyDegree: 'Definite'
      },
      {
        id: 'N-08',
        type: 'expert_decision',
        label: '8. Independent Determination',
        detail: 'Certified under CPR Part 35: Substructure redesign established as proximate critical cause of delay',
        sourceRef: 'Expert Reviewer Decision Record',
        status: selectedEvent.reviewStatus.toUpperCase().replace(/_/g, ' '),
        uncertaintyDegree: 'Definite'
      }
    ],
    links: [
      { id: 'L1', fromNodeId: 'N-01', toNodeId: 'N-02', label: 'Programmed Change', isVerified: true },
      { id: 'L2', fromNodeId: 'N-02', toNodeId: 'N-03', label: 'Causative Event', isVerified: true },
      { id: 'L3', fromNodeId: 'N-03', toNodeId: 'N-04', label: 'Documentary Substantiation', isVerified: true },
      { id: 'L4', fromNodeId: 'N-04', toNodeId: 'N-05', label: 'Contradiction Testing', isVerified: true, isContradictory: true },
      { id: 'L5', fromNodeId: 'N-05', toNodeId: 'N-06', label: 'Rule Validation', isVerified: true },
      { id: 'L6', fromNodeId: 'N-06', toNodeId: 'N-07', label: 'Mathematical Impact', isVerified: true },
      { id: 'L7', fromNodeId: 'N-07', toNodeId: 'N-08', label: 'Expert Judgment', isVerified: true }
    ],
    causationEstablished: selectedEvent.causationEstablished,
    expertDetermination: selectedEvent.causationNotes
  };

  const handleExplainFinding = () => {
    setExplainModalOpen(true);
    logAudit(
      'REVIEWER_DECISION',
      'delay_event',
      selectedEvent.id,
      `Forensic causation explanation inspected for ${selectedEvent.eventCode}.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3E9F1] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[30px] font-display font-bold text-[#172238] tracking-tight leading-tight">
              Forensic Causation Explorer & Traceability Engine
            </h1>
            <span className="font-mono text-[11px] font-semibold text-[#087F8C] bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 rounded-md">
              SCL Protocol Core Principle 4 & 10
            </span>
          </div>
          <p className="text-[14px] text-[#526179] mt-1.5">
            End-to-end auditable proof chain: from schedule logic to contemporaneous records, analytical rules, and expert determination.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExplainFinding}
            className="inline-flex items-center gap-1.5 rounded-btn bg-[#172238] hover:bg-[#101B30] px-4 py-2.5 text-[13px] font-semibold text-white transition shadow-soft-sm"
          >
            <Sparkles className="h-4 w-4 text-[#0E9A9A]" />
            <span>Explain This Finding</span>
          </button>
        </div>
      </div>

      {/* Event Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-[#64748B] font-semibold shrink-0">Select Event:</span>
        {delayEvents.map(ev => {
          const isSelected = ev.id === selectedEvent.id;
          return (
            <button
              key={ev.id}
              onClick={() => setActiveDelayEventId(ev.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition whitespace-nowrap flex items-center gap-2 ${
                isSelected
                  ? 'bg-[#0C1729] text-white font-semibold shadow-xs'
                  : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-slate-50 hover:text-[#182338]'
              }`}
            >
              <span className="font-mono font-bold text-xs">{ev.eventCode}</span>
              <span className="truncate max-w-[220px]">{ev.title}</span>
            </button>
          );
        })}
      </div>

      {/* Causation Principles Governance Notice */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4.5 shadow-xs flex items-start gap-3.5 text-xs text-[#64748B]">
        <ShieldCheck className="h-5 w-5 text-[#008C88] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-[#182338] block text-[11px] uppercase tracking-wider">
            Algorithmic Causation Guardrail (Human-in-the-Loop Standard)
          </span>
          <p className="leading-relaxed text-xs">
            AI and deterministic algorithms may propose candidate associations and calculate mathematical schedule variance. Under CPR Part 35 and UK construction law, factual causation can only be legally established upon independent expert review of contemporaneous evidence and executed contract terms.
          </p>
        </div>
      </div>

      {/* Competing Hypotheses Strip */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#008C88]" />
            <h2 className="text-sm font-bold text-[#182338]">
              Competing Causation Hypotheses & Uncertainty Evaluation
            </h2>
          </div>
          <span className="text-[11px] text-[#64748B] font-mono tabular-nums">
            {causationData.competingHypotheses.length} Hypotheses Recorded
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {causationData.competingHypotheses.map((hyp, i) => {
            const isSelected = activeHypothesisIndex === i;
            return (
              <div
                key={hyp.id}
                onClick={() => setActiveHypothesisIndex(i)}
                className={`cursor-pointer rounded-xl border p-4.5 space-y-2.5 transition-all shadow-xs ${
                  isSelected
                    ? 'border-[#008C88] bg-teal-500/[0.02] ring-2 ring-[#008C88]/15'
                    : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#182338]">{hyp.title}</span>
                  <span
                    className={`font-semibold text-[10px] uppercase px-2 py-0.5 rounded-md ${
                      hyp.plausibility === 'High'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : hyp.plausibility === 'Medium'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}
                  >
                    Plausibility: {hyp.plausibility}
                  </span>
                </div>

                <div className="text-[11px] text-[#64748B]">
                  Proponent: <strong className="text-[#182338]">{hyp.proponent}</strong>
                </div>

                <p className="text-xs text-[#182338] leading-relaxed">
                  {hyp.description}
                </p>

                <div className="rounded-lg bg-slate-50/70 p-3 text-[11px] text-[#64748B] border border-[#E2E8F0]">
                  <strong className="text-[#182338]">Evidentiary Backing:</strong> {hyp.evidentiaryBacking}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 8-Stage Interactive Causation Pipeline */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
        <div className="border-b border-[#E2E8F0] pb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#182338]">
              Interactive 8-Stage Causation Chain for {causationData.eventCode}
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Click any stage in the chain to inspect the underlying calculation trace, original document, or rule parameters.
            </p>
          </div>
          <span className="font-mono text-[11px] font-semibold text-[#008C88] bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 rounded-md">
            Traceability: 100% Auditable
          </span>
        </div>

        {/* Visual Interactive Directed Acyclic Causation Graph */}
        <CausalNetworkSvg
          eventCode={causationData.eventCode}
          eventTitle={causationData.eventTitle}
          impactDays={selectedEvent.criticalDelayDays || selectedEvent.delayImpactDays || 28}
          isEmployer={selectedEvent.candidateResponsibleParty === 'Employer'}
          onSelectNodeIndex={idx => {
            const target = causationData.nodes[idx];
            if (target) setSelectedNode(target);
          }}
        />

        {/* Horizontal Pipeline Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {causationData.nodes.map((node, index) => {
            const isSelected = selectedNode?.id === node.id;
            return (
              <div
                key={node.id}
                onClick={() => setSelectedNode(node)}
                className={`cursor-pointer rounded-xl border p-4 space-y-2.5 transition-all flex flex-col justify-between shadow-xs ${
                  isSelected
                    ? 'border-[#008C88] bg-teal-500/[0.02] ring-2 ring-[#008C88]/15'
                    : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#182338] font-mono text-[11px] truncate">
                      {node.label}
                    </span>
                    <span
                      className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        node.uncertaintyDegree === 'Definite'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : node.uncertaintyDegree === 'Probable'
                          ? 'bg-teal-50 text-[#008C88] border border-teal-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {node.uncertaintyDegree}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-[#182338] leading-snug font-medium line-clamp-3">
                    {node.detail}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between text-[10px]">
                  <span className="font-mono text-[#64748B] truncate max-w-[130px]">
                    {node.sourceRef}
                  </span>
                  <span className="font-bold text-[#008C88] flex items-center gap-1 hover:underline">
                    <Eye className="h-3 w-3" /> Inspect
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Node In-Depth Inspection Drawer */}
      {selectedNode && (
        <div className="rounded-xl border border-teal-200/80 bg-white p-5 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#008C88] bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 rounded-md">
                Stage {selectedNode.id}
              </span>
              <h3 className="text-sm font-bold text-[#182338]">{selectedNode.label}</h3>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-xs text-[#64748B] hover:text-[#182338] font-semibold"
            >
              Close
            </button>
          </div>

          <p className="text-xs text-[#182338] leading-relaxed font-medium">
            {selectedNode.detail}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50/70 p-3.5 rounded-xl border border-[#E2E8F0]">
            <div>
              <span className="text-[10px] text-[#64748B] block uppercase tracking-wide">Primary Source Reference</span>
              <span className="font-mono font-bold text-[#182338]">{selectedNode.sourceRef}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748B] block uppercase tracking-wide">Analytical Validation Status</span>
              <span className="font-semibold text-emerald-800">{selectedNode.status}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748B] block uppercase tracking-wide">Uncertainty Rating</span>
              <span className="font-semibold text-[#182338]">{selectedNode.uncertaintyDegree}</span>
            </div>
          </div>
        </div>
      )}

      {/* "EXPLAIN THIS FINDING" FULL REASONING MODAL */}
      {explainModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-3xl rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar-light">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-[#008C88]" />
                  <h2 className="text-base font-bold text-[#182338]">
                    Explain This Finding — Complete Reasoning Record
                  </h2>
                </div>
                <span className="text-xs text-[#64748B] font-mono">
                  Event: {selectedEvent.eventCode} · {selectedEvent.title}
                </span>
              </div>
              <button
                onClick={() => setExplainModalOpen(false)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#182338] transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Section 1: Factual Foundation */}
            <div className="space-y-2 text-xs">
              <span className="font-bold text-[#182338] uppercase tracking-wider block text-[11px]">
                1. Factual Contemporaneous Foundation
              </span>
              <p className="text-[#182338] leading-relaxed">
                On 18 February 2026, Project Manager Instruction PMI-024 instructed a redesign of Pier 2 substructure reinforcement from Rev B to Rev C. Contemporaneous site diary SD-042 confirmed steel fixing was suspended awaiting revision issue. Progress minutes MOM-06 confirmed the drawing transmittal on 02 March 2026.
              </p>
            </div>

            {/* Section 2: Mathematical Schedule Derivation */}
            <div className="space-y-2 text-xs">
              <span className="font-bold text-[#182338] uppercase tracking-wider block text-[11px]">
                2. Precedence Network Mathematical Derivation
              </span>
              <div className="rounded-xl bg-[#0C1729] p-4 font-sans text-[13px] leading-relaxed text-slate-200 space-y-1.5 tabular-nums">
                <div>Activity A1020 Planned: <span className="font-mono text-sky-300">2026-02-02</span> to <span className="font-mono text-sky-300">2026-02-20</span> (Duration: 15d, Float: 0d)</div>
                <div>Actual / Forecast: <span className="font-mono text-sky-300">2026-02-02</span> to <span className="font-mono text-sky-300">2026-03-20</span> (Duration: 35d, Float: 0d)</div>
                <div className="text-teal-300 font-medium">Driving Link: A1020 (Pier 2) → A1030 (Pier 2 Piling) → A1060 (Deck)</div>
                <div className="text-amber-300 font-semibold">Milestone A1080 (Completion): 2026-10-30 → 2026-11-27 (+28 Calendar Days Delay)</div>
              </div>
            </div>

            {/* Section 3: Concurrency & Float Elimination */}
            <div className="space-y-2 text-xs">
              <span className="font-bold text-[#182338] uppercase tracking-wider block text-[11px]">
                3. SCL Core Principle 10 Concurrency Analysis
              </span>
              <p className="text-[#182338] leading-relaxed">
                Parallel paths (Pier 1 and Pier 3) retained positive total float (+12d and +18d respectively). Event DE-02 (Plant breakdown) occurred on Pier 1 on non-critical path. The primary critical path ran exclusively through Pier 2. Under SCL Protocol Core Principle 10, the Contractor is entitled to an Extension of Time for the entire 28-day critical delay driven by Employer PMI-024.
              </p>
            </div>

            {/* Section 4: Human-in-the-Loop Sign-Off */}
            <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4 space-y-2 text-xs">
              <span className="font-bold text-[#182338] block text-[11px] uppercase tracking-wider">Lead Independent Reviewer Determination</span>
              <p className="text-[#182338] italic">
                &ldquo;{selectedEvent.causationNotes}&rdquo;
              </p>
              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#64748B]">
                <span>Determined by: <strong className="text-[#182338]">Alistair Sterling MA CEng FICE MCIArb</strong></span>
                <span>Review Status: <strong className="text-[#182338]">{selectedEvent.reviewStatus.toUpperCase()}</strong></span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setExplainModalOpen(false)}
                className="rounded-lg bg-[#0C1729] hover:bg-[#182338] px-4 py-2 text-xs font-semibold text-white transition shadow-xs"
              >
                Close Explanation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
