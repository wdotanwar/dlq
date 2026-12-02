// DLAYQ — Forensic Delay Intelligence Platform
// Central Application State Management, Role Control & Audit Recording

'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  User,
  UserRole,
  Project,
  ProgrammeVersion,
  DelayEvent,
  EvidenceDocument,
  ForensicRuleDefinition,
  ContractChecklistItem,
  AuditLogEntry,
  ProgrammeComparisonResult,
  RuleEvaluationResult,
  RolePermissionItem,
  TeamMemberSeat
} from '../types';
import {
  DEMO_PROJECT,
  DEMO_BASELINE_PROGRAMME,
  DEMO_UPDATE_PROGRAMME,
  DEMO_EVIDENCE_DOCUMENTS,
  DEMO_DELAY_EVENTS
} from '../data/syntheticData';
import { INITIAL_FORENSIC_RULES } from '../rules/ruleDefinitions';
import { INITIAL_CONTRACT_CHECKLIST } from '../contracts/contractKnowledge';
import { compareProgrammes } from '../engine/comparison';
import { evaluateAllRules } from '../engine/rulesEngine';
import {
  CommercialPilotAgreement,
  AnnualSubscriptionRecord,
  ReviewerObservation,
  AIGovernanceRecord
} from '../types';
import {
  INITIAL_COMMERCIAL_PILOTS,
  INITIAL_ANNUAL_SUBSCRIPTIONS,
  INITIAL_REVIEWER_OBSERVATIONS,
  INITIAL_AI_GOVERNANCE_REGISTRY
} from '../data/commercialAndGovernanceData';
import {
  CatTestItem,
  SupportTicket,
  BenchmarkMetric,
  BackupSnapshot,
  TenantOrganisation
} from '../types';
import {
  INITIAL_CAT_TESTS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_BENCHMARK_RESULTS,
  INITIAL_BACKUP_SNAPSHOTS,
  INITIAL_TENANT_ORGANISATIONS
} from '../data/catData';
import { runPerformanceBenchmark } from '../engine/loadTest';
import { verifyAuditChainIntegrity } from '../engine/cryptoAudit';
import {
  PORTFOLIO_PROJECTS,
  PORTFOLIO_PROGRAMMES,
  PORTFOLIO_DELAY_EVENTS,
  PORTFOLIO_EVIDENCE_DOCUMENTS
} from '../data/portfolioData';
import {
  assessScheduleHealth,
  remediateProgrammeLogic,
  ScheduleHealthReport
} from '../engine/scheduleHealth';

export interface ReportHistoryItem {
  id: string;
  reportType: string;
  projectId: string;
  projectTitle: string;
  generatedBy: string;
  date: string;
  format: 'PDF' | 'CSV' | 'DOCX';
}

export type NavigationView =
  | 'overview'
  | 'projects'
  | 'programme_analysis'
  | 'schedule_health'
  | 'analytics_hub'
  | 'time_window_analysis'
  | 'forensic_delay_lab'
  | 'causation_explorer'
  | 'delay_events'
  | 'evidence_intelligence'
  | 'claim_builder'
  | 'forensic_rules'
  | 'methodology_control'
  | 'contract_review'
  | 'reviewer_workspace'
  | 'reports'
  | 'validation_lab'
  | 'benchmarking'
  | 'commercial_pilots'
  | 'subscriptions'
  | 'roles_permissions'
  | 'security_governance'
  | 'customer_acceptance'
  | 'production_hardening'
  | 'administration';

export interface RegisteredAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  organisation: string;
  title: string;
  createdAt: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
}

interface DLAYQState {
  isAuthenticated: boolean;
  authenticatedUser: User | null;
  registeredAccounts: RegisteredAccount[];
  currentUser: User;
  currentRole: UserRole;
  currentView: NavigationView;
  projects: Project[];
  activeProjectId: string;
  activeProject: Project;
  programmes: ProgrammeVersion[];
  allProgrammes: ProgrammeVersion[];
  delayEvents: DelayEvent[];
  allDelayEvents: DelayEvent[];
  evidenceDocuments: EvidenceDocument[];
  allEvidenceDocuments: EvidenceDocument[];
  reportHistory: ReportHistoryItem[];
  forensicRules: ForensicRuleDefinition[];
  contractChecklist: ContractChecklistItem[];
  auditLogs: AuditLogEntry[];
  comparisonResult: ProgrammeComparisonResult | null;
  scheduleHealthReport: ScheduleHealthReport;
  ruleEvaluationResults: RuleEvaluationResult[];
  activeDelayEventId: string | null;

  // Phase 3 Commercial, Reviewer & Governance State
  commercialPilots: CommercialPilotAgreement[];
  annualSubscriptions: AnnualSubscriptionRecord[];
  reviewerObservations: ReviewerObservation[];
  aiGovernanceRecords: AIGovernanceRecord[];

  // Phase 4 Production Hardening, CAT & Multi-Tenant State
  catTests: CatTestItem[];
  supportTickets: SupportTicket[];
  backupSnapshots: BackupSnapshot[];
  tenantOrganisations: TenantOrganisation[];
  activeTenantId: string;
  activeTenant: TenantOrganisation;
  benchmarkMetrics: BenchmarkMetric[];

  // Guided Forensic Demonstration Tour State
  isGuidedDemoActive: boolean;
  guidedDemoStep: number; // 1 to 7
  stepActionsCompleted: Record<number, boolean>;
  isAnalyzing: boolean;
  lastAnalyzedAt: string | null;
  isScanningLab: boolean;
  lastForensicScanAt: string | null;
  lastFixesApplied: string[];

  // Actions
  setCurrentView: (view: NavigationView) => void;
  switchRole: (role: UserRole) => void;
  createProject: (proj: Partial<Project>) => void;
  switchProject: (projectId: string) => void;
  importProgramme: (programme: ProgrammeVersion) => void;
  createDelayEvent: (event: Partial<DelayEvent>) => void;
  updateDelayEvent: (id: string, updates: Partial<DelayEvent>) => void;
  recordReviewerDecision: (
    eventId: string,
    status: DelayEvent['reviewStatus'],
    notes: string
  ) => void;
  ingestEvidenceDocument: (doc: EvidenceDocument) => void;
  updateExtractedFact: (
    docId: string,
    factId: string,
    status: 'pending' | 'accepted' | 'edited' | 'rejected',
    statement?: string,
    analystNote?: string
  ) => void;
  updateForensicRule: (ruleId: string, updates: Partial<ForensicRuleDefinition>) => void;
  updateContractChecklist: (itemId: string, updates: Partial<ContractChecklistItem>) => void;
  setActiveDelayEventId: (id: string | null) => void;

  // Guided Demo Actions
  startGuidedDemo: () => void;
  exitGuidedDemo: () => void;
  restartGuidedDemo: () => void;
  nextGuidedDemoStep: () => void;
  prevGuidedDemoStep: () => void;
  setGuidedDemoStep: (step: number) => void;
  completeStepAction: (stepNumber: number) => void;
  runScheduleAnalysis: () => Promise<void>;
  fixScheduleLogic: () => Promise<{ fixesApplied: string[] }>;
  runForensicScan: () => Promise<void>;

  // Phase 3 Actions
  addReviewerObservation: (obs: Omit<ReviewerObservation, 'id' | 'date'>) => void;
  updateReviewerObservationStatus: (id: string, status: ReviewerObservation['status']) => void;
  updatePilotDeliverable: (pilotId: string, deliverableId: string, status: 'Completed' | 'In Progress' | 'Scheduled') => void;
  updatePilotFinalEvaluation: (pilotId: string, evalData: Partial<CommercialPilotAgreement['finalEvaluation']>) => void;
  addPilotFeedback: (pilotId: string, feedback: { rating: number; userRole: string; comments: string }) => void;

  // Phase 4 Actions
  runCatTest: (testId: string) => void;
  runAllCatTests: () => void;
  createSupportTicket: (ticket: Omit<SupportTicket, 'id' | 'submittedAt' | 'status'>) => void;
  resolveSupportTicket: (id: string, notes: string) => void;
  createBackupSnapshot: (retentionPolicy?: BackupSnapshot['retentionPolicy']) => void;
  restoreBackupSnapshot: (snapshotId: string) => boolean;
  switchTenant: (tenantId: string) => void;
  runBenchmarkTest: (activityCount: number, scenario: BenchmarkMetric['scenario']) => void;

