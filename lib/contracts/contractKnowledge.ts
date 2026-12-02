// DLAYQ — UK Construction Contract Knowledge & Forensic Guidance Module
// Covers NEC4, JCT D&B, SCL Protocol 2nd Edition, HGCRA 1996, and CPR Part 35

import { ContractReviewClause, ContractChecklistItem } from '../types';
import { diffCalendarDays, addWorkingDays, formatDate, parseDate } from '../engine/cpm';

export const CONTRACT_REVIEW_CLAUSES: ContractReviewClause[] = [
  {
    id: 'NEC4_31_32',
    contractFamily: 'NEC4',
    clauseNumber: 'Clause 31 & 32',
    title: 'The Programme & Revised Programmes',
    summary: 'The Contractor submits revised programmes at the intervals stated in Contract Data showing actual progress, effects of compensation events, order of work, and float.',
    forensicImportance: 'Under NEC4, the Accepted Programme is the single baseline for assessing delay and compensation events. If a programme is not submitted or not accepted, assessment is conducted against the latest Accepted Programme or assessed by the Project Manager (Clause 64.1).',
    keyQuestions: [
      'Was the programme submitted within the required contractual interval (e.g. 4 weeks)?',
      'Did the Project Manager notify acceptance or rejection within two weeks of submission (Clause 31.3)?',
      'Does the revised programme contemporaneously incorporate compensation events and actual progress?',
      'Has total float and time risk allowance (TRA) been honestly differentiated?'
    ],
    timeBarDays: 14,
    caveatNotes: 'Failure by the PM to reply within two weeks may trigger deemed acceptance under NEC4 Clause 31.3 after formal reminder notice.'
  },
  {
    id: 'NEC4_61_3',
    contractFamily: 'NEC4',
    clauseNumber: 'Clause 61.3',
    title: 'Compensation Event Notification & 8-Week Time-Bar',
    summary: 'The Contractor notifies a compensation event within eight weeks of becoming aware of the event. If the Contractor fails to do so, there is no entitlement to change the Prices, the Completion Date or a Key Date.',
    forensicImportance: 'A strict contractual condition precedent under English and Scottish law (e.g. Northern Ireland Housing Executive v Healthy Buildings [2014] NICA 27). Applies to contractor notifications where the PM did not give an instruction.',
    keyQuestions: [
      'On what exact date did the Contractor become aware (or ought to have become aware) of the event?',
      'Was formal written notice issued within eight weeks (56 calendar days) of awareness?',
      'Did the event arise from a Project Manager Instruction (for which the PM was already obliged to notify under Clause 61.1, exempting the 8-week bar)?',
      'Were any Z-clause amendments modifying the 8-week window incorporated into the contract?'
    ],
    timeBarDays: 56,
    caveatNotes: 'The 8-week time-bar does not bar events for which the Project Manager was required to give notification (Clause 61.1). Always inspect Contract Data Part One for bespoke Z-clauses amending this timeframe.'
  },
  {
    id: 'NEC4_63_5',
    contractFamily: 'NEC4',
    clauseNumber: 'Clause 63.5',
    title: 'Delay to the Completion Date Assessment',
    summary: 'A delay to the Completion Date is assessed as the length of time that, due to the compensation event, planned Completion is later than planned Completion as shown on the Accepted Programme current at the dividing date.',
    forensicImportance: 'Mandates a prospective Time-Impact Analysis (TIA) against the Accepted Programme current at the dividing date, rather than retrospective as-built analysis.',
    keyQuestions: [
      'What was the precise dividing date under Clause 63.1?',
      'Was the Accepted Programme current at that dividing date used as the analysis baseline?',
      'Has the delay to planned Completion been separated from subsequent contractor delays?'
    ],
    caveatNotes: 'Prospective assessment is required contemporaneously. If assessing retrospectively in adjudication/litigation, contemporary records and actual critical path delay are examined.'
  },
  {
    id: 'JCT_2_27_28',
    contractFamily: 'JCT',
    clauseNumber: 'Clause 2.27 & 2.28',
    title: 'Notice of Delay & Relevant Events',
    summary: 'The Contractor must give written notice forthwith of any delay occurring or likely to occur, specifying the cause and whether it is a Relevant Event.',
    forensicImportance: 'Under JCT Standard Building Contract and D&B, giving notice is a contractual obligation. Whether it operates as a strict condition precedent depends on specific bespoke contract amendments.',
    keyQuestions: [
      'Did the Contractor serve notice "forthwith" upon the delay becoming apparent?',
      'Did the notice identify the specific statutory or contract Relevant Event (e.g. Clause 2.29.1 variations, 2.29.2 late instructions, 2.29.8 exceptionally adverse weather)?',
      'Were particulars and expected delay duration submitted as soon as reasonably practicable?'
    ],
    caveatNotes: 'Under unamended JCT D&B, notice is rarely an absolute condition precedent barring entitlement (Steria Ltd v Sigma Wireless Communications [2008]), but bespoke amendments often insert strict time-bars.'
  },
  {
    id: 'JCT_2_29',
    contractFamily: 'JCT',
    clauseNumber: 'Clause 2.29',
    title: 'Relevant Events Register',
    summary: 'Lists the contract events justifying an Extension of Time (EOT), including Employer instructions, late information, impediment, and statutory undertaker delays.',
    forensicImportance: 'Distinguishes between compensable employer risk events and neutral events (e.g. weather, force majeure) which grant time relief without loss and expense.',
    keyQuestions: [
      'Does the event match an express head of Relevant Event under Clause 2.29?',
      'Is the event also a Relevant Matter under Clause 4.20 entitling the Contractor to direct loss and/or expense?'
    ],
    caveatNotes: 'Adverse weather qualifies only if "exceptionally adverse" verified against long-term meteorological averages (Met Office 10-year return period).'
  },
  {
    id: 'SCL_PROTOCOL_CORE',
    contractFamily: 'SCL_PROTOCOL',
    clauseNumber: 'Core Principles 1-22',
    title: 'SCL Delay and Disruption Protocol (2nd Edition, 2017)',
    summary: 'Best-practice guidelines for managing delay, concurrency, float, and record-keeping on construction projects.',
    forensicImportance: 'Universally cited in UK dispute resolution, adjudication, and TCC proceedings. Establishes the authoritative analytical framework.',
    keyQuestions: [
      'Contemporaneous Analysis: Has the delay analysis been performed contemporaneously or using a recognised retrospective technique (Time Impact, Collapsed As-Built, Windows)?',
      'Float Ownership: Is project float owned by whichever party uses it first, unless contract expressly states otherwise (Core Principle 8)?',
      'Concurrency (Core Principle 10): True concurrency requires two competing delay events of equal potency occurring over the same critical window.'
    ],
    caveatNotes: 'The SCL Protocol is a guidance document, not a statute or contract terms, unless expressly incorporated into contract documentation.'
  },
  {
    id: 'HGCRA_1996',
    contractFamily: 'HGCRA_1996',
    clauseNumber: 'Section 108',
    title: 'Statutory Right to Adjudication (Construction Act 1996)',
    summary: 'A party to a construction contract has the statutory right to refer a dispute arising under the contract to adjudication at any time (28-day decision timetable).',
    forensicImportance: 'Demands that forensic delay submissions and evidence registers be structured, self-contained, and demonstrable within a compressed 28-day statutory procedure.',
    keyQuestions: [
      'Has a crystallized dispute arisen between the parties prior to referring to adjudication?',
      'Is the delay analysis auditable with an unbroken chain of causality from contemporaneous evidence to critical path impact?'
    ],
    caveatNotes: 'Adjudicators have limited time to digest complex programmes; clarity of executive narrative, Gantt variance charts, and evidence cross-references is paramount.'
  },
  {
    id: 'CPR_PART_35',
    contractFamily: 'CPR_PART_35',
    clauseNumber: 'CPR 35 & PD 35',
    title: 'Expert Evidence & Overriding Duty to the Court',
    summary: 'An expert witness in delay analysis owes an overriding duty to the court to provide objective, unbiased opinion on matters within their expertise, which overrides any obligation to the party instructing them.',
    forensicImportance: 'Every expert forensic report must comply with Practice Direction 35, include the mandatory Statement of Truth, and state all material facts including those adverse to the appointing party.',
    keyQuestions: [
      'Does the report contain a statement that the expert understands and has complied with their duty to the court?',
      'Does the report distinguish between facts within the analyst’s knowledge and facts assumed from instructions?',
      'Has the expert acknowledged where records are incomplete or where alternative delay causes could exist?'
    ],
    caveatNotes: 'An expert who acts as an advocate rather than an objective advisor risks judicial sanction or total rejection of evidence (e.g. Imperial Chemical Industries v Merit Merrell Technology [2018] EWHC 1577 (TCC)).'
  }
];

