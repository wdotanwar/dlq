// DLAYQ — UK Contract Review Knowledge & Adjudication Module
// Covers NEC4, JCT D&B, SCL Protocol 2nd Edition, HGCRA 1996 28-Day Adjudication,
// Contract Event Timeline (5 categories), Clause 31.3 Acceptance & Z-Clauses

'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  AlertTriangle,
  Clock,
  ShieldAlert,
  CheckCircle2,
  HelpCircle,
  Calculator,
  Info,
  Check,
  Scale,
  FileText,
  AlertOctagon,
  Plus,
  Trash2,
  ChevronRight,
  GitCommit,
  Layers,
  FileCheck,
  Flag
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import {
  CONTRACT_REVIEW_CLAUSES,
  calculateNoticeDeadline
} from '../../lib/contracts/contractKnowledge';
import { ContractChecklistItem, ContractTimelineEvent, ContractEventType } from '../../lib/types';

interface ZClause {
  id: string;
  reference: string;
  title: string;
  overriddenStandardClause: string;
  modifiedRuleSummary: string;
  impactOnDelayClaims: string;
  activeInProject: boolean;
}

const DEFAULT_Z_CLAUSES: ZClause[] = [
  {
    id: 'Z-01',
    reference: 'Z12.4',
    title: 'Shortened Compensation Event Notification Window',
    overriddenStandardClause: 'NEC4 Clause 61.3 (Standard 8 Weeks)',
    modifiedRuleSummary: 'Notice window reduced from eight (8) weeks to four (4) weeks (28 calendar days) of the Contractor becoming aware.',
    impactOnDelayClaims: 'Critical time-bar risk: any event notified after day 28 is completely barred from time and cost compensation.',
    activeInProject: true
  },
  {
    id: 'Z-02',
    reference: 'Z15.1',
    title: 'Concurrent Delay Float & Cost Bar',
    overriddenStandardClause: 'SCL Protocol Core Principle 10 & NEC4 Cl. 63.5',
    modifiedRuleSummary: 'Where Contractor-risk delay is concurrent with Client-risk delay, Contractor is entitled to Extension of Time but zero prolongation or preliminary costs.',
    impactOnDelayClaims: 'Precludes delay cost recovery during concurrent windows, reinforcing requirement for strict day-by-day chronological network isolation.',
    activeInProject: true
  },
  {
    id: 'Z-03',
    reference: 'Z21.2',
    title: 'Electronic Project Management System (PMIS) Strict Notice Service',
    overriddenStandardClause: 'NEC4 Clause 13.1 & 13.7',
    modifiedRuleSummary: 'All communications, Early Warnings and CE notices must be served exclusively via Asite / CEMAR; emails or minutes explicitly do not constitute valid contractual notice.',
    impactOnDelayClaims: 'Verbal notices or minutes of meeting cannot satisfy Clause 61.3 or 15.1; corroborating evidence must trace back to PMIS transmission records.',
    activeInProject: true
  }
];