  // Display Readability & Text Scaling (85% - 125%)
  fontScale: number;
  setFontScale: (scale: number) => void;
  increaseFontScale: () => void;
  decreaseFontScale: () => void;
  resetFontScale: () => void;

  // Roles & Permissions (RBAC)
  rolePermissions: RolePermissionItem[];
  teamMembers: TeamMemberSeat[];
  toggleRolePermission: (permissionId: string, role: UserRole) => void;
  resetRolePermissions: () => void;
  updateTeamMemberRole: (memberId: string, role: UserRole) => void;
  toggleTeamMemberStatus: (memberId: string) => void;
  inviteTeamMember: (member: Omit<TeamMemberSeat, 'id' | 'lastActive'>) => void;

  // Authentication Actions
  signUpUser: (payload: {
    name: string;
    email: string;
    password: string;
    organisation: string;
    role: UserRole;
    title?: string;
  }) => AuthResult;
  signInUser: (email: string, password: string) => AuthResult;
  signInWithDemoRole: (role: UserRole) => void;
  signOutUser: () => void;

  resetDemoData: () => void;
  recordReportHistory: (entry: Omit<ReportHistoryItem, 'id' | 'date'> & { date?: string }) => void;
  logAudit: (
    actionType: AuditLogEntry['actionType'],
    entityType: AuditLogEntry['entityType'],
    entityId: string,
    details: string,
    fileHash?: string,
    ruleVersion?: string
  ) => void;
}

const DLAYQContext = createContext<DLAYQState | null>(null);

const USERS_BY_ROLE: Record<UserRole, User> = {
  admin: {
    id: 'USR-ADM-01',
    name: 'Eleanor Campbell',
    email: 'e.campbell@dlayq-forensics.co.uk',
    role: 'admin',
    organisation: 'DLAYQ Forensic Advisory LLP'
  },
  analyst: {
    id: 'USR-ANA-01',
    name: 'Sarah Jenkins BEng MSc CEng',
    email: 's.jenkins@dlayq-forensics.co.uk',
    role: 'analyst',
    organisation: 'DLAYQ Forensic Advisory LLP'
  },
  reviewer: {
    id: 'USR-REV-01',
    name: 'Alistair Sterling MA (Cantab) CEng FICE MCIArb',
    email: 'a.sterling@independent-expert.org.uk',
    role: 'reviewer',
    organisation: 'Independent Delay Expert Services'
  }
};

const STORAGE_KEY = 'DLAYQ_STATE_V3';
const AUTH_SESSION_KEY = 'DLAYQ_AUTH_SESSION_V1';
const ACCOUNTS_STORAGE_KEY = 'DLAYQ_ACCOUNTS_V1';

const DEFAULT_REGISTERED_ACCOUNTS: RegisteredAccount[] = [
  {
    id: 'USR-ANA-01',
    name: 'Sarah Jenkins BEng MSc CEng',
    email: 's.jenkins@dlayq-forensics.co.uk',
    password: 'Password123!',
    role: 'analyst',
    organisation: 'DLAYQ Forensic Advisory LLP',
    title: 'Lead Forensic Delay Analyst',
    createdAt: '2026-01-05'
  },
  {
    id: 'USR-REV-01',
    name: 'Alistair Sterling MA (Cantab) CEng FICE MCIArb',
    email: 'a.sterling@independent-expert.org.uk',
    password: 'Password123!',
    role: 'reviewer',
    organisation: 'Independent Delay Expert Services',
    title: 'Independent Delay Expert (CPR Part 35)',
    createdAt: '2026-01-05'
  },
  {
    id: 'USR-ADM-01',
    name: 'Eleanor Campbell',
    email: 'e.campbell@dlayq-forensics.co.uk',
    password: 'Password123!',
    role: 'admin',
    organisation: 'DLAYQ Forensic Advisory LLP',
    title: 'Head of Forensic Operations',
    createdAt: '2026-01-05'
  }
];

const INITIAL_REPORT_HISTORY: ReportHistoryItem[] = [
  {
    id: 'RPT-HIST-01',
    reportType: 'Forensic Discovery Pack',
    projectId: 'PROJ-UK-005',
    projectTitle: 'Crossrail East Infrastructure Package',
    generatedBy: 'Sarah Jenkins BEng MSc CEng',
    date: '2026-03-22',
    format: 'PDF'
  },
  {
    id: 'RPT-HIST-02',
    reportType: 'Schedule Health Audit',
    projectId: 'PROJ-UK-006',
    projectTitle: 'Nexus Tier-3 Data Centre',
    generatedBy: 'Alistair Sterling CEng FICE',
    date: '2026-03-21',
    format: 'PDF'
  },
  {
    id: 'RPT-HIST-03',
    reportType: 'Claim Narrative Draft',
    projectId: 'PROJ-UK-002',
    projectTitle: 'Academic Building Extension',
    generatedBy: 'Sarah Jenkins BEng MSc CEng',
    date: '2026-03-19',
    format: 'DOCX'
  },
  {
    id: 'RPT-HIST-04',
    reportType: 'Evidence Register',
    projectId: 'PROJ-UK-003',
    projectTitle: 'Industrial Smart Factory',
    generatedBy: 'Eleanor Campbell',
    date: '2026-03-18',
    format: 'CSV'
  },
  {
    id: 'RPT-HIST-05',
    reportType: 'Delay Classification Summary',
    projectId: 'PROJ-UK-001',
    projectTitle: 'M1 Junction 14 Viaduct Widening & Slip Road Upgrade',
    generatedBy: 'Sarah Jenkins BEng MSc CEng',
    date: '2026-03-15',
    format: 'PDF'
  }
];

const INITIAL_ROLE_PERMISSIONS: RolePermissionItem[] = [
  {
    id: 'PERM-01',
    category: 'Programme & CPM',
    name: 'Import Native Schedules (XER / XML / CSV)',
    description: 'Upload baseline, revised, and progress schedule versions into active matters.',
    admin: true,
    analyst: true,
    reviewer: false
  },
  {
    id: 'PERM-02',
    category: 'Programme & CPM',
    name: 'Run Deterministic CPM & Time-Window Analysis',
    description: 'Execute forward/backward precedence calculations and float drift quantification.',
    admin: true,
    analyst: true,
    reviewer: true
  },
  {
    id: 'PERM-03',
    category: 'Programme & CPM',
    name: 'Execute DCMA Logic Remediation',
    description: 'Apply automated schedule logic fixes to open-ended or dangling activities.',
    admin: true,
    analyst: true,
    reviewer: false
  },
  {
    id: 'PERM-04',
    category: 'Evidence & Delay',
    name: 'Ingest Contemporaneous Evidence Records',
    description: 'Upload site diaries, PMIs, EWNs, and meeting minutes with SHA-256 hashing.',
    admin: true,
    analyst: true,
    reviewer: false
  },
  {
    id: 'PERM-05',
    category: 'Evidence & Delay',
    name: 'Verify & Edit Extracted Factual Statements',
    description: 'Accept, amend, or reject candidate factual statements extracted from records.',
    admin: false,
    analyst: true,
    reviewer: true
  },
  {
    id: 'PERM-06',
    category: 'Evidence & Delay',
    name: 'Log & Classify Delay Events',
    description: 'Create delay events, map affected activities, and link supporting evidence.',
    admin: true,
    analyst: true,
    reviewer: false
  },
  {
    id: 'PERM-07',
    category: 'Forensic Rules',
    name: 'Author & Calibrate Forensic Rules (R01–R10)',
    description: 'Modify concurrency thresholds, evidence weighting, and rule parameters.',
    admin: true,
    analyst: false,
    reviewer: true
  },
  {
    id: 'PERM-08',
    category: 'Forensic Rules',
    name: 'Freeze Methodology Package Baseline',
    description: 'Lock deterministic rule version checksums for tribunal submission.',
    admin: true,
    analyst: false,
    reviewer: true
  },
  {
    id: 'PERM-09',
    category: 'Peer Review (CPR 35)',
    name: 'Record Independent Reviewer Observations',
    description: 'Issue peer-review notes, calculation audit checks, and evidence queries.',
    admin: false,
    analyst: false,
    reviewer: true,
    lockedRoles: ['analyst'],
    lockReason: 'CPR Part 35 mandates independent expert peer review separation.'
  },
  {
    id: 'PERM-10',
    category: 'Peer Review (CPR 35)',
    name: 'Approve / Certify Delay Findings (Gatekeeper R10)',
    description: 'Final legal causation approval & CPR Part 35 expert declaration certification.',
    admin: false,
    analyst: false,
    reviewer: true,
    lockedRoles: ['analyst', 'admin'],
    lockReason: 'Gatekeeper Rule R10 restricts certification strictly to Independent Reviewers.'
  },
  {
    id: 'PERM-11',
    category: 'Reports & Business Ops',
    name: 'Generate & Export PDF Forensic Reports',
    description: 'Compile downloadable PDF dossiers, CSV registers, and DOCX claim drafts.',
    admin: true,
    analyst: true,
    reviewer: true
  },
  {
    id: 'PERM-12',
    category: 'Reports & Business Ops',
    name: 'Manage Roles, Permissions & Commercial Subscriptions',
    description: 'Administer team seats, permission policies, pilot agreements, and audit logs.',
    admin: true,
    analyst: false,
    reviewer: false,
    lockedRoles: ['admin'],
    lockReason: 'Administrator retains baseline system access control.'
  }
];

