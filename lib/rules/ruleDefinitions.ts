// DLAYQ — Forensic Decision Rules Repository
// Version-controlled machine-readable forensic rules (R01 to R10)
// Preserves rule versions, auditability, and deterministic evaluation logic

import { ForensicRuleDefinition } from '../types';

export const INITIAL_FORENSIC_RULES: ForensicRuleDefinition[] = [
  {
    id: 'R01',
    title: 'Programme Version Change Detection',
    version: '1.2.0',
    description: 'Detects material schedule variance between baseline and updated programme versions across activity dates, durations, and precedence logic.',
    inputFields: ['baseline_activities', 'update_activities', 'material_threshold_days'],
    conditions: [
      'Activity finish date delta != 0 days',
      'Activity duration delta != 0 days',
      'Predecessor dependency set modification'
    ],
    severity: 'moderate',
    explanation: 'Material changes to programme activities represent potential critical path deviations or scope adjustments that require forensic justification.',
    requiredSupportingEvidence: ['Schedule revision narrative', 'Change order register', 'Subcontractor progress records'],
    requiresApproval: false,
    effectiveDate: '2026-01-01',
    revisionHistory: [
      { version: '1.0.0', date: '2025-06-01', author: 'Forensic Methodology Panel', summary: 'Initial baseline variance rule' },
      { version: '1.2.0', date: '2026-01-01', author: 'Forensic Lead', summary: 'Added predecessor link delta tracking' }
    ],
    logicDescription: 'Flags any activity where finishVarianceDays > 0, durationVarianceDays != 0, or predecessor relationship sets differ between revisions.'
  },
  {
    id: 'R02',
    title: 'Forecast Project Completion Movement',
    version: '1.3.0',
    description: 'Identifies aggregate movement in forecast project completion date and isolates the critical activities driving the completion date shift.',
    inputFields: ['baseline_completion_date', 'update_completion_date', 'critical_path_activities'],
    conditions: [
      'Net project completion date shift > 0 calendar days',
      'At least one driving critical path activity delayed'
    ],
    severity: 'critical',
    explanation: 'Any slippage in contractual completion establishes prima facie delay to project completion under SCL Delay and Disruption Protocol Core Principle 4.',
    requiredSupportingEvidence: ['As-planned vs As-built comparison', 'Client programme acceptance log', 'Project Manager formal communication'],
    requiresApproval: true,
    effectiveDate: '2026-01-15',
    revisionHistory: [
      { version: '1.0.0', date: '2025-06-01', author: 'Forensic Methodology Panel', summary: 'Initial completion movement rule' },
      { version: '1.3.0', date: '2026-01-15', author: 'Technical Lead', summary: 'Threshold parameter tuning for UK working calendars' }
    ],
    logicDescription: 'Evaluates net difference in project calculated completion date. When variance > 0, traces contributing driving activities with float <= 0.'
  },
  {
    id: 'R03',
    title: 'Critical-Path Sensitivity & Float Depletion',
    version: '1.1.0',
    description: 'Identifies activities that have either migrated onto the critical path or suffered near-critical float depletion exceeding 50% of available float.',
    inputFields: ['baseline_total_float', 'update_total_float', 'critical_status'],
    conditions: [
      'Update Total Float <= 0 days',
      'OR (Baseline Total Float > 5 days AND Update Total Float <= 2 days)'
    ],
    severity: 'major',
    explanation: 'Activities that exhaust their total float transform into critical delays, directly threatening planned completion if unmitigated.',
    requiredSupportingEvidence: ['Precedence network calculation trace', 'Resource allocation log', 'Delay notice'],
    requiresApproval: false,
    effectiveDate: '2025-09-01',
    revisionHistory: [
      { version: '1.0.0', date: '2025-06-01', author: 'Forensic Methodology Panel', summary: 'Initial float erosion logic' },
      { version: '1.1.0', date: '2025-09-01', author: 'Senior Delay Analyst', summary: 'Added near-critical float threshold warning' }
    ],
    logicDescription: 'Checks if update activity has totalFloat <= 0 or experienced float erosion of >= 5 days.'
  },
  {
    id: 'R04',
    title: 'Progress Discrepancy & Record Inconsistency',
    version: '1.2.1',
    description: 'Cross-checks reported programme progress percentages against contemporaneous daily records, site diaries, and inspector inspection sheets.',
    inputFields: ['reported_progress_pct', 'contemporaneous_site_diary_records', 'inspection_certificates'],
    conditions: [
      'Reported progress > 0% with no corresponding site labour/plant diary entry',
      'Reported progress 100% missing signed completion record or handover sheet',
      'Discrepancy between reported physical progress and actual installed quantities'
    ],
    severity: 'major',
    explanation: 'Reported progress that conflicts with primary contemporaneous evidence cannot be relied upon in forensic delay analysis or expert evidence (CPR Part 35).',
    requiredSupportingEvidence: ['Clerk of Works daily diary', 'Weekly progress photos', 'Site measurement records'],
    requiresApproval: true,
    effectiveDate: '2026-02-01',
    revisionHistory: [
      { version: '1.0.0', date: '2025-08-01', author: 'Lead Auditor', summary: 'Initial diary corroboration rule' },
      { version: '1.2.1', date: '2026-02-01', author: 'Forensic Lead', summary: 'Aligned with SCL Protocol record keeping standards' }
    ],
    logicDescription: 'Flags activities where physical progress advances without corresponding daily site diary entries or where progress is claimed 100% without signed acceptance.'
  },
  {
    id: 'R05',
    title: 'Potential Employer-Risk Event Classification',
    version: '1.3.0',
    description: 'Flags delay events associated with Project Manager Instructions (PMI), late client design approvals, client access restrictions, or varied scope.',
    inputFields: ['delay_event_category', 'instruction_records', 'access_permits', 'rfi_logs'],
    conditions: [
      'Event involves Project Manager Instruction (PMI) changing scope/sequence',
      'Event involves Late Design Release or delayed RFI response beyond contractual turnaround',
      'Event involves delayed Site Possession or Worksite Handover'
    ],
    severity: 'critical',
    explanation: 'Under standard UK contracts (NEC4 Clause 60.1, JCT Clause 2.29), employer-caused events may entitle the contractor to an extension of time and financial relief.',
    requiredSupportingEvidence: ['Formal Project Manager Instruction', 'Dated Drawing Issue Register', 'Possession Handover Certificate'],
    requiresApproval: true,
    effectiveDate: '2026-01-10',
    revisionHistory: [
      { version: '1.0.0', date: '2025-06-01', author: 'Forensic Counsel', summary: 'Initial NEC/JCT employer event filter' },
      { version: '1.3.0', date: '2026-01-10', author: 'Senior Claims Consultant', summary: 'Added statutory undertaker interface cross-references' }
    ],
    logicDescription: 'Matches delay event category and linked documents against Employer Risk keywords (PMI, Design, Access, Variation, Possession).'
  },
  {
    id: 'R06',
    title: 'Potential Contractor-Risk Event Classification',
    version: '1.1.0',
    description: 'Flags delay events caused by contractor resource shortages, equipment breakdowns, defective workmanship, rework, or sequencing failures.',
    inputFields: ['delay_event_category', 'resource_logs', 'non_conformance_reports', 'subcontractor_notices'],
    conditions: [
      'Event involves plant breakdown, operator unavailability, or labour deficiency',
      'Event involves rework due to Non-Conformance Report (NCR)',
      'Event involves subcontractor abandonment or commercial dispute'
    ],
    severity: 'major',
    explanation: 'Delays caused by contractor default, resource limitations, or internal sequencing do not afford contractual extension of time entitlement.',
    requiredSupportingEvidence: ['Daily labour return', 'Non-Conformance Report (NCR)', 'Internal plant breakdown log'],
    requiresApproval: true,
    effectiveDate: '2025-10-15',
    revisionHistory: [
      { version: '1.0.0', date: '2025-06-01', author: 'Forensic Methodology Panel', summary: 'Initial contractor default classifier' },
      { version: '1.1.0', date: '2025-10-15', author: 'Auditor', summary: 'Included NCR quality defect triggers' }
    ],
    logicDescription: 'Matches delay event against Contractor Risk indicators (Plant Breakdown, Labour Shortage, NCR, Defective Work, Contractor Re-sequencing).'
  },
  {
    id: 'R07',
    title: 'Concurrent Delay Scrutiny Gate',
    version: '1.4.0',
    description: 'Identifies potentially overlapping Employer and Contractor delay events during the same time window. Enforces forensic caution; prohibits automated legal concurrency findings.',
    inputFields: ['active_delay_events', 'critical_path_overlap_window', 'competing_parties'],
    conditions: [
      'Two or more delay events have overlapping date windows (startA <= endB AND startB <= endA)',
      'At least one event is Employer-attributed and another is Contractor-attributed',
      'Both events impact the critical path or parallel driving paths'
    ],
    severity: 'critical',
    explanation: 'In accordance with SCL Protocol 2nd Edition (Guidance Core Principle 10) and English common law (Walter Lilly, Henry Boot), true legal concurrency requires rigorous contemporaneous critical path analysis rather than crude date overlap assumptions.',
    requiredSupportingEvidence: ['Detailed daily time-impact analysis', 'Window analysis model', 'Independent contemporaneous evidence for each branch'],
    requiresApproval: true,
    effectiveDate: '2026-02-15',
    revisionHistory: [
      { version: '1.0.0', date: '2025-06-01', author: 'Legal & Forensic Panel', summary: 'Initial overlap detection' },
      { version: '1.4.0', date: '2026-02-15', author: 'Forensic Lead & Legal Counsel', summary: 'Added strict SCL Protocol disclaimer prohibiting automated legal conclusions' }
    ],
    logicDescription: 'Detects overlapping time windows between Employer and Contractor delay events. Outputs a mandatory "FURTHER FORENSIC ANALYSIS REQUIRED" caveat.'
  },
  {
    id: 'R08',
    title: 'Evidence Corroboration & Sufficiency Review',
    version: '1.2.0',
    description: 'Evaluates the sufficiency of supporting documentation for each delay assertion, flagging unsupported factual claims and missing essential records.',
    inputFields: ['delay_event_evidence_ids', 'document_categories_present', 'unsubstantiated_assertions'],
    conditions: [
      'Delay event has zero supporting contemporaneous documents linked',
      'Assertion of cause lacks primary contemporary record (e.g., verbal instruction without confirmation in writing)',
      'Contradictory evidence exists on record without analytical reconciliation'
    ],
    severity: 'major',
    explanation: 'Tribunals and adjudicators require primary contemporaneous evidence over retrospective recollection. Unsubstantiated claims will fail evidential scrutiny.',
    requiredSupportingEvidence: ['At least 1 primary contemporaneous record (Site diary, Letter, PMI)', 'Factual correspondence within 7 days of event'],
    requiresApproval: false,
    effectiveDate: '2025-11-01',
    revisionHistory: [
      { version: '1.0.0', date: '2025-06-01', author: 'Forensic Reviewer', summary: 'Initial evidence threshold' },
      { version: '1.2.0', date: '2025-11-01', author: 'Forensic Lead', summary: 'Added contradictory evidence detection requirement' }
    ],
    logicDescription: 'Scores completeness: if supportingEvidenceCount === 0 => triggered critical; if contradictoryEvidenceCount > 0 without reconciliation => flag major warning.'
  },
  {
    id: 'R09',
    title: 'Contractual Notice Timing & Time-Bar Analysis',
    version: '1.3.0',
    description: 'Calculates candidate notice notification dates and evaluates compliance with NEC4 Clause 61.3 (8-week time-bar) and JCT notice requirements.',
    inputFields: ['event_awareness_date', 'notice_issued_date', 'contract_form', 'statutory_days_allowed'],
    conditions: [
      'Contract form == NEC4 AND days elapsed between event awareness and notice > 56 days (8 weeks)',
      'Contract form == JCT AND no notice of delay given within reasonable time'
    ],
    severity: 'critical',
    explanation: 'NEC4 Clause 61.3 states that if the Contractor does not notify a compensation event within eight weeks of becoming aware of the event, the Contractor is not entitled to a change in Prices, Completion Date or Key Date. (Subject to contractual amendments and PM notification duties).',
    requiredSupportingEvidence: ['Dated Early Warning Notice (EWN)', 'Dated Compensation Event Notice (CEN)', 'Proof of transmission/delivery'],
    requiresApproval: true,
    effectiveDate: '2026-01-20',
    revisionHistory: [
      { version: '1.0.0', date: '2025-06-01', author: 'Contracts Specialist', summary: 'Initial NEC 8-week calculator' },
      { version: '1.3.0', date: '2026-01-20', author: 'Forensic Counsel', summary: 'Added Project Manager Clause 61.3 duty carve-out note' }
    ],
    logicDescription: 'Calculates calendar days elapsed from event date to notice date. If > 56 days for NEC4, flags potential time-bar with full legal caveats.'
  },
  {
    id: 'R10',
    title: 'Expert Review & Forensic Gatekeeper',
    version: '1.0.0',
    description: 'Prevents an unapproved analytical hypothesis or provisional calculation from being described as a confirmed forensic expert conclusion in formal exports.',
    inputFields: ['event_review_status', 'independent_reviewer_approval', 'report_release_type'],
    conditions: [
      'Report release mode == Formal Forensic Expert Report',
      'Any delay event included lacks signed Independent Reviewer approval',
      'Causation marked as established without documented expert verification'
    ],
    severity: 'critical',
    explanation: 'Under CPR Part 35 and the SCL Delay Protocol, provisional analyst findings must never be misrepresented as certified expert opinions without rigorous independent peer review.',
    requiredSupportingEvidence: ['Independent Reviewer sign-off signature and date', 'Audited calculation trace', 'Declaration of Truth compliance'],
    requiresApproval: true,
    effectiveDate: '2025-06-01',
    revisionHistory: [
      { version: '1.0.0', date: '2025-06-01', author: 'Quality & Compliance Board', summary: 'Initial gatekeeper rule' }
    ],
    logicDescription: 'Checks if project or delay events have reviewStatus === "expert_approved". If not, forces report watermark to "DRAFT / PROVISIONAL HYPOTHESIS".'
  }
];