const DEFAULT_CONTRACT_TIMELINE_EVENTS: ContractTimelineEvent[] = [
  {
    id: 'CTE-01',
    date: '2026-01-05',
    eventType: 'programme_observation',
    title: 'Baseline Programme Rev 00 Accepted by Project Manager',
    clauseReference: 'NEC4 Clause 31.3',
    contractualParty: 'Project Manager',
    description: 'First formal accepted programme establishing Planned Completion as 30 Oct 2026. All subsequent CE assessments benchmarked from this baseline.',
    proceduralCompliance: 'Compliant',
    expertReviewStatus: 'expert_approved'
  },
  {
    id: 'CTE-02',
    date: '2026-02-04',
    eventType: 'notice_procedural_issue',
    title: 'Early Warning Notice EWN-008 Issued: Ground Rebar Congestion',
    clauseReference: 'NEC4 Clause 15.1',
    contractualParty: 'Contractor',
    description: 'Contractor notified Project Manager of potential design clash between pile cap starter bars and pier column cages.',
    associatedEvidenceRef: 'DOC-EWN-008',
    proceduralCompliance: 'Compliant',
    expertReviewStatus: 'expert_approved'
  },
  {
    id: 'CTE-03',
    date: '2026-02-18',
    eventType: 'potential_contractual_event',
    title: 'Project Manager Instruction PMI-024 Issued: Rev C Drawings',
    clauseReference: 'NEC4 Clause 14.3 & 60.1(1)',
    contractualParty: 'Project Manager',
    description: 'Formal instruction changing Scope and reissuing substructure reinforcement detailing. Constitutes compensation event under 60.1(1).',
    associatedDelayEventId: 'DE-01',
    associatedEvidenceRef: 'DOC-PMI-024',
    proceduralCompliance: 'Compliant',
    expertReviewStatus: 'expert_approved'
  },
  {
    id: 'CTE-04',
    date: '2026-02-20',
    eventType: 'factual_delay_event',
    title: 'Physical Suspension of Pier 2 Steel Fixing on Site',
    clauseReference: 'Contemporaneous Fact (Site Diary SD-042)',
    contractualParty: 'Contractor',
    description: 'Steel fixers redeployed away from Pier 2 pending revised bending schedules. Critical path halted on Activity A1020.',
    associatedDelayEventId: 'DE-01',
    associatedEvidenceRef: 'DOC-SD-042',
    proceduralCompliance: 'Compliant',
    expertReviewStatus: 'expert_approved'
  },
  {
    id: 'CTE-05',
    date: '2026-03-05',
    eventType: 'notice_procedural_issue',
    title: 'Compensation Event Notice CEN-014 Served (15 Days Post-PMI)',
    clauseReference: 'NEC4 Clause 61.3',
    contractualParty: 'Contractor',
    description: 'Contractor notified CE within 15 calendar days of awareness (< 56 day time-bar window). Full entitlement preserved.',
    associatedDelayEventId: 'DE-01',
    proceduralCompliance: 'Compliant',
    expertReviewStatus: 'expert_approved'
  },
  {
    id: 'CTE-06',
    date: '2026-03-02',
    eventType: 'expert_reviewed_conclusion',
    title: 'Independent Expert Determination: 28 Days Critical Delay Substantiated',
    clauseReference: 'CPR Part 35 / SCL Protocol Core Principle 4',
    contractualParty: 'Tribunal',
    description: 'Independent delay expert Alistair Sterling determined that Event DE-01 is proximate and sole critical driver of 28d completion slippage.',
    associatedDelayEventId: 'DE-01',
    proceduralCompliance: 'Compliant',
    expertReviewStatus: 'expert_approved'
  }
];