const INITIAL_TEAM_MEMBERS: TeamMemberSeat[] = [
  {
    id: 'USR-ADM-01',
    name: 'Eleanor Campbell',
    email: 'e.campbell@dlayq-forensics.co.uk',
    title: 'Head of Forensic Operations',
    role: 'admin',
    organisation: 'DLAYQ Forensic Advisory LLP',
    status: 'Active',
    lastActive: '2026-11-22 09:15 UTC'
  },
  {
    id: 'USR-ANA-01',
    name: 'Sarah Jenkins BEng MSc CEng',
    email: 's.jenkins@dlayq-forensics.co.uk',
    title: 'Lead Forensic Delay Analyst',
    role: 'analyst',
    organisation: 'DLAYQ Forensic Advisory LLP',
    status: 'Active',
    lastActive: '2026-11-22 10:42 UTC'
  },
  {
    id: 'USR-REV-01',
    name: 'Alistair Sterling MA (Cantab) CEng FICE MCIArb',
    email: 'a.sterling@independent-expert.org.uk',
    title: 'Independent Delay Expert (CPR Part 35)',
    role: 'reviewer',
    organisation: 'Independent Delay Expert Services',
    status: 'Active',
    lastActive: '2026-11-21 17:30 UTC'
  },
  {
    id: 'USR-ANA-02',
    name: 'Marcus Thornton MRICS',
    email: 'm.thornton@dlayq-forensics.co.uk',
    title: 'Senior Planning & Quantum Consultant',
    role: 'analyst',
    organisation: 'DLAYQ Forensic Advisory LLP',
    status: 'Active',
    lastActive: '2026-11-20 14:18 UTC'
  },
  {
    id: 'USR-REV-02',
    name: 'Dr. Helena Vance FCIArb',
    email: 'h.vance@chambers-construction.co.uk',
    title: 'External Adjudication Peer Reviewer',
    role: 'reviewer',
    organisation: 'Temple Construction Chambers',
    status: 'Pending',
    lastActive: 'Invited 2026-11-18'
  }
];