export const INITIAL_CONTRACT_CHECKLIST: ContractChecklistItem[] = [
  {
    id: 'CHK-01',
    clauseId: 'NEC4_31_32',
    question: 'Is there an up-to-date Accepted Programme agreed within the last 4 weeks?',
    status: 'compliant',
    notes: 'Programme Rev 00 formally accepted as baseline. Rev 01 submitted and awaiting acceptance.',
    relatedDelayEventIds: ['DE-01', 'DE-02'],
    lastAssessedDate: '2026-03-01',
    assessedBy: 'Forensic Analyst'
  },
  {
    id: 'CHK-02',
    clauseId: 'NEC4_61_3',
    question: 'Have all candidate employer delay events been notified within 8 weeks of Contractor awareness?',
    status: 'action_required',
    notes: 'Event DE-01 (Late Design Information) was notified on day 28 (compliant). Event DE-02 (Site Access) requires formal confirmation of Project Manager instruction date.',
    relatedDelayEventIds: ['DE-01', 'DE-02'],
    lastAssessedDate: '2026-03-02',
    assessedBy: 'Forensic Analyst'
  },
  {
    id: 'CHK-03',
    clauseId: 'SCL_PROTOCOL_CORE',
    question: 'Are competing delay causes evaluated contemporaneously to prevent premature legal concurrency assertions?',
    status: 'under_review',
    notes: 'Case C exhibits simultaneous contractor crane breakdown and employer drawing delay. SCL Core Principle 10 applied.',
    relatedDelayEventIds: ['DE-03'],
    lastAssessedDate: '2026-03-03',
    assessedBy: 'Independent Reviewer'
  },
  {
    id: 'CHK-04',
    clauseId: 'CPR_PART_35',
    question: 'Does the evidence trail distinguish clearly between schedule observations, factual documents, and expert inferences?',
    status: 'compliant',
    notes: 'Full traceability graph implemented. All factual statements link to primary contemporaneous records.',
    relatedDelayEventIds: ['DE-01', 'DE-02', 'DE-03'],
    lastAssessedDate: '2026-03-04',
    assessedBy: 'Lead Delay Expert'
  }
];