const EVENT_TYPE_BADGES: Record<ContractEventType, { label: string; class: string }> = {
  programme_observation: { label: '1. Programme Observation', class: 'bg-blue-50 text-blue-800 border-blue-200' },
  factual_delay_event: { label: '2. Factual Delay Event', class: 'bg-amber-50 text-amber-800 border-amber-200' },
  potential_contractual_event: { label: '3. Potential Contractual Event', class: 'bg-purple-50 text-purple-800 border-purple-200' },
  notice_procedural_issue: { label: '4. Notice / Procedural Issue', class: 'bg-rose-50 text-rose-800 border-rose-200' },
  expert_reviewed_conclusion: { label: '5. Expert-Reviewed Conclusion', class: 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold' }
};

export function ContractReviewView() {
  const {
    activeProject,
    contractChecklist,
    updateContractChecklist,
    currentUser,
    logAudit
  } = useDLAYQ();

  const [selectedFamily, setSelectedFamily] = useState<'ALL' | 'NEC4' | 'JCT' | 'SCL_PROTOCOL' | 'HGCRA_1996' | 'CPR_PART_35'>('ALL');
  const [activeTab, setActiveTab] = useState<'timeline' | 'clauses' | 'clause31' | 'adjudication' | 'zclauses' | 'jct_template'>('timeline');

  // Interactive Notice Calculator State
  const [awarenessDate, setAwarenessDate] = useState('2026-02-18');
  const [contractFamily, setContractFamily] = useState<'NEC4' | 'JCT'>('NEC4');
  const [actualNoticeDate, setActualNoticeDate] = useState('2026-03-05');

  // Adjudication 28-day timetable state
  const [noticeOfAdjudicationDate, setNoticeOfAdjudicationDate] = useState('2026-03-01');
  const [hasExtensionAgreed, setHasExtensionAgreed] = useState(false);

  // NEC4 Clause 31.3 Programme Acceptance State
  const [progSubmissionDate, setProgSubmissionDate] = useState('2026-02-02');
  const [progAcceptanceStatus, setProgAcceptanceStatus] = useState<'accepted' | 'not_accepted' | 'no_response' | 'pending'>('no_response');
  const [nonAcceptanceReason, setNonAcceptanceReason] = useState<string>('none');

  // Timeline events state
  const [timelineEvents, setTimelineEvents] = useState<ContractTimelineEvent[]>(DEFAULT_CONTRACT_TIMELINE_EVENTS);
  const [timelineTypeFilter, setTimelineTypeFilter] = useState<string>('all');

  // Z-clauses state
  const [zClauses, setZClauses] = useState<ZClause[]>(DEFAULT_Z_CLAUSES);

  const filteredClauses = CONTRACT_REVIEW_CLAUSES.filter(c => {
    if (selectedFamily === 'ALL') return true;
    return c.contractFamily === selectedFamily;
  });

  const filteredTimeline = timelineEvents.filter(e => {
    if (timelineTypeFilter === 'all') return true;
    return e.eventType === timelineTypeFilter;
  });

  const noticeCalc = calculateNoticeDeadline(awarenessDate, contractFamily, actualNoticeDate);

  const handleStatusChange = (itemId: string, newStatus: ContractChecklistItem['status']) => {
    updateContractChecklist(itemId, { status: newStatus });
  };

  const toggleZClause = (id: string) => {
    setZClauses(prev => prev.map(z => z.id === id ? { ...z, activeInProject: !z.activeInProject } : z));
    logAudit('RULE_EDITED', 'rule', id, `Z-Clause ${id} active status toggled.`);
  };

  const computeAdjudicationDates = (startDateStr: string, extended: boolean) => {
    const start = new Date(startDateStr);
    const addDays = (d: Date, n: number) => {
      const copy = new Date(d);
      copy.setDate(copy.getDate() + n);
      return copy.toISOString().slice(0, 10);
    };

    return {
      noticeDate: startDateStr,
      referralDeadline: addDays(start, 7),
      responseDeadline: addDays(start, 14),
      replyDeadline: addDays(start, 21),
      decisionDeadline: addDays(start, extended ? 42 : 28)
    };
  };

  const adjTimetable = computeAdjudicationDates(noticeOfAdjudicationDate, hasExtensionAgreed);

  const computeClause31Deadlines = (subDate: string) => {
    const start = new Date(subDate);
    const deadline = new Date(start);
    deadline.setDate(deadline.getDate() + 14);
    const deadlineStr = deadline.toISOString().slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    const isPastDeadline = today > deadlineStr;

    return {
      submissionDate: subDate,
      pmResponseDeadline: deadlineStr,
      isPastDeadline,
      deemedAcceptedEligible: isPastDeadline && progAcceptanceStatus === 'no_response'
    };
  };

  const cl31Data = computeClause31Deadlines(progSubmissionDate);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#182338] tracking-tight">
              Contract Intelligence & Event Chronology
            </h1>
            <span className="font-mono text-[11px] font-semibold text-[#008C88] bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 rounded-md">
              NEC4 · JCT D&B · SCL Protocol · HGCRA 1996 · CPR Part 35
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-1.5">
            Contract event timeline, procedural notice countdown, Clause 31.3 acceptance, and bespoke Z-clause modifications.
          </p>
        </div>
      </div>

      {/* Mandatory Statutory & Legal Disclaimer Banner */}
      <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-4 text-xs text-amber-950 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold uppercase tracking-wider block text-amber-900 text-[11px]">
            Statutory & Legal Non-Entitlement Disclaimer (CPR Part 35 / SCL Protocol)
          </span>
          <p className="leading-relaxed text-amber-800 text-xs">
            DLAYQ provides forensic schedule diagnostics and contractual timeline structuring. The application does not automatically determine legal entitlement, financial compensation or contractual liability. All contractual determinations must be derived from the executed contract documents, factual evidence, and bespoke Z-clauses by qualified delay experts and legal counsel.
          </p>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-[#E2E8F0] pb-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveTab('timeline')}
          className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
            activeTab === 'timeline'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          Contract Event Timeline ({timelineEvents.length})
        </button>
        <button
          onClick={() => setActiveTab('clauses')}
          className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
            activeTab === 'clauses'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          Notice Window Calculator (NEC4 Cl. 61.3 / JCT)
        </button>
        <button
          onClick={() => setActiveTab('clause31')}
          className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
            activeTab === 'clause31'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          NEC4 Cl. 31.3 Programme Acceptance Tracker
        </button>
        <button
          onClick={() => setActiveTab('adjudication')}
          className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
            activeTab === 'adjudication'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          HGCRA 1996 28-Day Adjudication Timetable
        </button>
        <button
          onClick={() => setActiveTab('zclauses')}
          className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
            activeTab === 'zclauses'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          Bespoke Z-Clauses Register ({zClauses.filter(z => z.activeInProject).length} Active)
        </button>
        <button
          onClick={() => setActiveTab('jct_template')}
          className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
            activeTab === 'jct_template'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          JCT D&B 2016/2024 Template
        </button>
      </div>

      {/* TAB 1: CONTRACT EVENT TIMELINE */}
      {activeTab === 'timeline' && (
        <div className="space-y-5">
          {/* Classification Explainer */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4.5 shadow-xs space-y-2 text-xs">
            <span className="font-bold text-[#182338] block text-[11px] uppercase tracking-wider">5-Tier Contract Event Classification Hierarchy:</span>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-[10px]">
              {(Object.entries(EVENT_TYPE_BADGES) as [ContractEventType, typeof EVENT_TYPE_BADGES[ContractEventType]][]).map(([key, meta]) => (
                <div key={key} className={`rounded-lg border p-2.5 ${meta.class} space-y-0.5`}>
                  <span className="font-bold block uppercase">{meta.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#64748B] font-semibold">Filter Timeline:</span>
            <select
              value={timelineTypeFilter}
              onChange={e => setTimelineTypeFilter(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] p-2 text-xs bg-white text-[#182338] focus:outline-none focus:ring-2 focus:ring-[#008C88]/20 focus:border-[#008C88]"
            >
              <option value="all">All 5 Event Categories</option>
              <option value="programme_observation">1. Programme Observations</option>
              <option value="factual_delay_event">2. Factual Delay Events</option>
              <option value="potential_contractual_event">3. Potential Contractual Events</option>
              <option value="notice_procedural_issue">4. Notice / Procedural Issues</option>
              <option value="expert_reviewed_conclusion">5. Expert-Reviewed Conclusions</option>
            </select>
          </div>

          {/* Chronological Timeline Stream */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
            <div className="relative border-l-2 border-[#008C88] ml-4 pl-6 space-y-6">
              {filteredTimeline.map(ev => {
                const meta = EVENT_TYPE_BADGES[ev.eventType];
                return (
                  <div key={ev.id} className="relative space-y-1.5">
                    {/* Bullet marker */}
                    <div className="absolute -left-[31px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#008C88] shadow-xs" />

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-[#182338] tabular-nums">{ev.date}</span>
                        <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-md border ${meta.class}`}>
                          {meta.label}
                        </span>
                        <span className="font-mono text-[10px] text-[#008C88] bg-teal-50 border border-teal-200/80 px-2 py-0.5 rounded-md font-bold">
                          {ev.clauseReference}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] font-mono text-[#64748B]">
                        <span>Party: <strong className="text-[#182338]">{ev.contractualParty}</strong></span>
                        <span className="text-[#059669] font-semibold">[{ev.proceduralCompliance}]</span>
                      </div>
                    </div>

                    <h3 className="text-sm font-bold text-[#182338]">
                      {ev.title}
                    </h3>

                    <p className="text-xs text-[#182338] leading-relaxed font-medium">
                      {ev.description}
                    </p>

                    {(ev.associatedDelayEventId || ev.associatedEvidenceRef) && (
                      <div className="flex items-center gap-3 text-[11px] text-[#64748B] font-mono pt-1">
                        {ev.associatedDelayEventId && (
                          <span>Delay Event: <strong className="text-[#182338]">{ev.associatedDelayEventId}</strong></span>
                        )}
                        {ev.associatedEvidenceRef && (
                          <span>Evidence: <strong className="text-[#008C88]">{ev.associatedEvidenceRef}</strong></span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: NOTICE CALCULATOR & CLAUSES */}
      {activeTab === 'clauses' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-[#008C88]" />
                <h2 className="text-sm font-bold text-[#182338]">
                  Interactive Notice Window & Time-Bar Calculator (NEC4 Clause 61.3 / JCT)
                </h2>
              </div>
              <span className="text-[11px] font-mono text-[#64748B]">
                Project Contract: {activeProject.contractForm.split(' ')[0]}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#182338] mb-1.5">
                  Event Awareness Date
                </label>
                <input
                  type="date"
                  value={awarenessDate}
                  onChange={e => setAwarenessDate(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#182338] focus:border-[#008C88] focus:ring-2 focus:ring-[#008C88]/20 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#182338] mb-1.5">
                  Contract Framework
                </label>
                <select
                  value={contractFamily}
                  onChange={e => setContractFamily(e.target.value as any)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#182338] bg-white focus:border-[#008C88] focus:ring-2 focus:ring-[#008C88]/20 focus:outline-hidden"
                >
                  <option value="NEC4">NEC4 ECC (Clause 61.3: Strict 8-Week Time-Bar)</option>
                  <option value="JCT">JCT Design & Build (Clause 2.27: Notice Forthwith)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#182338] mb-1.5">
                  Actual Notice Served Date
                </label>
                <input
                  type="date"
                  value={actualNoticeDate}
                  onChange={e => setActualNoticeDate(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#182338] focus:border-[#008C88] focus:ring-2 focus:ring-[#008C88]/20 focus:outline-hidden"
                />
              </div>
            </div>

            <div className={`rounded-xl border p-4.5 text-xs space-y-1.5 ${
              noticeCalc.isTimeBarred
                ? 'border-red-200/80 bg-red-50/70 text-red-950'
                : 'border-emerald-200/80 bg-emerald-50/70 text-emerald-950'
            }`}>
              <div className="flex items-center justify-between font-bold">
                <span className="text-sm">
                  {noticeCalc.isTimeBarred ? 'POTENTIAL TIME-BAR RISK DETECTED' : 'CONTRACTUAL NOTICE TIMELY & COMPLIANT'}
                </span>
                <span className="font-mono text-xs tabular-nums">
                  {noticeCalc.daysElapsed} days elapsed / {noticeCalc.daysAllowed} days window
                </span>
              </div>
              <p className="font-medium">{noticeCalc.statusText}</p>
              <p className="text-[11px] text-[#64748B] pt-1.5 border-t border-slate-200/60 leading-relaxed italic">
                <strong className="text-[#182338]">Caveat:</strong> {noticeCalc.caveat}
              </p>
            </div>
          </div>

          {/* Framework Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <span className="font-semibold text-[#64748B] shrink-0">Filter Knowledge Base:</span>
            {[
              { id: 'ALL', label: 'All Modules' },
              { id: 'NEC4', label: 'NEC4 ECC' },
              { id: 'JCT', label: 'JCT D&B 2016/2024' },
              { id: 'SCL_PROTOCOL', label: 'SCL Delay Protocol' },
              { id: 'HGCRA_1996', label: 'Construction Act 1996' },
              { id: 'CPR_PART_35', label: 'CPR Part 35 Expert Duty' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedFamily(tab.id as any)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                  selectedFamily === tab.id
                    ? 'bg-[#0C1729] text-white font-semibold shadow-xs'
                    : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-slate-50 hover:text-[#182338]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Clauses List */}
          <div className="space-y-4">
            {filteredClauses.map(clause => (
              <div key={clause.id} className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#008C88] bg-teal-50 border border-teal-200/80 px-2 py-0.5 rounded-md">
                      {clause.clauseNumber}
                    </span>
                    <h3 className="text-sm font-bold text-[#182338]">{clause.title}</h3>
                  </div>
                  <span className="text-[10px] uppercase font-semibold text-[#64748B] font-mono">
                    {clause.contractFamily}
                  </span>
                </div>
                <p className="text-xs text-[#182338] leading-relaxed">{clause.summary}</p>
                <div className="rounded-lg bg-slate-50/70 p-3.5 border border-[#E2E8F0] space-y-1.5 text-xs">
                  <span className="font-semibold text-[#182338] block text-[11px] uppercase tracking-wide">Forensic Application:</span>
                  <p className="text-[11px] text-[#64748B] leading-relaxed">{clause.forensicImportance}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: NEC4 CLAUSE 31.3 PROGRAMME ACCEPTANCE */}
      {activeTab === 'clause31' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-5">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="text-base font-bold text-[#182338]">
              NEC4 Clause 31.3 Programme Acceptance & Cl. 32 Revision Tracker
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Under NEC4 Clause 31.3, the Project Manager has two (2) weeks to notify acceptance or contractual reasons for non-acceptance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-[#182338] mb-1.5">Programme Submission Date</label>
              <input
                type="date"
                value={progSubmissionDate}
                onChange={e => setProgSubmissionDate(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] p-2.5 text-xs text-[#182338] focus:border-[#008C88] focus:ring-2 focus:ring-[#008C88]/20 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#182338] mb-1.5">PM 2-Week Statutory Review Deadline</label>
              <div className="rounded-lg border border-[#E2E8F0] bg-slate-50/70 p-2.5 font-mono font-bold text-[#182338] text-xs tabular-nums">
                {cl31Data.pmResponseDeadline}
              </div>
            </div>
            <div>
              <label className="block font-semibold text-[#182338] mb-1.5">Project Manager Formal Status</label>
              <select
                value={progAcceptanceStatus}
                onChange={e => setProgAcceptanceStatus(e.target.value as any)}
                className="w-full rounded-lg border border-[#E2E8F0] p-2.5 text-xs text-[#182338] bg-white focus:border-[#008C88] focus:ring-2 focus:ring-[#008C88]/20 focus:outline-hidden"
              >
                <option value="no_response">No Response (2-Week Period Elapsed)</option>
                <option value="pending">Review Period In Progress</option>
                <option value="accepted">Accepted by Project Manager</option>
                <option value="not_accepted">Not Accepted (Reasons Notified)</option>
              </select>
            </div>
          </div>

          <div className={`rounded-xl border p-4.5 text-xs space-y-2 ${
            cl31Data.deemedAcceptedEligible
              ? 'border-amber-200/80 bg-amber-50/70 text-amber-950'
              : progAcceptanceStatus === 'accepted'
              ? 'border-emerald-200/80 bg-emerald-50/70 text-emerald-950'
              : 'border-[#E2E8F0] bg-slate-50/70 text-[#182338]'
          }`}>
            <span className="text-sm font-bold uppercase block">
              {cl31Data.deemedAcceptedEligible ? 'Clause 31.3 Default: Failure to Respond' : 'Status Summary'}
            </span>
            <p className="leading-relaxed">
              {cl31Data.deemedAcceptedEligible
                ? 'The Project Manager did not notify acceptance or reasons within the contractual 2-week window. Under NEC4 Clause 60.1(9), failure to reply within the required period may constitute a compensation event.'
                : 'Project Manager review is currently being monitored against standard NEC4 timescales.'}
            </p>
          </div>
        </div>
      )}

      {/* TAB 4: ADJUDICATION TIMETABLE */}
      {activeTab === 'adjudication' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-5">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="text-base font-bold text-[#182338]">
              UK Statutory 28-Day Adjudication Timetable (HGCRA 1996 / Construction Act)
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Section 108 of the Housing Grants, Construction and Regeneration Act 1996 grants the right to refer a dispute to adjudication at any time, requiring a binding decision within 28 calendar days.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-[#182338] mb-1.5">Notice of Adjudication Date</label>
              <input
                type="date"
                value={noticeOfAdjudicationDate}
                onChange={e => setNoticeOfAdjudicationDate(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] p-2.5 text-xs text-[#182338] focus:border-[#008C88] focus:ring-2 focus:ring-[#008C88]/20 focus:outline-hidden"
              />
            </div>
            <div className="flex items-center gap-3 pt-6">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#182338] text-xs">
                <input
                  type="checkbox"
                  checked={hasExtensionAgreed}
                  onChange={e => setHasExtensionAgreed(e.target.checked)}
                  className="rounded border-[#E2E8F0] text-[#008C88] focus:ring-[#008C88] h-4 w-4"
                />
                <span>Referring Party has agreed to 14-day statutory extension (Total: 42 Days)</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl border border-[#E2E8F0] p-3.5 bg-slate-50/70 space-y-1">
              <span className="font-mono text-[10px] text-[#008C88] font-bold block">DAY 0</span>
              <span className="font-bold text-[#182338] block">Notice of Adjudication</span>
              <span className="font-mono text-[#64748B] text-[11px] block tabular-nums">{adjTimetable.noticeDate}</span>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] p-3.5 bg-slate-50/70 space-y-1">
              <span className="font-mono text-[10px] text-[#008C88] font-bold block">DAY 7</span>
              <span className="font-bold text-[#182338] block">Referral Notice Deadline</span>
              <span className="font-mono text-[#64748B] text-[11px] block tabular-nums">{adjTimetable.referralDeadline}</span>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] p-3.5 bg-slate-50/70 space-y-1">
              <span className="font-mono text-[10px] text-[#008C88] font-bold block">DAY 14–21</span>
              <span className="font-bold text-[#182338] block">Response & Reply</span>
              <span className="font-mono text-[#64748B] text-[11px] block tabular-nums">{adjTimetable.responseDeadline}</span>
            </div>
            <div className="rounded-xl border border-[#008C88]/50 p-3.5 bg-teal-50/40 space-y-1">
              <span className="font-mono text-[10px] text-[#008C88] font-bold block">DAY {hasExtensionAgreed ? 42 : 28}</span>
              <span className="font-bold text-teal-900 block">Adjudicator&apos;s Decision</span>
              <span className="font-mono text-[#008C88] font-bold text-[11px] block tabular-nums">{adjTimetable.decisionDeadline}</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: BESPOKE Z-CLAUSES */}
      {activeTab === 'zclauses' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="text-base font-bold text-[#182338]">Bespoke Contract Amendments & Schedule Z-Clauses</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Custom employer amendments that alter standard risk allocation, time-bars, and concurrency rules.
            </p>
          </div>

          <div className="space-y-3">
            {zClauses.map(z => (
              <div
                key={z.id}
                className={`rounded-xl border p-4.5 text-xs space-y-2 transition-all shadow-xs ${
                  z.activeInProject ? 'border-[#008C88]/40 bg-white ring-1 ring-[#008C88]/10' : 'border-[#E2E8F0] bg-slate-50/60 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#008C88] bg-teal-50 border border-teal-200/80 px-2 py-0.5 rounded-md">
                      Clause {z.reference}
                    </span>
                    <h3 className="font-bold text-[#182338]">{z.title}</h3>
                  </div>
                  <button
                    onClick={() => toggleZClause(z.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      z.activeInProject ? 'bg-[#008C88] text-white hover:bg-[#007370]' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    {z.activeInProject ? 'Enforced in Project' : 'Disabled / Inactive'}
                  </button>
                </div>
                <p className="text-[#182338] font-medium">{z.modifiedRuleSummary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: JCT D&B 2016/2024 TEMPLATE */}
      {activeTab === 'jct_template' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
          <div className="border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#008C88]" />
              <h2 className="text-base font-bold text-[#182338]">
                JCT Design and Build 2016/2024 Forensic Review Template
              </h2>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Distinguishes JCT Relevant Events (Clause 2.26 - Extension of Time) from Relevant Matters (Clause 4.21 - Loss & Expense).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4.5 space-y-2">
              <span className="font-bold text-[#182338] block text-xs uppercase tracking-wide">
                Relevant Events (Clause 2.26 - Time Entitlement Only):
              </span>
              <ul className="list-disc pl-5 space-y-1 text-[#182338] text-[11px]">
                <li>2.26.1: Changes / Variations instructed by Employer.</li>
                <li>2.26.2: Postponement of any work instructed.</li>
                <li>2.26.3: Exceptionally adverse weather conditions.</li>
                <li>2.26.4: Loss or damage caused by Specified Perils.</li>
                <li>2.26.5: Civil commotion or strike action.</li>
                <li>2.26.12: Force majeure.</li>
              </ul>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4.5 space-y-2">
              <span className="font-bold text-[#182338] block text-xs uppercase tracking-wide">
                Relevant Matters (Clause 4.21 - Loss & Expense Entitlement):
              </span>
              <ul className="list-disc pl-5 space-y-1 text-[#182338] text-[11px]">
                <li>4.21.1: Variations instructed.</li>
                <li>4.21.2: Postponement instructions.</li>
                <li>4.21.3: Failure to give ingress or egress to site.</li>
                <li>4.21.5: Any impediment, prevention or default of Employer.</li>
              </ul>
              <p className="text-[10px] text-[#64748B] italic pt-1.5 border-t border-[#E2E8F0]">
                * Note: Adverse weather under 2.26.3 gives time relief only; no loss and expense entitlement exists under Clause 4.21.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