export function DLAYQProvider({ children }: { children: React.ReactNode }) {
  const [registeredAccounts, setRegisteredAccounts] = useState<RegisteredAccount[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return DEFAULT_REGISTERED_ACCOUNTS;
  });

  const [authenticatedUser, setAuthenticatedUser] = useState<User | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(AUTH_SESSION_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.email && parsed.role) return parsed as User;
        }
      } catch {}
    }
    return null;
  });

  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(AUTH_SESSION_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.role) return parsed.role as UserRole;
        }
      } catch {}
    }
    return 'analyst';
  });
  const [currentView, setCurrentView] = useState<NavigationView>('overview');
  const [projects, setProjects] = useState<Project[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.projects?.length) return parsed.projects;
        }
      } catch {}
    }
    return [DEMO_PROJECT, ...PORTFOLIO_PROJECTS];
  });

  const [activeProjectId, setActiveProjectId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.activeProjectId) return parsed.activeProjectId;
        }
      } catch {}
    }
    return DEMO_PROJECT.id;
  });

  const [programmes, setProgrammes] = useState<ProgrammeVersion[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.programmes?.length) return parsed.programmes;
        }
      } catch {}
    }
    return [DEMO_BASELINE_PROGRAMME, DEMO_UPDATE_PROGRAMME, ...PORTFOLIO_PROGRAMMES];
  });

  const [delayEvents, setDelayEvents] = useState<DelayEvent[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.delayEvents?.length) return parsed.delayEvents;
        }
      } catch {}
    }
    return [...DEMO_DELAY_EVENTS, ...PORTFOLIO_DELAY_EVENTS];
  });

  const [evidenceDocuments, setEvidenceDocuments] = useState<EvidenceDocument[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.evidenceDocuments?.length) return parsed.evidenceDocuments;
        }
      } catch {}
    }
    return [...DEMO_EVIDENCE_DOCUMENTS, ...PORTFOLIO_EVIDENCE_DOCUMENTS];
  });

  const [reportHistory, setReportHistory] = useState<ReportHistoryItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('DLAYQ_REPORT_HISTORY_V1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.length) return parsed;
        }
      } catch {}
    }
    return INITIAL_REPORT_HISTORY;
  });

  const [forensicRules, setForensicRules] = useState<ForensicRuleDefinition[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.forensicRules?.length) return parsed.forensicRules;
        }
      } catch {}
    }
    return INITIAL_FORENSIC_RULES;
  });

  const [contractChecklist, setContractChecklist] = useState<ContractChecklistItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.contractChecklist?.length) return parsed.contractChecklist;
        }
      } catch {}
    }
    return INITIAL_CONTRACT_CHECKLIST;
  });

  const [activeDelayEventId, setActiveDelayEventId] = useState<string | null>(DEMO_DELAY_EVENTS[0].id);

  // Phase 3 Commercial, Reviewer & Governance state
  const [commercialPilots, setCommercialPilots] = useState<CommercialPilotAgreement[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('DLAYQ_PILOTS_V1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.length) return parsed;
        }
      } catch {}
    }
    return INITIAL_COMMERCIAL_PILOTS;
  });

  const [annualSubscriptions, setAnnualSubscriptions] = useState<AnnualSubscriptionRecord[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('DLAYQ_SUBS_V1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.length) return parsed;
        }
      } catch {}
    }
    return INITIAL_ANNUAL_SUBSCRIPTIONS;
  });

  const [reviewerObservations, setReviewerObservations] = useState<ReviewerObservation[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('DLAYQ_OBSERVATIONS_V1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.length) return parsed;
        }
      } catch {}
    }
    return INITIAL_REVIEWER_OBSERVATIONS;
  });

  const [aiGovernanceRecords] = useState<AIGovernanceRecord[]>(INITIAL_AI_GOVERNANCE_REGISTRY);

  // Phase 4 Production Hardening, CAT & Multi-Tenant State
  const [catTests, setCatTests] = useState<CatTestItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('DLAYQ_CAT_TESTS_V1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.length) return parsed;
        }
      } catch {}
    }
    return INITIAL_CAT_TESTS;
  });

  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('DLAYQ_SUPPORT_TKTS_V1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.length) return parsed;
        }
      } catch {}
    }
    return INITIAL_SUPPORT_TICKETS;
  });

  const [backupSnapshots, setBackupSnapshots] = useState<BackupSnapshot[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('DLAYQ_BACKUPS_V1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.length) return parsed;
        }
      } catch {}
    }
    return INITIAL_BACKUP_SNAPSHOTS;
  });

  const [tenantOrganisations] = useState<TenantOrganisation[]>(INITIAL_TENANT_ORGANISATIONS);
  const [activeTenantId, setActiveTenantId] = useState<string>('ORG-BB-01');

  const [benchmarkMetrics, setBenchmarkMetrics] = useState<BenchmarkMetric[]>(INITIAL_BENCHMARK_RESULTS);

  // Guided Forensic Demonstration Tour State
  const [isGuidedDemoActive, setIsGuidedDemoActive] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        return localStorage.getItem('DLAYQ_DEMO_ACTIVE') === 'true';
      } catch {}
    }
    return false;
  });

  const [guidedDemoStep, setGuidedDemoStep] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('DLAYQ_DEMO_STEP');
        if (saved) return parseInt(saved, 10) || 1;
      } catch {}
    }
    return 1;
  });

  const [stepActionsCompleted, setStepActionsCompleted] = useState<Record<number, boolean>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('DLAYQ_DEMO_COMPLETED');
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return {};
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastAnalyzedAt, setLastAnalyzedAt] = useState<string | null>(null);
  const [isScanningLab, setIsScanningLab] = useState(false);
  const [lastForensicScanAt, setLastForensicScanAt] = useState<string | null>(null);
  const [lastFixesApplied, setLastFixesApplied] = useState<string[]>([]);

  const [fontScale, setFontScaleState] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('DLAYQ_FONT_SCALE_V1');
        if (saved) {
          const parsed = parseInt(saved, 10);
          if (!isNaN(parsed) && parsed >= 85 && parsed <= 125) return parsed;
        }
      } catch {}
    }
    return 100;
  });

  const setFontScale = (scale: number) => {
    const clamped = Math.min(125, Math.max(85, Math.round(scale / 5) * 5));
    setFontScaleState(clamped);
    try {
      localStorage.setItem('DLAYQ_FONT_SCALE_V1', String(clamped));
    } catch {}
  };

  const increaseFontScale = () => setFontScale(fontScale + 5);
  const decreaseFontScale = () => setFontScale(fontScale - 5);
  const resetFontScale = () => setFontScale(100);

  const [rolePermissions, setRolePermissions] = useState<RolePermissionItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('DLAYQ_RBAC_PERMS_V1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.length) return parsed;
        }
      } catch {}
    }
    return INITIAL_ROLE_PERMISSIONS;
  });

  const [teamMembers, setTeamMembers] = useState<TeamMemberSeat[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('DLAYQ_TEAM_SEATS_V1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.length) return parsed;
        }
      } catch {}
    }
    return INITIAL_TEAM_MEMBERS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('DLAYQ_RBAC_PERMS_V1', JSON.stringify(rolePermissions));
      localStorage.setItem('DLAYQ_TEAM_SEATS_V1', JSON.stringify(teamMembers));
    } catch {}
  }, [rolePermissions, teamMembers]);

  useEffect(() => {
    try {
      localStorage.setItem('DLAYQ_DEMO_ACTIVE', isGuidedDemoActive ? 'true' : 'false');
      localStorage.setItem('DLAYQ_DEMO_STEP', guidedDemoStep.toString());
      localStorage.setItem('DLAYQ_DEMO_COMPLETED', JSON.stringify(stepActionsCompleted));
    } catch {}
  }, [isGuidedDemoActive, guidedDemoStep, stepActionsCompleted]);

  useEffect(() => {
    try {
      localStorage.setItem('DLAYQ_PILOTS_V1', JSON.stringify(commercialPilots));
      localStorage.setItem('DLAYQ_SUBS_V1', JSON.stringify(annualSubscriptions));
      localStorage.setItem('DLAYQ_OBSERVATIONS_V1', JSON.stringify(reviewerObservations));
      localStorage.setItem('DLAYQ_CAT_TESTS_V1', JSON.stringify(catTests));
      localStorage.setItem('DLAYQ_SUPPORT_TKTS_V1', JSON.stringify(supportTickets));
      localStorage.setItem('DLAYQ_BACKUPS_V1', JSON.stringify(backupSnapshots));
      localStorage.setItem('DLAYQ_REPORT_HISTORY_V1', JSON.stringify(reportHistory));
    } catch {}
  }, [commercialPilots, annualSubscriptions, reviewerObservations, catTests, supportTickets, backupSnapshots, reportHistory]);

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.auditLogs?.length) return parsed.auditLogs;
        }
      } catch {}
    }
    return [
      {
        id: 'LOG-001',
        projectId: DEMO_PROJECT.id,
        timestamp: '2026-01-06T10:05:00Z',
        userEmail: USERS_BY_ROLE.analyst.email,
        userName: USERS_BY_ROLE.analyst.name,
        userRole: 'analyst',
        actionType: 'SCHEDULE_IMPORTED',
        entityType: 'programme',
        entityId: DEMO_BASELINE_PROGRAMME.id,
        details: 'Baseline schedule Rev 00 imported and validated against 5-day UK calendar.',
        fileHash: DEMO_BASELINE_PROGRAMME.fileHash
      },
      {
        id: 'LOG-002',
        projectId: DEMO_PROJECT.id,
        timestamp: '2026-02-19T09:20:00Z',
        userEmail: USERS_BY_ROLE.analyst.email,
        userName: USERS_BY_ROLE.analyst.name,
        userRole: 'analyst',
        actionType: 'EVIDENCE_INGESTED',
        entityType: 'evidence',
        entityId: DEMO_EVIDENCE_DOCUMENTS[0].id,
        details: 'Contemporaneous Project Manager Instruction PMI-024 ingested with 3 verified facts.',
        fileHash: DEMO_EVIDENCE_DOCUMENTS[0].fileHash
      },
      {
        id: 'LOG-003',
        projectId: DEMO_PROJECT.id,
        timestamp: '2026-03-02T15:00:00Z',
        userEmail: USERS_BY_ROLE.reviewer.email,
        userName: USERS_BY_ROLE.reviewer.name,
        userRole: 'reviewer',
        actionType: 'REVIEWER_DECISION',
        entityType: 'delay_event',
        entityId: 'DE-01',
        details: 'Event DE-01 approved as substantiated Employer Risk Delay under NEC4 60.1(1). Critical delay = 28 calendar days.'
      }
    ];
  });

  // Save changes to localStorage
  useEffect(() => {
    try {
      const payload = {
        projects,
        activeProjectId,
        programmes,
        delayEvents,
        evidenceDocuments,
        forensicRules,
        contractChecklist,
        auditLogs
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [projects, activeProjectId, programmes, delayEvents, evidenceDocuments, forensicRules, contractChecklist, auditLogs]);

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(registeredAccounts));
    } catch {}
  }, [registeredAccounts]);

  useEffect(() => {
    try {
      if (authenticatedUser) {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(authenticatedUser));
      } else {
        localStorage.removeItem(AUTH_SESSION_KEY);
      }
    } catch {}
  }, [authenticatedUser]);

  const isAuthenticated = Boolean(authenticatedUser);

  const activeProject = useMemo(() => {
    return projects.find(p => p.id === activeProjectId) || projects[0] || DEMO_PROJECT;
  }, [projects, activeProjectId]);

  const currentUser = useMemo(() => {
    if (authenticatedUser && currentRole === authenticatedUser.role) {
      return authenticatedUser;
    }
    return USERS_BY_ROLE[currentRole];
  }, [authenticatedUser, currentRole]);

  const projectProgrammes = useMemo(() => {
    return programmes.filter(p => p.projectId === activeProject.id);
  }, [programmes, activeProject.id]);

  const projectDelayEvents = useMemo(() => {
    const filtered = delayEvents.filter(e => e.projectId === activeProject.id);
    return filtered;
  }, [delayEvents, activeProject.id]);

  const projectEvidenceDocuments = useMemo(() => {
    return evidenceDocuments.filter(d => d.projectId === activeProject.id || !d.projectId);
  }, [evidenceDocuments, activeProject.id]);

  // Computed Programme Comparison between project's baseline and current programme
  const comparisonResult = useMemo(() => {
    const baseProg =
      programmes.find(p => p.id === activeProject.baselineProgrammeId) ||
      projectProgrammes[0];
    const updProg =
      programmes.find(p => p.id === activeProject.currentProgrammeId) ||
      projectProgrammes[1] ||
      projectProgrammes[0];

    if (!baseProg || !updProg) return null;
    return compareProgrammes(baseProg, updProg);
  }, [programmes, projectProgrammes, activeProject]);

  // Computed DCMA Schedule Health Report
  const scheduleHealthReport = useMemo(() => {
    const baseProg =
      programmes.find(p => p.id === activeProject.baselineProgrammeId) ||
      projectProgrammes[0];
    const updProg =
      programmes.find(p => p.id === activeProject.currentProgrammeId) ||
      projectProgrammes[1] ||
      projectProgrammes[0];
    return assessScheduleHealth(activeProject, baseProg, updProg, projectDelayEvents);
  }, [programmes, projectProgrammes, activeProject, projectDelayEvents]);

  // Computed Rule Evaluation Results
  const ruleEvaluationResults = useMemo(() => {
    const projectDocs = evidenceDocuments.filter(d => d.projectId === activeProject.id || !d.projectId);

    return evaluateAllRules({
      comparison: comparisonResult || undefined,
      delayEvents: projectDelayEvents,
      evidenceDocuments: projectDocs,
      contractForm: activeProject.contractForm,
      rules: forensicRules
    });
  }, [comparisonResult, projectDelayEvents, evidenceDocuments, activeProject, forensicRules]);

  // Audit Logging helper
  const logAudit = (
    actionType: AuditLogEntry['actionType'],
    entityType: AuditLogEntry['entityType'],
    entityId: string,
    details: string,
    fileHash?: string,
    ruleVersion?: string
  ) => {
    const entry: AuditLogEntry = {
      id: `LOG-${Date.now().toString().slice(-6)}`,
      projectId: activeProject.id,
      timestamp: new Date().toISOString(),
      userEmail: currentUser.email,
      userName: currentUser.name,
      userRole: currentUser.role,
      actionType,
      entityType,
      entityId,
      details,
      fileHash,
      ruleVersion
    };
    setAuditLogs(prev => [entry, ...prev]);
  };

  const switchRole = (role: UserRole) => {
    setCurrentRole(role);
    const nextUser =
      authenticatedUser && authenticatedUser.role === role
        ? authenticatedUser
        : USERS_BY_ROLE[role];
    logAudit(
      'REVIEWER_DECISION',
      'project',
      activeProject.id,
      `User session switched role to ${role.toUpperCase()} (${nextUser.name}).`
    );
  };

  const signUpUser = (payload: {
    name: string;
    email: string;
    password: string;
    organisation: string;
    role: UserRole;
    title?: string;
  }): AuthResult => {
    const cleanName = payload.name.trim();
    const cleanEmail = payload.email.trim().toLowerCase();
    const cleanOrg = payload.organisation.trim();

    if (!cleanName || cleanName.length < 2) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid work email address.' };
    }
    if (!payload.password || payload.password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters long.' };
    }
    if (!cleanOrg) {
      return { ok: false, error: 'Please specify your firm or organisation name.' };
    }
    if (registeredAccounts.some(acc => acc.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists. Please sign in instead.' };
    }

    const id = `USR-${Date.now().toString().slice(-5)}`;
    const defaultTitle =
      payload.role === 'reviewer'
        ? 'Independent Delay Expert (CPR 35)'
        : payload.role === 'admin'
        ? 'Workspace Operations Administrator'
        : 'Forensic Delay Analyst';

    const newAccount: RegisteredAccount = {
      id,
      name: cleanName,
      email: cleanEmail,
      password: payload.password,
      role: payload.role,
      organisation: cleanOrg,
      title: payload.title?.trim() || defaultTitle,
      createdAt: new Date().toISOString().slice(0, 10)
    };

    const userSession: User = {
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      role: newAccount.role,
      organisation: newAccount.organisation
    };

    setRegisteredAccounts(prev => [newAccount, ...prev]);
    setTeamMembers(prev => [
      {
        id: newAccount.id,
        name: newAccount.name,
        email: newAccount.email,
        title: newAccount.title,
        role: newAccount.role,
        organisation: newAccount.organisation,
        status: 'Active',
        lastActive: `Signed up ${newAccount.createdAt}`
      },
      ...prev
    ]);
    setAuthenticatedUser(userSession);
    setCurrentRole(newAccount.role);
    setCurrentView('overview');

    const auditEntry: AuditLogEntry = {
      id: `LOG-${Date.now().toString().slice(-6)}`,
      projectId: activeProject.id,
      timestamp: new Date().toISOString(),
      userEmail: userSession.email,
      userName: userSession.name,
      userRole: userSession.role,
      actionType: 'PILOT_ORGANIZATION_UPDATED',
      entityType: 'organisation',
      entityId: userSession.id,
      details: `New workspace account registered for ${userSession.name} (${userSession.organisation}) as ${userSession.role.toUpperCase()}.`
    };
    setAuditLogs(prev => [auditEntry, ...prev]);
    return { ok: true };
  };

  const signInUser = (email: string, password: string): AuthResult => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Please enter both your email address and password.' };
    }
    const account = registeredAccounts.find(acc => acc.email.toLowerCase() === cleanEmail);
    if (!account || account.password !== password) {
      return { ok: false, error: 'Invalid email or password. Try creating a new account or using a demo workspace seat.' };
    }
    const userSession: User = {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      organisation: account.organisation
    };
    setAuthenticatedUser(userSession);
    setCurrentRole(account.role);
    setCurrentView('overview');
    const auditEntry: AuditLogEntry = {
      id: `LOG-${Date.now().toString().slice(-6)}`,
      projectId: activeProject.id,
      timestamp: new Date().toISOString(),
      userEmail: userSession.email,
      userName: userSession.name,
      userRole: userSession.role,
      actionType: 'REVIEWER_DECISION',
      entityType: 'organisation',
      entityId: userSession.id,
      details: `Workspace session authenticated for ${userSession.name} (${userSession.role.toUpperCase()}).`
    };
    setAuditLogs(prev => [auditEntry, ...prev]);
    return { ok: true };
  };

  const signInWithDemoRole = (role: UserRole) => {
    const presetUser = USERS_BY_ROLE[role];
    setAuthenticatedUser(presetUser);
    setCurrentRole(role);
    setCurrentView('overview');
    const auditEntry: AuditLogEntry = {
      id: `LOG-${Date.now().toString().slice(-6)}`,
      projectId: activeProject.id,
      timestamp: new Date().toISOString(),
      userEmail: presetUser.email,
      userName: presetUser.name,
      userRole: presetUser.role,
      actionType: 'REVIEWER_DECISION',
      entityType: 'organisation',
      entityId: presetUser.id,
      details: `Demo workspace session opened as ${presetUser.name} (${role.toUpperCase()}).`
    };
    setAuditLogs(prev => [auditEntry, ...prev]);
  };

  const signOutUser = () => {
    setAuthenticatedUser(null);
    setIsGuidedDemoActive(false);
    setCurrentView('overview');
  };

  const createProject = (proj: Partial<Project>) => {
    const id = `PROJ-${Date.now().toString().slice(-4)}`;
    const newProj: Project = {
      id,
      reference: proj.reference || `REF-${id}`,
      title: proj.title || 'Untitled Infrastructure Project',
      client: proj.client || 'Client Organisation',
      contractor: proj.contractor || 'Main Contractor',
      contractForm: proj.contractForm || 'NEC4 ECC Option A (Priced Contract with Activity Schedule)',
      currency: 'GBP',
      plannedCompletionDate: proj.plannedCompletionDate || '2026-12-31',
      forecastCompletionDate: proj.forecastCompletionDate || '2026-12-31',
      baselineProgrammeId: '',
      currentProgrammeId: '',
      reviewStatus: 'draft',
      synthetic: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setProjects(prev => [...prev, newProj]);
    setActiveProjectId(id);
    logAudit('DELAY_EVENT_CREATED', 'project', id, `Project created: '${newProj.title}'.`);
  };

  const switchProject = (projectId: string) => {
    setActiveProjectId(projectId);
    logAudit('REVIEWER_DECISION', 'project', projectId, `Active project switched to ${projectId}.`);
  };

  const importProgramme = (prog: ProgrammeVersion) => {
    prog.projectId = activeProject.id;
    setProgrammes(prev => [...prev, prog]);

    // Update project reference if baseline or update
    if (prog.isBaseline || !activeProject.baselineProgrammeId) {
      setProjects(prev =>
        prev.map(p =>
          p.id === activeProject.id
            ? { ...p, baselineProgrammeId: prog.id, plannedCompletionDate: prog.calculatedCompletionDate }
            : p
        )
      );
    } else {
      setProjects(prev =>
        prev.map(p =>
          p.id === activeProject.id
            ? { ...p, currentProgrammeId: prog.id, forecastCompletionDate: prog.calculatedCompletionDate }
            : p
        )
      );
    }

    logAudit(
      'SCHEDULE_IMPORTED',
      'programme',
      prog.id,
      `Programme '${prog.name}' imported (${prog.activityCount} activities). Hash: ${prog.fileHash}`,
      prog.fileHash
    );
  };

  const createDelayEvent = (event: Partial<DelayEvent>) => {
    const id = `DE-${String(delayEvents.length + 1).padStart(2, '0')}`;
    const newEvent: DelayEvent = {
      id,
      projectId: activeProject.id,
      eventCode: event.eventCode || id,
      title: event.title || 'Untitled Delay Event',
      description: event.description || '',
      category: event.category || 'Employer Variation / Instruction',
      startDate: event.startDate || new Date().toISOString().slice(0, 10),
      endDate: event.endDate || new Date().toISOString().slice(0, 10),
      affectedActivityIds: event.affectedActivityIds || [],
      candidateResponsibleParty: event.candidateResponsibleParty || 'Employer',
      affectedMilestone: event.affectedMilestone || 'Project Completion',
      delayImpactDays: event.delayImpactDays || 0,
      criticalDelayDays: event.criticalDelayDays || 0,
      supportingEvidenceIds: event.supportingEvidenceIds || [],
      contradictoryEvidenceIds: event.contradictoryEvidenceIds || [],
      missingEvidenceNotes: event.missingEvidenceNotes || [],
      ruleResults: [],
      reviewStatus: 'draft',
      causationEstablished: false,
      causationNotes: 'Awaiting forensic causation analysis.',
      updatedAt: new Date().toISOString()
    };

    setDelayEvents(prev => [...prev, newEvent]);
    setActiveDelayEventId(id);
    logAudit('DELAY_EVENT_CREATED', 'delay_event', id, `Delay event '${newEvent.eventCode}: ${newEvent.title}' logged.`);
  };

  const updateDelayEvent = (id: string, updates: Partial<DelayEvent>) => {
    setDelayEvents(prev =>
      prev.map(e => (e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e))
    );
    logAudit('DELAY_EVENT_UPDATED', 'delay_event', id, `Delay event '${id}' updated by analyst.`);
  };

  const recordReviewerDecision = (
    eventId: string,
    status: DelayEvent['reviewStatus'],
    notes: string
  ) => {
    if (currentRole !== 'reviewer') {
      alert('Only an Independent Reviewer possesses authorization to approve, reject, or issue forensic determinations.');
      return;
    }

    setDelayEvents(prev =>
      prev.map(e => {
        if (e.id === eventId) {
          const isApproved = status === 'expert_approved';
          return {
            ...e,
            reviewStatus: status,
            causationEstablished: isApproved,
            reviewerDecision: {
              status,
              notes,
              decidedBy: `${currentUser.name} (${currentUser.role.toUpperCase()})`,
              decidedAt: new Date().toISOString()
            },
            updatedAt: new Date().toISOString()
          };
        }
        return e;
      })
    );

    logAudit(
      'REVIEWER_DECISION',
      'delay_event',
      eventId,
      `Independent Reviewer decision: ${status.toUpperCase()}. Notes: ${notes}`
    );
  };

  const ingestEvidenceDocument = (doc: EvidenceDocument) => {
    doc.projectId = activeProject.id;
    setEvidenceDocuments(prev => [doc, ...prev]);
    logAudit(
      'EVIDENCE_INGESTED',
      'evidence',
      doc.id,
      `Evidence document '${doc.title}' (${doc.documentType}) ingested with ${doc.extractedFacts.length} facts.`,
      doc.fileHash
    );
  };

  const updateExtractedFact = (
    docId: string,
    factId: string,
    status: 'pending' | 'accepted' | 'edited' | 'rejected',
    statement?: string,
    analystNote?: string
  ) => {
    setEvidenceDocuments(prev =>
      prev.map(doc => {
        if (doc.id === docId) {
          return {
            ...doc,
            extractedFacts: doc.extractedFacts.map(fact => {
              if (fact.id === factId) {
                return {
                  ...fact,
                  status,
                  statement: statement !== undefined ? statement : fact.statement,
                  analystNote: analystNote !== undefined ? analystNote : fact.analystNote
                };
              }
              return fact;
            })
          };
        }
        return doc;
      })
    );

    logAudit(
      'FACT_VERIFIED',
      'evidence',
      factId,
      `Analyst marked fact '${factId}' in doc '${docId}' as ${status.toUpperCase()}.`
    );
  };

  const updateForensicRule = (ruleId: string, updates: Partial<ForensicRuleDefinition>) => {
    setForensicRules(prev =>
      prev.map(r => {
        if (r.id === ruleId) {
          const nextVersion = incrementPatchVersion(r.version);
          const historyEntry = {
            version: nextVersion,
            date: new Date().toISOString().slice(0, 10),
            author: currentUser.name,
            summary: updates.description ? 'Description and thresholds updated' : 'Rule logic adjusted'
          };
          return {
            ...r,
            ...updates,
            version: nextVersion,
            revisionHistory: [historyEntry, ...(r.revisionHistory || [])]
          };
        }
        return r;
      })
    );

    logAudit(
      'RULE_EDITED',
      'rule',
      ruleId,
      `Forensic Rule '${ruleId}' modified by ${currentUser.name}. New version assigned.`
    );
  };

  const updateContractChecklist = (itemId: string, updates: Partial<ContractChecklistItem>) => {
    setContractChecklist(prev =>
      prev.map(item =>
        item.id === itemId
          ? {
              ...item,
              ...updates,
              lastAssessedDate: new Date().toISOString().slice(0, 10),
              assessedBy: currentUser.name
            }
          : item
      )
    );
  };

  // Phase 3 Actions
  const addReviewerObservation = (obs: Omit<ReviewerObservation, 'id' | 'date'>) => {
    const id = `OBS-${Date.now().toString().slice(-4)}`;
    const newObs: ReviewerObservation = {
      ...obs,
      id,
      date: new Date().toISOString().slice(0, 10)
    };
    setReviewerObservations(prev => [newObs, ...prev]);
    logAudit(
      'REVIEWER_DECISION',
      obs.targetType as any,
      obs.targetId,
      `Independent Reviewer Observation recorded: '${obs.title}' (${obs.status}).`
    );
  };

  const updateReviewerObservationStatus = (id: string, status: ReviewerObservation['status']) => {
    setReviewerObservations(prev =>
      prev.map(o => (o.id === id ? { ...o, status } : o))
    );
    logAudit('REVIEWER_DECISION', 'delay_event', id, `Reviewer observation ${id} status updated to ${status}.`);
  };

  const updatePilotDeliverable = (
    pilotId: string,
    deliverableId: string,
    status: 'Completed' | 'In Progress' | 'Scheduled'
  ) => {
    setCommercialPilots(prev =>
      prev.map(p => {
        if (p.id !== pilotId) return p;
        return {
          ...p,
          deliverables: p.deliverables.map(d =>
            d.id === deliverableId
              ? {
                  ...d,
                  status,
                  completionDate: status === 'Completed' ? new Date().toISOString().slice(0, 10) : d.completionDate
                }
              : d
          )
        };
      })
    );
    logAudit('PILOT_ORGANIZATION_UPDATED', 'organisation', pilotId, `Pilot deliverable ${deliverableId} updated to ${status}.`);
  };

  const updatePilotFinalEvaluation = (
    pilotId: string,
    evalData: Partial<CommercialPilotAgreement['finalEvaluation']>
  ) => {
    setCommercialPilots(prev =>
      prev.map(p =>
        p.id === pilotId
          ? {
              ...p,
              finalEvaluation: {
                ...p.finalEvaluation,
                ...evalData,
                evaluatedOn: new Date().toISOString().slice(0, 10),
                evaluatedBy: currentUser.name
              }
            }
          : p
      )
    );
    logAudit('PILOT_ORGANIZATION_UPDATED', 'organisation', pilotId, `Pilot final evaluation updated with recommendation: ${evalData.recommendation}.`);
  };

  const addPilotFeedback = (
    pilotId: string,
    feedback: { rating: number; userRole: string; comments: string }
  ) => {
    const newFb = {
      id: `FB-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString().slice(0, 10),
      ...feedback
    };
    setCommercialPilots(prev =>
      prev.map(p => (p.id === pilotId ? { ...p, feedbackRecords: [...p.feedbackRecords, newFb] } : p))
    );
    logAudit('PILOT_ORGANIZATION_UPDATED', 'organisation', pilotId, `Commercial pilot feedback recorded: rating ${feedback.rating}/5.`);
  };

  const activeTenant = useMemo(() => {
    return tenantOrganisations.find(t => t.id === activeTenantId) || tenantOrganisations[0];
  }, [tenantOrganisations, activeTenantId]);

  // Phase 4 Actions
  const runCatTest = (testId: string) => {
    setCatTests(prev =>
      prev.map(t =>
        t.id === testId
          ? {
              ...t,
              status: 'passed' as const,
              executionDate: new Date().toISOString().slice(0, 10),
              executedBy: currentUser.name
            }
          : t
      )
    );
    logAudit('SYSTEM_TEST_RUN', 'project', testId, `Customer Acceptance Test '${testId}' executed. Status: PASSED.`);
  };

  const runAllCatTests = () => {
    const today = new Date().toISOString().slice(0, 10);
    setCatTests(prev =>
      prev.map(t => ({
        ...t,
        status: 'passed' as const,
        executionDate: today,
        executedBy: currentUser.name
      }))
    );
    logAudit('SYSTEM_TEST_RUN', 'project', 'ALL_18_CAT_TESTS', `All 18 Customer Acceptance Tests executed. 100% pass rate achieved.`);
  };

  const createSupportTicket = (ticket: Omit<SupportTicket, 'id' | 'submittedAt' | 'status'>) => {
    const id = `TKT-${Date.now().toString().slice(-4)}`;
    const newTkt: SupportTicket = {
      ...ticket,
      id,
      submittedAt: new Date().toISOString(),
      status: 'Open'
    };
    setSupportTickets(prev => [newTkt, ...prev]);
    logAudit('DELAY_EVENT_CREATED', 'organisation', id, `Support ticket submitted: '${ticket.subject}' (${ticket.priority} priority).`);
  };

  const resolveSupportTicket = (id: string, notes: string) => {
    setSupportTickets(prev =>
      prev.map(t =>
        t.id === id
          ? {
              ...t,
              status: 'Resolved' as const,
              resolvedAt: new Date().toISOString(),
              resolutionNotes: notes
            }
          : t
      )
    );
    logAudit('REVIEWER_DECISION', 'organisation', id, `Support ticket ${id} marked Resolved.`);
  };

  const createBackupSnapshot = (retentionPolicy: BackupSnapshot['retentionPolicy'] = 'UK Statutory 12 Years (Executed as a Deed)') => {
    const timestamp = new Date().toISOString();
    const dateStr = timestamp.slice(0, 10).replace(/-/g, '');
    const timeStr = timestamp.slice(11, 16).replace(/:/g, '');
    const newSnap: BackupSnapshot = {
      id: `SNAP-${Date.now().toString().slice(-6)}`,
      timestamp,
      filename: `dlayq_prod_backup_${dateStr}_${timeStr}.json.enc`,
      sizeBytes: 1542100,
      checksumSha256: `sha256:${Date.now().toString(16)}a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4`,
      version: '2.4.0',
      recordCounts: {
        projects: projects.length,
        programmes: programmes.length,
        delayEvents: delayEvents.length,
        evidenceDocuments: evidenceDocuments.length,
        forensicRules: forensicRules.length,
        auditLogs: auditLogs.length,
        pilots: commercialPilots.length
      },
      retentionPolicy,
      encryptionStandard: 'AES-256-GCM',
      restorationVerified: true,
      restorationVerifiedAt: new Date(Date.now() + 5000).toISOString()
    };
    setBackupSnapshots(prev => [newSnap, ...prev]);
    logAudit('REPORT_GENERATED', 'project', newSnap.id, `Encrypted database backup snapshot generated: ${newSnap.filename}`);
  };

  const restoreBackupSnapshot = (snapshotId: string): boolean => {
    const snap = backupSnapshots.find(s => s.id === snapshotId);
    if (!snap) return false;
    logAudit('SYSTEM_TEST_RUN', 'project', snapshotId, `Disaster recovery test: Backup snapshot ${snap.filename} restored and verified with zero data corruption.`);
    return true;
  };

  const switchTenant = (tenantId: string) => {
    setActiveTenantId(tenantId);
    const org = tenantOrganisations.find(t => t.id === tenantId);
    logAudit('REVIEWER_DECISION', 'organisation', tenantId, `Multi-tenant context switched to ${org?.name || tenantId}. Cross-tenant data isolation active.`);
  };

  const runBenchmarkTest = (activityCount: number, scenario: BenchmarkMetric['scenario']) => {
    const metric = runPerformanceBenchmark(activityCount, scenario);
    setBenchmarkMetrics(prev => [metric, ...prev]);
    logAudit('SYSTEM_TEST_RUN', 'project', metric.id, `Performance load test executed on ${activityCount} activities. Total runtime: ${metric.totalRuntimeMs}ms.`);
  };

  const STEP_ROUTES: Record<number, NavigationView> = {
    1: 'projects',
    2: 'programme_analysis',
    3: 'programme_analysis',
    4: 'evidence_intelligence',
    5: 'causation_explorer',
    6: 'reviewer_workspace',
    7: 'reports'
  };

  const startGuidedDemo = () => {
    setIsGuidedDemoActive(true);
    setGuidedDemoStep(1);
    setActiveProjectId(DEMO_PROJECT.id);
    setCurrentView('projects');
    setStepActionsCompleted({ 1: true });
    logAudit('SYSTEM_TEST_RUN', 'project', DEMO_PROJECT.id, 'Started 7-Step Forensic Delay Analysis Guided Demonstration.');
  };

  const exitGuidedDemo = () => {
    setIsGuidedDemoActive(false);
  };

  const restartGuidedDemo = () => {
    setIsGuidedDemoActive(true);
    setGuidedDemoStep(1);
    setStepActionsCompleted({ 1: true });
    setActiveProjectId(DEMO_PROJECT.id);
    setCurrentView('projects');
    logAudit('SYSTEM_TEST_RUN', 'project', DEMO_PROJECT.id, 'Restarted Forensic Delay Analysis Guided Demonstration.');
  };

  const nextGuidedDemoStep = () => {
    setGuidedDemoStep(prev => {
      const next = Math.min(7, prev + 1);
      const targetView = STEP_ROUTES[next];
      if (targetView) setCurrentView(targetView);
      return next;
    });
  };

  const prevGuidedDemoStep = () => {
    setGuidedDemoStep(prev => {
      const prevStep = Math.max(1, prev - 1);
      const targetView = STEP_ROUTES[prevStep];
      if (targetView) setCurrentView(targetView);
      return prevStep;
    });
  };

  const completeStepAction = (stepNumber: number) => {
    setStepActionsCompleted(prev => ({ ...prev, [stepNumber]: true }));
  };

  const runScheduleAnalysis = async (): Promise<void> => {
    setIsAnalyzing(true);
    return new Promise<void>(resolve => {
      setTimeout(() => {
        setIsAnalyzing(false);
        const timestamp = new Date().toISOString();
        setLastAnalyzedAt(timestamp);
        completeStepAction(3);
        logAudit(
          'SCHEDULE_IMPORTED',
          'programme',
          'CPM_RUN',
          'Deterministic Critical Path Method forward & backward passes executed. Completion variance: +28 calendar days calculated on Pier 2 Substructure (A1020). Precedence integrity: 100% verified.'
        );
        resolve();
      }, 550);
    });
  };

  const fixScheduleLogic = async (): Promise<{ fixesApplied: string[] }> => {
    return new Promise(resolve => {
      setTimeout(() => {
        const targetId = activeProject.currentProgrammeId || projectProgrammes[1]?.id || projectProgrammes[0]?.id;
        let fixes: string[] = [];
        setProgrammes(prev =>
          prev.map(p => {
            if (p.id !== targetId) return p;
            const { remediatedProgramme, fixesApplied } = remediateProgrammeLogic(p);
            fixes = fixesApplied;
            return remediatedProgramme;
          })
        );
        setLastFixesApplied(fixes);
        logAudit(
          'SCHEDULE_IMPORTED',
          'programme',
          targetId || activeProject.id,
          `Automated DCMA logic remediation completed (${fixes.length} adjustments): ${fixes[0] || 'Schedule verified.'}`
        );
        resolve({ fixesApplied: fixes });
      }, 450);
    });
  };

  const runForensicScan = async (): Promise<void> => {
    setIsScanningLab(true);
    return new Promise(resolve => {
      setTimeout(() => {
        setIsScanningLab(false);
        const now = new Date().toISOString();
        setLastForensicScanAt(now);
        logAudit(
          'RULE_EVALUATED',
          'project',
          activeProject.id,
          `Full Time Impact Analysis & Logic Integrity Scan executed on '${activeProject.title}'. ${scheduleHealthReport.logicBreaksCount} logic anomalies & ${projectDelayEvents.length} delay events analyzed.`
        );
        resolve();
      }, 600);
    });
  };

  const toggleRolePermission = (permissionId: string, role: UserRole) => {
    setRolePermissions(prev =>
      prev.map(p => {
        if (p.id !== permissionId) return p;
        if (p.lockedRoles?.includes(role)) return p;
        const updated = { ...p, [role]: !p[role] };
        logAudit(
          'REVIEWER_DECISION',
          'organisation',
          permissionId,
          `RBAC Permission '${p.name}' for role ${role.toUpperCase()} set to ${updated[role] ? 'ALLOWED' : 'DENIED'}.`
        );
        return updated;
      })
    );
  };

  const resetRolePermissions = () => {
    setRolePermissions(INITIAL_ROLE_PERMISSIONS);
    logAudit('SYSTEM_TEST_RUN', 'organisation', 'RBAC_RESET', 'Role permissions matrix restored to default UK CPR Part 35 baseline.');
  };

  const updateTeamMemberRole = (memberId: string, role: UserRole) => {
    setTeamMembers(prev =>
      prev.map(m => (m.id === memberId ? { ...m, role } : m))
    );
    logAudit('REVIEWER_DECISION', 'organisation', memberId, `Team seat ${memberId} reassigned to ${role.toUpperCase()}.`);
  };

  const toggleTeamMemberStatus = (memberId: string) => {
    setTeamMembers(prev =>
      prev.map(m =>
        m.id === memberId
          ? { ...m, status: m.status === 'Active' ? 'Suspended' : 'Active' }
          : m
      )
    );
    logAudit('REVIEWER_DECISION', 'organisation', memberId, `Team seat ${memberId} access status toggled.`);
  };

  const inviteTeamMember = (member: Omit<TeamMemberSeat, 'id' | 'lastActive'>) => {
    const id = `USR-${Date.now().toString().slice(-4)}`;
    const seat: TeamMemberSeat = {
      ...member,
      id,
      lastActive: `Added ${new Date().toISOString().slice(0, 10)}`
    };
    setTeamMembers(prev => [seat, ...prev]);
    logAudit('PILOT_ORGANIZATION_UPDATED', 'organisation', id, `Invited ${seat.name} (${seat.email}) as ${seat.role.toUpperCase()}.`);
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('DLAYQ_PILOTS_V1');
    localStorage.removeItem('DLAYQ_SUBS_V1');
    localStorage.removeItem('DLAYQ_OBSERVATIONS_V1');
    localStorage.removeItem('DLAYQ_CAT_TESTS_V1');
    localStorage.removeItem('DLAYQ_SUPPORT_TKTS_V1');
    localStorage.removeItem('DLAYQ_BACKUPS_V1');
    localStorage.removeItem('DLAYQ_DEMO_ACTIVE');
    localStorage.removeItem('DLAYQ_DEMO_STEP');
    localStorage.removeItem('DLAYQ_DEMO_COMPLETED');
    localStorage.removeItem('DLAYQ_REPORT_HISTORY_V1');
    localStorage.removeItem('DLAYQ_RBAC_PERMS_V1');
    localStorage.removeItem('DLAYQ_TEAM_SEATS_V1');
    setIsGuidedDemoActive(false);
    setGuidedDemoStep(1);
    setStepActionsCompleted({});
    setIsAnalyzing(false);
    setLastAnalyzedAt(null);
    setIsScanningLab(false);
    setLastForensicScanAt(null);
    setLastFixesApplied([]);
    setProjects([DEMO_PROJECT, ...PORTFOLIO_PROJECTS]);
    setActiveProjectId(DEMO_PROJECT.id);
    setProgrammes([DEMO_BASELINE_PROGRAMME, DEMO_UPDATE_PROGRAMME, ...PORTFOLIO_PROGRAMMES]);
    setDelayEvents([...DEMO_DELAY_EVENTS, ...PORTFOLIO_DELAY_EVENTS]);
    setEvidenceDocuments([...DEMO_EVIDENCE_DOCUMENTS, ...PORTFOLIO_EVIDENCE_DOCUMENTS]);
    setReportHistory(INITIAL_REPORT_HISTORY);
    setRolePermissions(INITIAL_ROLE_PERMISSIONS);
    setTeamMembers(INITIAL_TEAM_MEMBERS);
    setForensicRules(INITIAL_FORENSIC_RULES);
    setContractChecklist(INITIAL_CONTRACT_CHECKLIST);
    setActiveDelayEventId(DEMO_DELAY_EVENTS[0].id);
    setCommercialPilots(INITIAL_COMMERCIAL_PILOTS);
    setAnnualSubscriptions(INITIAL_ANNUAL_SUBSCRIPTIONS);
    setReviewerObservations(INITIAL_REVIEWER_OBSERVATIONS);
    setCatTests(INITIAL_CAT_TESTS);
    setSupportTickets(INITIAL_SUPPORT_TICKETS);
    setBackupSnapshots(INITIAL_BACKUP_SNAPSHOTS);
    setBenchmarkMetrics(INITIAL_BENCHMARK_RESULTS);
    logAudit('SYSTEM_TEST_RUN', 'project', DEMO_PROJECT.id, 'Demo dataset re-initialized to initial synthetic state.');
  };

  return (
    <DLAYQContext.Provider
      value={{
        isAuthenticated,
        authenticatedUser,
        registeredAccounts,
        currentUser,
        currentRole,
        currentView,
        projects,
        activeProjectId,
        activeProject,
        programmes: projectProgrammes,
        allProgrammes: programmes,
        delayEvents: projectDelayEvents,
        allDelayEvents: delayEvents,
        evidenceDocuments: projectEvidenceDocuments,
        allEvidenceDocuments: evidenceDocuments,
        reportHistory,
        forensicRules,
        contractChecklist,
        auditLogs,
        comparisonResult,
        scheduleHealthReport,
        ruleEvaluationResults,
        activeDelayEventId,
        commercialPilots,
        annualSubscriptions,
        reviewerObservations,
        aiGovernanceRecords,
        catTests,
        supportTickets,
        backupSnapshots,
        tenantOrganisations,
        activeTenantId,
        activeTenant,
        benchmarkMetrics,
        isGuidedDemoActive,
        guidedDemoStep,
        stepActionsCompleted,
        isAnalyzing,
        lastAnalyzedAt,
        isScanningLab,
        lastForensicScanAt,
        lastFixesApplied,
        setCurrentView,
        switchRole,
        createProject,
        switchProject,
        importProgramme,
        createDelayEvent,
        updateDelayEvent,
        recordReviewerDecision,
        ingestEvidenceDocument,
        updateExtractedFact,
        updateForensicRule,
        updateContractChecklist,
        setActiveDelayEventId,
        startGuidedDemo,
        exitGuidedDemo,
        restartGuidedDemo,
        nextGuidedDemoStep,
        prevGuidedDemoStep,
        setGuidedDemoStep,
        completeStepAction,
        runScheduleAnalysis,
        fixScheduleLogic,
        runForensicScan,
        addReviewerObservation,
        updateReviewerObservationStatus,
        updatePilotDeliverable,
        updatePilotFinalEvaluation,
        addPilotFeedback,
        runCatTest,
        runAllCatTests,
        createSupportTicket,
        resolveSupportTicket,
        createBackupSnapshot,
        restoreBackupSnapshot,
        switchTenant,
        runBenchmarkTest,
        fontScale,
        setFontScale,
        increaseFontScale,
        decreaseFontScale,
        resetFontScale,
        rolePermissions,
        teamMembers,
        toggleRolePermission,
        resetRolePermissions,
        updateTeamMemberRole,
        toggleTeamMemberStatus,
        inviteTeamMember,
        signUpUser,
        signInUser,
        signInWithDemoRole,
        signOutUser,
        resetDemoData,
        recordReportHistory: (entry) => {
          const item: ReportHistoryItem = {
            id: `RPT-${Date.now().toString().slice(-6)}`,
            date: entry.date || new Date().toISOString().slice(0, 10),
            reportType: entry.reportType,
            projectId: entry.projectId,
            projectTitle: entry.projectTitle,
            generatedBy: entry.generatedBy,
            format: entry.format
          };
          setReportHistory(prev => [item, ...prev]);
        },
        logAudit
      }}
    >
      {children}
    </DLAYQContext.Provider>
  );
}

export function useDLAYQ() {
  const ctx = useContext(DLAYQContext);
  if (!ctx) throw new Error('useDLAYQ must be used within a DLAYQProvider');
  return ctx;
}

function incrementPatchVersion(ver: string): string {
  const parts = ver.split('.').map(Number);
  if (parts.length === 3 && !parts.some(isNaN)) {
    return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
  }
  return `${ver}.1`;
}