/**
 * Notice Window Calculator for NEC4 8-Week Clause 61.3 & JCT Notice periods.
 */
export function calculateNoticeDeadline(
  eventAwarenessDateStr: string,
  contractFamily: 'NEC4' | 'JCT' = 'NEC4',
  actualNoticeDateStr?: string
): {
  awarenessDate: string;
  deadlineDate: string;
  daysAllowed: number;
  daysElapsed: number;
  isTimeBarred: boolean;
  statusText: string;
  caveat: string;
} {
  const daysAllowed = contractFamily === 'NEC4' ? 56 : 28; // 8 weeks for NEC4, reasonable benchmark 28d for JCT
  const deadlineDate = addWorkingDays(eventAwarenessDateStr, Math.round(daysAllowed * (5 / 7))); // Or calendar days:
  // For calendar days:
  const awareDate = parseDate(eventAwarenessDateStr);
  const deadlineCalendar = new Date(awareDate.getTime() + daysAllowed * 24 * 60 * 60 * 1000);
  const deadlineDateStr = formatDate(deadlineCalendar);

  const evalDate = actualNoticeDateStr || new Date().toISOString().slice(0, 10);
  const daysElapsed = diffCalendarDays(eventAwarenessDateStr, evalDate);
  const isTimeBarred = daysElapsed > daysAllowed;

  let statusText = '';
  if (actualNoticeDateStr) {
    statusText = isTimeBarred
      ? `Notice served on ${actualNoticeDateStr} (${daysElapsed} days from awareness). EXCEEDS contractual window of ${daysAllowed} days.`
      : `Notice served on ${actualNoticeDateStr} (${daysElapsed} days from awareness). Timely and within the ${daysAllowed}-day window.`;
  } else {
    const daysRemaining = daysAllowed - daysElapsed;
    statusText = daysRemaining > 0
      ? `No notice recorded. ${daysRemaining} calendar days remaining before the ${daysAllowed}-day deadline (${deadlineDateStr}).`
      : `No notice recorded. Deadline (${deadlineDateStr}) EXPIRED by ${Math.abs(daysRemaining)} days.`;
  }

  return {
    awarenessDate: eventAwarenessDateStr,
    deadlineDate: deadlineDateStr,
    daysAllowed,
    daysElapsed,
    isTimeBarred,
    statusText,
    caveat: contractFamily === 'NEC4'
      ? 'NEC4 Clause 61.3 Caveat: If the Project Manager was obligated to notify under Clause 61.1 (e.g. formal instruction or changed decision), the 8-week time-bar does not extinguish entitlement. Verify contract Z-clauses.'
      : 'JCT Notice Caveat: Unamended JCT clauses require notice "forthwith", but typically do not operate as strict conditions precedent unless bespoke amendments provide clear time-bar language.'
  };
}
