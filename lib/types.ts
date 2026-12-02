// DLAYQ — Forensic Delay Intelligence Platform
// Core Domain Types & Data Contracts

export type UserRole = 'admin' | 'analyst' | 'reviewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organisation: string;
}

export interface Organisation {
  id: string;
  name: string;
  code: string;
  jurisdiction: 'UK' | 'England & Wales' | 'Scotland' | 'Northern Ireland';
  currency: 'GBP';
}

export type ContractFormType =
  | 'NEC4 ECC Option A (Priced Contract with Activity Schedule)'
  | 'NEC4 ECC Option C (Target Contract with Activity Schedule)'
  | 'JCT Design and Build 2016/2024'
  | 'JCT Standard Building Contract'
  | 'FIDIC Yellow Book (Plant & Design-Build)'
  | 'Bespoke UK Infrastructure Agreement';

export interface Project {
  id: string;
  reference: string;
  title: string;
  client: string;
  contractor: string;
  contractForm: ContractFormType;
  currency: 'GBP';
  plannedCompletionDate: string; // ISO date YYYY-MM-DD
  forecastCompletionDate: string; // ISO date YYYY-MM-DD
  baselineProgrammeId: string;
  currentProgrammeId: string;
  reviewStatus: 'draft' | 'under_review' | 'expert_approved' | 'rejected';
  reviewerNotes?: string;
  reviewerName?: string;
  reviewerDate?: string;
  synthetic: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProgrammeType = 'baseline' | 'revised' | 'update' | 'as_built';

export interface PredecessorLink {
  predecessorId: string;
  relationship: 'FS' | 'SS' | 'FF' | 'SF';
  lagDays: number;
}

export interface ProgrammeActivity {
  id: string;
  programmeId: string;
  activityId: string;
  name: string;
  wbs: string;
  originalDuration: number; // working days
  remainingDuration: number; // working days
  actualStart?: string;
  actualFinish?: string;
  plannedStart: string;
  plannedFinish: string;
  forecastStart: string;
  forecastFinish: string;
  predecessors: PredecessorLink[];
  calendarRef: string;
  totalFloat: number;
  completionPercentage: number;
  responsibleParty: string; // e.g., 'Main Contractor', 'Employer / Designer', 'Piling Subcontractor'
  isCritical?: boolean;
  criticalityTier?: 'critical' | 'near_critical' | 'non_critical';
  earlyStart?: string;
  earlyFinish?: string;
  lateStart?: string;
  lateFinish?: string;
}

export interface ProgrammeVersion {
  id: string;
  projectId: string;
  name: string;
  code: string; // e.g. 'REV-00', 'UPD-01'
  type: ProgrammeType;
  dataDate: string;
  fileRef: string;
  fileHash: string;
  uploadedAt: string;
  uploadedBy: string;
  activityCount: number;
  calculatedCompletionDate: string;
  isBaseline: boolean;
  activities: ProgrammeActivity[];
}

export interface ActivityVariance {
  activityId: string;
  name: string;
  wbs: string;
  status: 'unchanged' | 'modified' | 'added' | 'deleted';
  baselineStart?: string;
  baselineFinish?: string;
  updateStart?: string;
  updateFinish?: string;
  startVarianceDays: number;
  finishVarianceDays: number;
  baselineDuration?: number;
  updateDuration?: number;
  durationVarianceDays: number;
  baselineFloat?: number;
  updateFloat?: number;
  floatVarianceDays: number;
  baselineCritical: boolean;
  updateCritical: boolean;
  criticalPathChange: 'remained_critical' | 'became_critical' | 'dropped_from_critical' | 'non_critical';
  predecessorsChanged: boolean;
  baselineProgress?: number;
  updateProgress?: number;
  responsibleParty: string;
}

export interface ProgrammeComparisonResult {
  baselineId: string;
  updateId: string;
  baselineName: string;
  updateName: string;
  dataDate: string;
  baselineCompletionDate: string;
  updateCompletionDate: string;
  completionVarianceDays: number; // Positive = delayed completion
  addedCount: number;
  deletedCount: number;
  modifiedCount: number;
  newlyCriticalCount: number;
  criticalPathMovement: string[];
  variances: ActivityVariance[];
  calculationAssumptions: string[];
  calculationLimitations: string[];
}

export type RuleSeverity = 'critical' | 'major' | 'moderate' | 'informational';

export interface RuleRevision {
  version: string;
  date: string;
  author: string;
  summary: string;
}

export interface ForensicRuleDefinition {
  id: string; // e.g., 'R01', 'R02', ... 'R10'
  title: string;
  version: string;
  author?: string;
  category?: string;
  description: string;
  inputFields: string[];
  conditions: string[];
  severity: RuleSeverity;
  explanation: string;
  requiredSupportingEvidence: string[];
  requiresApproval: boolean;
  effectiveDate: string;
  revisionHistory: RuleRevision[];
  logicDescription: string;
  calculationLogic?: string;
  evidenceRequirements?: string[];
  exceptionsAndLimitations?: string[];
  humanReviewRequired?: boolean;
}

export interface RuleEvaluationResult {
  ruleId: string;
  ruleVersion: string;
  ruleTitle: string;
  triggered: boolean;
  severity: RuleSeverity;
  findings: string[];
  recommendedAction: string;
  affectedActivityIds: string[];
  evaluatedAt: string;
  evidenceCompletenessScore: number; // 0 to 100
}

export type CandidateResponsibleParty =
  | 'Employer'
  | 'Contractor'
  | 'Subcontractor'
  | 'Neutral / Force Majeure'
  | 'Shared / Concurrent'
  | 'Undetermined';

export type DelayReviewStatus =
  | 'draft'
  | 'under_review'
  | 'analyst_finding'
  | 'expert_approved'
  | 'rejected'
  | 'further_analysis_required';

export interface DelayEvent {
  id: string;
  projectId: string;
  eventCode: string; // e.g. 'DE-01'
  title: string;
  description: string;
  category:
    | 'Late Design Information'
    | 'Restricted Site Access'
    | 'Employer Variation / Instruction'
    | 'Contaminated Ground / Physical Obstruction'
    | 'Adverse Weather Event'
    | 'Contractor Resource Deficiency'
    | 'Contractor Sequencing Re-alignment'
    | 'Third-party Statutory Undertaker'
    | 'Competing Delay Event';
  startDate: string;
  endDate: string;
  affectedActivityIds: string[];
  candidateResponsibleParty: CandidateResponsibleParty;
  affectedMilestone: string;
  delayImpactDays: number; // Gross schedule variance
  criticalDelayDays: number; // Net critical path delay substantiated
  supportingEvidenceIds: string[];
  contradictoryEvidenceIds: string[];
  missingEvidenceNotes: string[];
  ruleResults: RuleEvaluationResult[];
  reviewStatus: DelayReviewStatus;
  reviewerDecision?: {
    status: DelayReviewStatus;
    notes: string;
    decidedBy: string;
    decidedAt: string;
  };
  causationEstablished: boolean;
  causationNotes: string;
  contractNoticeCompliance?: {
    clause: string;
    noticeGivenDate?: string;
    requiredWindowDays: number;
    deadlineDate?: string;
    isCompliant: boolean;
    caveat: string;
  };
  updatedAt: string;
}

export type DocumentCategory =
  | 'Site Diary'
  | 'Progress Report'
  | 'Meeting Minutes'
  | 'Employer Instruction'
  | 'Contract Correspondence'
  | 'Early Warning Notice'
  | 'Compensation Event Notice'
  | 'Design Submission'
  | 'Access Record'
  | 'Resource Report';

export type EvidenceTier =
  | 'verified_source_fact'
  | 'ai_suggested_relationship'
  | 'analytical_inference'
  | 'conflicting_evidence'
  | 'missing_evidence'
  | 'expert_approved_conclusion';

export interface ExtractedFact {
  id: string;
  statement: string;
  sourceLocation: string; // e.g., 'Page 2, Item 4.1'
  candidateActivityIds: string[];
  candidateDate: string;
  confidence: number; // 0.0 - 1.0
  status: 'pending' | 'accepted' | 'edited' | 'rejected';
  evidenceTier?: EvidenceTier;
  analystNote?: string;
}

export interface EvidenceDocument {
  id: string;
  projectId: string;
  title: string;
  documentType: DocumentCategory;
  date: string;
  originatingParty: string;
  reference: string;
  fileSize: string;
  rawText: string;
  extractedFacts: ExtractedFact[];
  status: 'ingested' | 'analyst_verified' | 'rejected';
  tier?: EvidenceTier;
  uploadedAt: string;
  uploadedBy: string;
  fileHash: string;
}

export interface ContractReviewClause {
  id: string;
  contractFamily: 'NEC4' | 'JCT' | 'SCL_PROTOCOL' | 'HGCRA_1996' | 'CPR_PART_35';
  clauseNumber: string;
  title: string;
  summary: string;
  forensicImportance: string;
  keyQuestions: string[];
  timeBarDays?: number;
  caveatNotes: string;
}

export interface ContractChecklistItem {
  id: string;
  clauseId: string;
  question: string;
  status: 'compliant' | 'potential_time_bar' | 'action_required' | 'not_applicable' | 'under_review';
  notes: string;
  relatedDelayEventIds: string[];
  lastAssessedDate: string;
  assessedBy: string;
}

export interface CalculationTrace {
  id: string;
  findingTitle: string;
  targetEntityId: string;
  calculatedAt: string;
  engineVersion: string;
  standardsCompliance: string[];
  inputs: Record<string, any>;
  assumptions: string[];
  intermediateCalculations: {
    step: number;
    description: string;
    formula?: string;
    value: any;
  }[];
  rulesEvaluated: {
    ruleId: string;
    version: string;
    triggered: boolean;
    effect: string;
  }[];
  finalResult: {
    summary: string;
    varianceDays?: number;
    criticalDelayDays?: number;
    entitlementClassification?: string;
  };
  limitations: string[];
}

export interface AuditLogEntry {
  id: string;
  sequenceNumber?: number;
  projectId: string;
  timestamp: string;
  userEmail: string;
  userName: string;
  userRole: UserRole;
  actionType:
    | 'SCHEDULE_IMPORTED'
    | 'PROGRAMME_COMPARED'
    | 'RULE_EVALUATED'
    | 'EVIDENCE_INGESTED'
    | 'FACT_VERIFIED'
    | 'DELAY_EVENT_CREATED'
    | 'DELAY_EVENT_UPDATED'
    | 'REVIEWER_DECISION'
    | 'REPORT_GENERATED'
    | 'RULE_EDITED'
    | 'SYSTEM_TEST_RUN'
    | 'PILOT_ORGANIZATION_UPDATED';
  entityType: 'project' | 'programme' | 'evidence' | 'delay_event' | 'rule' | 'report' | 'organisation';
  entityId: string;
  details: string;
  fileHash?: string;
  ruleVersion?: string;
  previousHash?: string;
  currentHash?: string;
  action?: string;
  sha256Hash?: string;
}

export type GoldenCaseId =
  | 'CASE_01'
  | 'CASE_02'
  | 'CASE_03'
  | 'CASE_04'
  | 'CASE_05'
  | 'CASE_06'
  | 'CASE_07'
  | 'CASE_08'
  | 'CASE_09'
  | 'CASE_10'
  | 'CASE_11'
  | 'CASE_12'
  | 'CASE_13'
  | 'CASE_14'
  | 'CASE_15'
  | 'CASE_A'
  | 'CASE_B'
  | 'CASE_C'
  | 'CASE_D'
  | 'CASE_E'
  | 'CASE_F'
  | 'CASE_G'
  | 'CASE_H'
  | 'CASE_I'
  | 'CASE_J';

export interface GoldenTestCase {
  id: GoldenCaseId;
  code: string;
  name: string;
  categoryScenario: string;
  sector: string;
  description: string;
  baselineData: {
    programmeName: string;
    dataDate: string;
    plannedCompletion: string;
    activities: Partial<ProgrammeActivity>[];
  };
  updateData: {
    programmeName: string;
    dataDate: string;
    forecastCompletion: string;
    activities: Partial<ProgrammeActivity>[];
  };
  evidenceDocuments: Partial<EvidenceDocument>[];
  delayEvent: Partial<DelayEvent>;
  expectedResults: {
    completionVarianceDays: number;
    criticalDelayDays: number;
    criticalPathActivities: string[];
    triggeredRuleIds: string[];
    expectedConcurrency: boolean;
    recommendedParty: CandidateResponsibleParty;
    causationEstablished: boolean;
  };
  assertions: {
    id: string;
    name: string;
    description: string;
    evaluate: (comparison: ProgrammeComparisonResult, ruleResults: RuleEvaluationResult[]) => {
      passed: boolean;
      expected: string;
      actual: string;
      trace: string;
    };
  }[];
  knownLimitations?: string[];
  reviewerComments?: string;
}

export interface PilotOrganisation {
  id: string;
  name: string;
  code: string;
  tier: 'Essential' | 'Professional' | 'Enterprise' | 'Paid Evaluation';
  monthlyFeeGBP: number;
  onboardingFeeGBP: number;
  startDate: string;
  renewalDate: string;
  status: 'active' | 'onboarding' | 'completed';
  contactLead: {
    name: string;
    email: string;
    role: string;
  };
  checklist: {
    id: string;
    item: string;
    completed: boolean;
    notes: string;
  }[];
  usage: {
    projectsActive: number;
    schedulesImported: number;
    rulesEvaluated: number;
    reportsExported: number;
    evidenceDocuments: number;
  };
  feedbackLog: {
    id: string;
    date: string;
    category: 'Usability' | 'Analytical Methodology' | 'Contract Review' | 'Performance' | 'Feature Request';
    comment: string;
    status: 'Logged' | 'Under Review' | 'Resolved';
  }[];
}

/* -------------------------------------------------------------------------- */
/*  PHASE 3 EXTENDED FORENSIC DOMAIN TYPES                                    */
/* -------------------------------------------------------------------------- */

export interface TimeWindow {
  id: string;
  windowNumber: number;
  title: string;
  startDate: string;
  endDate: string;
  baselineProgrammeId: string;
  baselineName: string;
  updateProgrammeId: string;
  updateName: string;
  asPlannedCompletion: string;
  forecastCompletion: string;
  windowVarianceDays: number;
  criticalPathActivities: string[];
  floatConsumedDays: number;
  progressAchievedPercent: number;
  progressPlannedPercent: number;
  relationshipChangesCount: number;
  concurrencyRisk: 'None' | 'Potential' | 'Active Concurrency';
  dominantDelayDriver: string;
  dominantParty: string;
  notes: string;
  limitations: string[];
}

export interface CausationNode {
  id: string;
  type:
    | 'source_programme'
    | 'activity_change'
    | 'delay_mechanism'
    | 'supporting_evidence'
    | 'contradictory_evidence'
    | 'analytical_rule'
    | 'completion_impact'
    | 'expert_decision';
  label: string;
  detail: string;
  status?: string;
  date?: string;
  sourceRef?: string;
  isAiSuggested?: boolean;
  confidence?: number;
  uncertaintyDegree?: 'Definite' | 'Probable' | 'Plausible Hypothesis' | 'Contested / Uncertain';
}

export interface CausationLink {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  label: string;
  isVerified: boolean;
  isContradictory?: boolean;
}

export interface CausationGraphData {
  eventId: string;
  eventCode: string;
  eventTitle: string;
  nodes: CausationNode[];
  links: CausationLink[];
  competingHypotheses: {
    id: string;
    title: string;
    proponent: string;
    description: string;
    plausibility: 'High' | 'Medium' | 'Low';
    evidentiaryBacking: string;
  }[];
  causationEstablished: boolean;
  expertDetermination: string;
}

export interface MethodologyChangelogEntry {
  id: string;
  date: string;
  ruleId: string;
  version: string;
  author: string;
  changeSummary: string;
  justification: string;
  effectiveFrom: string;
  status: 'active' | 'retired' | 'superseded';
  replacedByRuleId?: string;
}

export interface MethodologyPackage {
  packageId: string;
  name: string;
  version: string;
  author: string;
  organization: string;
  createdDate: string;
  effectiveDate: string;
  isFrozen: boolean;
  frozenAt?: string;
  frozenBy?: string;
  checksum: string;
  rules: ForensicRuleDefinition[];
  changelog: MethodologyChangelogEntry[];
  linkedGoldenCaseIds: string[];
}

export type ContractEventType =
  | 'programme_observation'
  | 'factual_delay_event'
  | 'potential_contractual_event'
  | 'notice_procedural_issue'
  | 'expert_reviewed_conclusion';

export interface ContractTimelineEvent {
  id: string;
  date: string;
  eventType: ContractEventType;
  title: string;
  clauseReference: string;
  contractualParty: 'Employer' | 'Contractor' | 'Project Manager' | 'Supervisor' | 'Tribunal';
  description: string;
  associatedDelayEventId?: string;
  associatedEvidenceRef?: string;
  proceduralCompliance: 'Compliant' | 'Late Notice (Potential Time-Bar)' | 'Under Review' | 'Not Applicable';
  expertReviewStatus: 'draft' | 'under_review' | 'expert_approved' | 'rejected';
}

export interface TraceabilityMatrixRow {
  id: string;
  documentRef: string;
  documentTitle: string;
  documentType: string;
  pageRef: string;
  factStatement: string;
  evidenceTier: EvidenceTier;
  candidateActivityId: string;
  delayEventCode: string;
  delayEventTitle: string;
  ruleId: string;
  isContradicted: boolean;
  contradictionNotes?: string;
  expertApprovalStatus: 'verified' | 'provisional' | 'query';
}

export interface ReviewerObservation {
  id: string;
  reviewerName: string;
  reviewerCredentials: string;
  date: string;
  targetType: 'programme' | 'activity' | 'rule' | 'evidence' | 'delay_event' | 'conclusion';
  targetId: string;
  title: string;
  calculationReproduced: boolean;
  status: 'approved' | 'rejected' | 'query' | 'further_evidence_required';
  findings: string;
  caveatNotes: string;
}

export interface CommercialPilotAgreement {
  id: string;
  customerOrg: string;
  contactName: string;
  contactEmail: string;
  agreementRef: string;
  pilotScope: string;
  tier: 'Scoped Paid Evaluation' | 'Onboarding and Integration' | 'Essential' | 'Professional' | 'Enterprise';
  feeGBP: number;
  startDate: string;
  endDate: string;
  paymentStatus: 'Paid' | 'Invoiced' | 'Pending Purchase Order' | 'Awaiting Settlement';
  deliverables: {
    id: string;
    title: string;
    status: 'Completed' | 'In Progress' | 'Scheduled';
    completionDate?: string;
  }[];
  acceptanceCriteria: {
    id: string;
    criterion: string;
    met: boolean;
    evidenceNotes: string;
  }[];
  feedbackRecords: {
    id: string;
    date: string;
    rating: number; // 1-5
    userRole: string;
    comments: string;
  }[];
  issuesLog: {
    id: string;
    title: string;
    severity: 'Low' | 'Medium' | 'High';
    status: 'Open' | 'Resolved';
    resolution?: string;
  }[];
  finalEvaluation: {
    evaluatedOn?: string;
    evaluatedBy?: string;
    recommendation: 'Convert to Annual Licence' | 'Extend Evaluation' | 'Concluded Without Conversion';
    annualTierProposed: 'Essential' | 'Professional' | 'Enterprise';
    annualFeeProposedGBP: number;
    notes: string;
  };
}

export interface AnnualSubscriptionRecord {
  id: string;
  orgName: string;
  tier: 'Essential' | 'Professional' | 'Enterprise';
  annualFeeGBP: number;
  monthlyFeeGBP: number;
  contractStartDate: string;
  anniversaryDate: string;
  renewalDate: string;
  renewalStatus: 'Active' | 'Upcoming Renewal (30d)' | 'Renewed' | 'Under Renegotiation';
  userSeatLimit: number;
  activeUsers: number;
  programmeLimit: number;
  activeProgrammes: number;
  storageGBAllocated: number;
  storageGBUsed: number;
  dedicatedSLA: string;
  revenueStatus: 'Contracted ARR' | 'Deferred Revenue' | 'Pilot Pipeline';
}

export interface AIGovernanceRecord {
  id: string;
  featureName: string;
  purpose: string;
  aiSdkModel: string;
  riskClassification: 'Low' | 'Medium' | 'High';
  algorithmicNonDelegationEnforced: boolean;
  humanReviewGatekeeper: string;
  transparencyDisclosure: string;
  lastAuditedDate: string;
  status: 'Compliant' | 'Review Required';
}

/* -------------------------------------------------------------------------- */
/*  PHASE 4: PRODUCTION HARDENING, SECURITY & CUSTOMER ACCEPTANCE             */
/* -------------------------------------------------------------------------- */

export interface CatTestItem {
  id: string;
  stepNumber: number;
  name: string;
  category: 'Authentication' | 'Programme Ingestion' | 'Deterministic CPM' | 'Evidence & Traceability' | 'Contract & Rules' | 'Expert Determination' | 'Reporting' | 'Commercial & Support';
  description: string;
  procedure: string[];
  expectedResult: string;
  actualResult: string;
  status: 'passed' | 'failed' | 'pending';
  executionDate?: string;
  executedBy?: string;
  evidenceRef?: string;
}

export interface SupportTicket {
  id: string;
  pilotId: string;
  customerOrg: string;
  userEmail: string;
  userName: string;
  subject: string;
  category: 'Schedule Import' | 'Calculation Query' | 'Evidence Ingestion' | 'Contract Rule' | 'User Permission' | 'Export Error';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'Under Investigation' | 'Resolved' | 'Closed';
  description: string;
  submittedAt: string;
  resolvedAt?: string;
  resolutionNotes?: string;
}

export interface BenchmarkMetric {
  id: string;
  scenario: 'Small Project (100 activities)' | 'Medium Project (2,000 activities)' | 'Large Project (10,000 activities)' | 'Custom Dataset';
  activityCount: number;
  relationshipCount?: number;
  relationshipsCount?: number;
  importTimeMs: number;
  cpmForwardPassMs?: number;
  cpmBackwardPassMs?: number;
  cpmCalculationTimeMs?: number;
  comparisonDurationMs?: number;
  comparisonTimeMs?: number;
  floatTrackingMs?: number;
  rulesEvaluationMs?: number;
  totalRuntimeMs: number;
  totalExecutionTimeMs?: number;
  targetMaxTimeMs?: number;
  estimatedMemoryMB?: number;
  memoryUsageMb?: number;
  failureRatePercent?: number;
  testDate?: string;
  timestamp?: string;
  datasetSize?: string;
  status: 'Passed' | 'Warning' | 'Failed' | 'passed' | 'warning' | 'failed';
}

export interface BackupSnapshot {
  id: string;
  timestamp: string;
  filename?: string;
  reference?: string;
  description?: string;
  sizeBytes: number;
  checksumSha256: string;
  version?: string;
  recordCounts?: {
    projects: number;
    programmes: number;
    delayEvents: number;
    evidenceDocuments: number;
    forensicRules: number;
    auditLogs: number;
    pilots: number;
  };
  retentionPolicy?: 'Standard 1 Year' | 'UK Statutory 6 Years (Simple Contract)' | 'UK Statutory 12 Years (Executed as a Deed)' | string;
  encryptionStandard?: 'AES-256-GCM' | string;
  restorationVerified?: boolean;
  restorationVerifiedAt?: string;
}

export interface TenantOrganisation {
  id: string;
  name: string;
  slug: string;
  domain: string;
  primaryContact: string;
  pilotAgreementRef?: string;
  activeProjectsCount: number;
  seatLimit: number;
  dataRetentionYears: number;
  isolationStatus: 'Strictly Isolated' | 'Cross-Tenant Prohibited';
  createdAt: string;
  tier?: string;
  region?: string;
}

/* -------------------------------------------------------------------------- */
/*  PHASE 5: INDEPENDENT VALIDATION & BENCHMARKING DOMAIN TYPES              */
/* -------------------------------------------------------------------------- */

export interface AnalyticalBenchmarkCase {
  id: string;
  caseName: string;
  category: 'Critical Path Alignment' | 'Float Consumption' | 'NEC4 Time-Bar' | 'Concurrent Delay Apportionment' | 'Acceleration & Disruption';
  datasetUsed: string;
  sourceStandard: 'Primavera P6 v22.12 Manual Audit' | 'Asta Powerproject Expert Determination' | 'SCL Protocol 2nd Ed. Guideline' | 'CIOB Complex Projects Guide';
  expectedAnalyticalOutcome: string;
  actualDlayqOutcome: string;
  varianceDelta: string;
  isConcordant: boolean;
  reviewerComments: string;
  approvalStatus: 'Endorsed (100% Concordance)' | 'Endorsed with Caveats' | 'Under Scrutiny';
  expertReviewer: string;
  verifiedDate: string;
  sha256VerificationHash: string;
}

export interface RolePermissionItem {
  id: string;
  category:
    | 'Programme & CPM'
    | 'Evidence & Delay'
    | 'Forensic Rules'
    | 'Peer Review (CPR 35)'
    | 'Reports & Business Ops';
  name: string;
  description: string;
  admin: boolean;
  analyst: boolean;
  reviewer: boolean;
  lockedRoles?: UserRole[];
  lockReason?: string;
}

export interface TeamMemberSeat {
  id: string;
  name: string;
  email: string;
  title: string;
  role: UserRole;
  organisation: string;
  status: 'Active' | 'Pending' | 'Suspended';
  lastActive: string;
}

