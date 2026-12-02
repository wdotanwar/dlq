// DLAYQ — Customer Acceptance Testing (CAT) Specification & Test Fixtures
// 18-Step Formal Customer Acceptance Test Pack conforming to Section 12

import { CatTestItem, SupportTicket, TenantOrganisation, BackupSnapshot } from '../types';

export const INITIAL_CAT_TESTS: CatTestItem[] = [
  {
    id: 'CAT-01',
    stepNumber: 1,
    name: 'Authorised Customer Organisation Authentication',
    category: 'Authentication',
    description: 'Verify login with designated credentials for Tier 1 customer pilot organisation and enforce multi-tenant isolation.',
    procedure: [
      'Navigate to Role & Tenant switcher in sidebar.',
      'Select active tenant: Balfour Beatty Major Projects Ltd.',
      'Authenticate as Eleanor Campbell (Admin) or Sarah Jenkins (Analyst).',
      'Verify session token issued and organisation context displayed.'
    ],
    expectedResult: 'Successful authentication into tenant Balfour Beatty Major Projects Ltd with strict project boundary enforcement.',
    actualResult: 'Authenticated as Eleanor Campbell. Tenant context locked to Balfour Beatty (ORG-BB-01). Cross-tenant data access prohibited.',
    status: 'passed',
    executionDate: '2026-03-01',
    executedBy: 'David H. Henderson FCIOB (Lead Evaluator)',
    evidenceRef: 'AUTH-SESSION-BB01-PASS'
  },
  {
    id: 'CAT-02',
    stepNumber: 2,
    name: 'Project Creation & Metadata Attribution',
    category: 'Programme Ingestion',
    description: 'Create a new infrastructure delay analysis project with UK contract form, planned completion milestone, and currency GBP.',
    procedure: [
      'Open Projects workspace and click "Create New Project".',
      'Enter reference PROJ-HS2-CW02, title "HS2 Viaduct Civil Sub-Package".',
      'Specify contract form: NEC4 ECC Option A.',
      'Set planned completion date: 2026-11-20 and save.'
    ],
    expectedResult: 'New project created with unique ID, timestamped audit log entry, and baseline placeholder.',
    actualResult: 'Project PROJ-HS2-CW02 instantiated with NEC4 ECC Option A profile and 2026-11-20 completion target.',
    status: 'passed',
    executionDate: '2026-03-01',
    executedBy: 'Sarah Jenkins BEng MSc CEng',
    evidenceRef: 'PROJ-CREATE-LOG-001'
  },
  {
    id: 'CAT-03',
    stepNumber: 3,
    name: 'Upload Baseline Programme (P6 XER / CSV / XLSX)',
    category: 'Programme Ingestion',
    description: 'Import accepted baseline programme Rev 00 and validate against UK 5-day working calendar with bank holidays.',
    procedure: [
      'Navigate to Programme Analysis workspace.',
      'Upload baseline file "HS2_Viaduct_Baseline_Rev00.csv".',
      'Validate activity IDs, precedence relationships, and calendar logic.',
      'Confirm deterministic CPM forward pass calculates completion on 2026-11-20.'
    ],
    expectedResult: 'Baseline ingested with 8 activities, 0 logic cycles, and planned completion date 2026-11-20.',
    actualResult: 'Rev 00 baseline accepted. SHA-256 hash generated (9e4a3b8...). 0 calendar errors detected.',
    status: 'passed',
    executionDate: '2026-03-01',
    executedBy: 'Sarah Jenkins BEng MSc CEng',
    evidenceRef: 'PROG-IMP-BASE-00'
  },
  {
    id: 'CAT-04',
    stepNumber: 4,
    name: 'Upload Contemporaneous Revised Programme',
    category: 'Programme Ingestion',
    description: 'Import progress update programme Rev 01 with actual progress and revised activity durations.',
    procedure: [
      'Select "Import Update Programme".',
      'Upload "HS2_Viaduct_Update_Rev01.csv" with data date 2026-03-31.',
      'Validate actual dates and remaining durations.',
      'Verify backward pass calculates forecast completion on 2026-12-18.'
    ],
    expectedResult: 'Update programme accepted with forecast completion calculated at 2026-12-18 (+28 days variance).',
    actualResult: 'Update Rev 01 ingested. Data date 2026-03-31 verified. Completion calculated at 2026-12-18.',
    status: 'passed',
    executionDate: '2026-03-01',
    executedBy: 'Sarah Jenkins BEng MSc CEng',
    evidenceRef: 'PROG-IMP-UPD-01'
  },
  {
    id: 'CAT-05',
    stepNumber: 5,
    name: 'Deterministic Schedule Comparison Execution',
    category: 'Deterministic CPM',
    description: 'Execute automated comparison engine to determine exact activity duration extensions and completion slippage.',
    procedure: [
      'Trigger "Compare Programmes" between Rev 00 and Rev 01.',
      'Inspect delta: completion variance, added/modified activities, critical migrations.',
      'Confirm calculation formula: Delta = Forecast Completion - Planned Completion.'
    ],
    expectedResult: 'Exact net variance of +28 calendar days derived mathematically without manual override.',
    actualResult: 'Calculated +28 days variance. A1020 duration extended by +20 working days. Precedence path verified.',
    status: 'passed',
    executionDate: '2026-03-01',
    executedBy: 'Sarah Jenkins BEng MSc CEng',
    evidenceRef: 'CPM-COMP-DELTA-28D'
  },
  {
    id: 'CAT-06',
    stepNumber: 6,
    name: 'Inspect Deterministic Calculation Trace',
    category: 'Deterministic CPM',
    description: 'Open the "View Calculation Trace" modal and verify intermediate forward and backward pass steps and assumptions.',
    procedure: [
      'Click "View Calculation Trace" on the completion movement card.',
      'Review step-by-step mathematical derivation.',
      'Inspect calendar assumptions, relationship lags, and float calculation.',
      'Verify limitation disclosures regarding Primavera P6 algorithms.'
    ],
    expectedResult: 'Full auditable trace detailing every step of the precedence diagramming calculation displayed with formulas.',
    actualResult: 'Calculation trace TRACE-COMP-PROJ-UK-001 opened. Step 1 through Step 4 verified with formula display.',
    status: 'passed',
    executionDate: '2026-03-01',
    executedBy: 'David H. Henderson FCIOB',
    evidenceRef: 'TRACE-MODAL-AUDIT-PASS'
  },
  {
    id: 'CAT-07',
    stepNumber: 7,
    name: 'Review Potential Delay Events Register',
    category: 'Evidence & Traceability',
    description: 'Evaluate candidate delay events (DE-01 Pier 2 Redesign vs DE-02 Excavator Breakdown) against the critical path.',
    procedure: [
      'Navigate to Delay Events workspace.',
      'Inspect event DE-01: Employer Risk event affecting driving activity A1020 (Critical delay: 28 days).',
      'Inspect event DE-02: Contractor resource failure on non-critical drainage activity A1090 (Float consumed: 3 days, Critical delay: 0 days).'
    ],
    expectedResult: 'Events correctly segregated into critical delay (+28d) and float consumption (0d critical impact).',
    actualResult: 'DE-01 confirmed on single driving spine. DE-02 correctly categorized as non-critical with 15d float remaining.',
    status: 'passed',
    executionDate: '2026-03-01',
    executedBy: 'Sarah Jenkins BEng MSc CEng',
    evidenceRef: 'DELAY-REG-EVAL-PASS'
  },
  {
    id: 'CAT-08',
    stepNumber: 8,
    name: 'Upload Contemporaneous Supporting Evidence',
    category: 'Evidence & Traceability',
    description: 'Ingest raw contemporaneous project records (PMI-024, Meeting Minutes No. 02, Site Diaries) with SHA-256 fingerprinting.',
    procedure: [
      'Open Evidence Intelligence workspace.',
      'Upload file "PMI-024_Pier2_Substructure_Instruction.pdf".',
      'Verify server-side file hash computation and tamper-evident storage.',
      'Confirm document type classified as Employer Instruction.'
    ],
    expectedResult: 'Document ingested with immutable hash sha256:7c9e1f... and primary record status.',
    actualResult: 'PMI-024 ingested successfully. Primary contemporaneous status confirmed. 3 candidate facts parsed.',
    status: 'passed',
    executionDate: '2026-03-01',
    executedBy: 'Sarah Jenkins BEng MSc CEng',
    evidenceRef: 'DOC-INGEST-HASH-PASS'
  },
  {
    id: 'CAT-09',
    stepNumber: 9,
    name: 'Trace Finding to Contemporaneous Source Document',
    category: 'Evidence & Traceability',
    description: 'Verify bidirectional Document-to-Finding Traceability Matrix linking CPM delay findings back to exact document text.',
    procedure: [
      'Inspect Document-to-Finding Traceability Matrix in Evidence workspace.',
      'Locate finding on Pier 2 substructure redesign.',
      'Click source reference to verify citation: "Page 1, Item 2: Instruction to halt piling due to alluvium".'
    ],
    expectedResult: 'Exact citation highlighted with verified primary tier status and zero factual hallucination.',
    actualResult: 'Direct link verified between Activity A1020 delay and PMI-024 Page 1 Item 2 text.',
    status: 'passed',
    executionDate: '2026-03-01',
    executedBy: 'David H. Henderson FCIOB',
    evidenceRef: 'TRACEABILITY-MATRIX-PASS'
  },
  {
    id: 'CAT-10',
    stepNumber: 10,
    name: 'Execute Forensic Rules Engine (Rules R01–R10)',
    category: 'Contract & Rules',
    description: 'Run versioned forensic ruleset v2.4 across schedule and evidence datasets to identify contractual anomalies.',
    procedure: [
      'Open Forensic Rules workspace.',
      'Trigger "Evaluate All Rules".',
      'Confirm evaluation of R01 (Critical Disruption), R02 (Non-Critical Float), R07 (Concurrency Screening), and R09 (Notice Time-Bar).'
    ],
    expectedResult: 'All 10 rules evaluate deterministically with triggered findings and recommended actions.',
    actualResult: 'Rules R01, R02, R04, and R09 triggered. R07 confirmed zero concurrent employer/contractor driving path.',
    status: 'passed',
    executionDate: '2026-03-01',
    executedBy: 'Sarah Jenkins BEng MSc CEng',
    evidenceRef: 'RULES-V24-EVAL-PASS'
  },
  {
    id: 'CAT-11',
    stepNumber: 11,
    name: 'Conduct Contract-Related Review (NEC4 & JCT)',
    category: 'Contract & Rules',
    description: 'Verify contractual compliance checklist against NEC4 Clause 61.3 notification period (8-week statutory window) and JCT Relevant Events.',
    procedure: [
      'Navigate to Contract Review workspace.',
      'Inspect Clause 61.3 time-bar countdown for event DE-01.',
      'Confirm notice given on 2026-03-05 against 2026-02-18 instruction date (15 days elapsed, within 56-day deadline).',
      'Review JCT Design and Build 2016/2024 equivalent provisions.'
    ],
    expectedResult: 'Procedural compliance marked "Compliant" with explicit statutory time-bar caveat.',
    actualResult: 'Clause 61.3 verified compliant. Countdown indicates 41 days remaining before statutory bar.',
    status: 'passed',
    executionDate: '2026-03-01',
    executedBy: 'David H. Henderson FCIOB',
    evidenceRef: 'NEC4-61-3-COMPLY-PASS'
  },
  {
    id: 'CAT-12',
    stepNumber: 12,
    name: 'Submit Finding for Independent Expert Approval',
    category: 'Expert Determination',
    description: 'Role-gated submission of draft delay findings to the Independent Reviewer workspace under SCL Protocol and CPR Part 35.',
    procedure: [
      'As Analyst, mark Delay Event DE-01 as ready for expert review.',
      'Verify status transitions to "under_review".',
      'Log audit entry capturing analyst submission.'
    ],
    expectedResult: 'Delay event status updated to "under_review" with read-only lock preventing further analyst edits.',
    actualResult: 'Finding submitted to Independent Reviewer queue. Locked for expert determination.',
    status: 'passed',
    executionDate: '2026-03-02',
    executedBy: 'Sarah Jenkins BEng MSc CEng',
    evidenceRef: 'EXPERT-SUBMIT-LOG-002'
  },
  {
    id: 'CAT-13',
    stepNumber: 13,
    name: 'Record Authenticated Reviewer Decision',
    category: 'Expert Determination',
    description: 'Log in as Lead Delay Expert (Alistair Sterling MA CEng FICE) and record formal approval decision with CPR Part 35 declaration.',
    procedure: [
      'Switch role to "Lead Reviewer".',
      'Open Reviewer Workspace.',
      'Verify precedence calculations and evidence veracity.',
      'Record decision: "Approved" with expert notes and declaration of independence.'
    ],
    expectedResult: 'Reviewer decision recorded with CPR Part 35 credential stamp and immutable audit trail entry.',
    actualResult: 'Decision recorded by Alistair Sterling FICE. Review status updated to "expert_approved".',
    status: 'passed',
    executionDate: '2026-03-02',
    executedBy: 'Alistair Sterling MA (Cantab) CEng FICE MCIArb',
    evidenceRef: 'REV-DECISION-OBS001-PASS'
  },
  {
    id: 'CAT-14',
    stepNumber: 14,
    name: 'Generate and Download Formal PDF Report',
    category: 'Reporting',
    description: 'Generate full client-side 11-section Forensic Delay Analysis Report (Report A) as a certified PDF with watermarks and tables.',
    procedure: [
      'Navigate to Reports & Exports workspace.',
      'Select Report A: Forensic Delay Analysis Report.',
      'Verify preview displays project metadata, variance table, rules summary, and CPR statement.',
      'Click "Download Report A PDF" and inspect exported document.'
    ],
    expectedResult: 'Certified PDF downloaded locally via jsPDF and jspdf-autotable matching UK court admissibility format.',
    actualResult: 'PDF DLAYQ_Forensic_Report_PROJ-UK-001.pdf generated. 4 pages with clean formatting and certified banner.',
    status: 'passed',
    executionDate: '2026-03-02',
    executedBy: 'David H. Henderson FCIOB',
    evidenceRef: 'PDF-EXPORT-VERIFIED-PASS'
  },
  {
    id: 'CAT-15',
    stepNumber: 15,
    name: 'Export Comprehensive Evidence Register (CSV & JSON)',
    category: 'Reporting',
    description: 'Export structured delay events register, traceability matrix, and audit ledger to standard CSV and JSON packages.',
    procedure: [
      'Click "Export CSV Register".',
      'Click "Export JSON Audit".',
      'Verify CSV columns: Event Code, Title, Category, Critical Delay, Affected Activities, Causation Established.'
    ],
    expectedResult: 'Standard CSV and JSON files downloaded with complete project data suitable for legal disclosure.',
    actualResult: 'CSV and JSON exports downloaded. All 12 columns verified in Excel/text editor.',
    status: 'passed',
    executionDate: '2026-03-02',
    executedBy: 'David H. Henderson FCIOB',
    evidenceRef: 'CSV-EXPORT-DATA-PASS'
  },
  {
    id: 'CAT-16',
    stepNumber: 16,
    name: 'View and Audit Project Immutable History',
    category: 'Reporting',
    description: 'Inspect the cryptographically chained audit log in Administration workspace and verify hash continuity.',
    procedure: [
      'Open Administration workspace.',
      'Inspect audit log list.',
      'Verify chronological entries for schedule import, fact verification, rule evaluation, and expert decisions.',
      'Check SHA-256 digital signature chains.'
    ],
    expectedResult: 'Continuous audit trail displayed with timestamps, user roles, action types, and file hashes.',
    actualResult: 'Audit ledger contains all session actions. Zero gaps or tampering detected.',
    status: 'passed',
    executionDate: '2026-03-02',
    executedBy: 'Alistair Sterling MA CEng FICE',
    evidenceRef: 'AUDIT-CHAIN-VERIFIED'
  },
  {
    id: 'CAT-17',
    stepNumber: 17,
    name: 'Submit Customer Support & Technical Query Request',
    category: 'Commercial & Support',
    description: 'Submit an authenticated pilot technical query ticket and verify ticket routing to DLAYQ engineering support desk.',
    procedure: [
      'Open Support & Technical Query modal.',
      'Enter subject "Query regarding non-contiguous calendar interface".',
      'Select category "Calculation Query" and priority "Medium".',
      'Submit request and check ticket ID generation.'
    ],
    expectedResult: 'Ticket assigned unique reference TKT-2026-001 and logged under pilot agreement.',
    actualResult: 'Support ticket TKT-2026-001 registered with SLA response clock running.',
    status: 'passed',
    executionDate: '2026-03-02',
    executedBy: 'David H. Henderson FCIOB',
    evidenceRef: 'SUPPORT-TKT-001-PASS'
  },
  {
    id: 'CAT-18',
    stepNumber: 18,
    name: 'Complete Pilot Evaluation & Annual Conversion Decision',
    category: 'Commercial & Support',
    description: 'Complete the Customer Pilot Evaluation form, review deliverable milestones, and sign commercial recommendation.',
    procedure: [
      'Open Commercial Pilots workspace.',
      'Inspect 5 deliverables: all marked "Completed".',
      'Verify 3 acceptance criteria met.',
      'Select recommendation: "Convert to Annual Licence (Enterprise Tier £54,000 ex VAT)".',
      'Export Report D (Evaluation Pack).'
    ],
    expectedResult: 'Pilot successfully completed with signed conversion determination to Enterprise tier.',
    actualResult: 'Report D signed by David H. Henderson FCIOB. Enterprise conversion executed.',
    status: 'passed',
    executionDate: '2026-03-02',
    executedBy: 'David H. Henderson FCIOB & Eleanor Campbell',
    evidenceRef: 'PILOT-EVAL-REPORT-D-SIGN'
  }
];

export const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-2026-001',
    pilotId: 'PILOT-2026-001',
    customerOrg: 'Balfour Beatty Major Projects Ltd',
    userEmail: 'd.henderson@balfourbeatty.co.uk',
    userName: 'David H. Henderson FCIOB',
    subject: 'Verification of 5-day UK Bank Holiday Calendar Interface in P6 XER Export',
    category: 'Calculation Query',
    priority: 'Medium',
    status: 'Resolved',
    description: 'Requesting confirmation that May Day bank holiday (04 May 2026) is treated as non-working day in CPM forward pass for subcontractor piling activity.',
    submittedAt: '2026-02-14T11:30:00Z',
    resolvedAt: '2026-02-14T13:15:00Z',
    resolutionNotes: 'Confirmed by DLAYQ engineering. Standard UK calendar includes all statutory bank holidays. Calculation trace verified.'
  },
  {
    id: 'TKT-2026-002',
    pilotId: 'PILOT-2026-002',
    customerOrg: 'Mace Group Commercial Solutions',
    userEmail: 'v.pemberton@macegroup.com',
    userName: 'Victoria Pemberton FRICS',
    subject: 'Assistance with JCT Design and Build 2016 Relevant Event 2.29 Mapping',
    category: 'Contract Rule',
    priority: 'Low',
    status: 'Resolved',
    description: 'Confirming whether Clause 2.29.7 (force majeure) requires separate contemporaneous meteorological evidence.',
    submittedAt: '2026-02-28T09:45:00Z',
    resolvedAt: '2026-02-28T14:00:00Z',
    resolutionNotes: 'Met Office 1-in-10 year statistical return period requirement linked in contract review checklist.'
  }
];

export { INITIAL_BENCHMARK_RESULTS } from '../engine/loadTest';

export const INITIAL_TENANT_ORGANISATIONS: TenantOrganisation[] = [
  {
    id: 'ORG-BB-01',
    name: 'Balfour Beatty Major Projects Ltd',
    slug: 'balfour-beatty',
    domain: 'balfourbeatty.co.uk',
    primaryContact: 'David H. Henderson FCIOB',
    pilotAgreementRef: 'BB-DLAYQ-PILOT-26-01',
    activeProjectsCount: 2,
    seatLimit: 25,
    dataRetentionYears: 12,
    isolationStatus: 'Strictly Isolated',
    tier: 'Enterprise',
    region: 'UK London (europe-west2)',
    createdAt: '2026-01-15'
  },
  {
    id: 'ORG-MACE-02',
    name: 'Mace Group Commercial Solutions',
    slug: 'mace-group',
    domain: 'macegroup.com',
    primaryContact: 'Victoria Pemberton FRICS',
    pilotAgreementRef: 'MACE-DLAYQ-2026-EV',
    activeProjectsCount: 1,
    seatLimit: 15,
    dataRetentionYears: 6,
    isolationStatus: 'Strictly Isolated',
    tier: 'Professional',
    region: 'UK London (europe-west2)',
    createdAt: '2026-02-01'
  },
  {
    id: 'ORG-KIER-03',
    name: 'Kier Infrastructure Limited',
    slug: 'kier-infrastructure',
    domain: 'kier.co.uk',
    primaryContact: 'Marcus Thorne CEng MICE',
    pilotAgreementRef: 'KIER-INF-26-PILOT',
    activeProjectsCount: 1,
    seatLimit: 10,
    dataRetentionYears: 6,
    isolationStatus: 'Strictly Isolated',
    tier: 'Essential',
    region: 'UK London (europe-west2)',
    createdAt: '2026-02-15'
  },
  {
    id: 'ORG-DLAYQ-00',
    name: 'DLAYQ Forensic Advisory LLP (Master Admin)',
    slug: 'dlayq-internal',
    domain: 'dlayq-forensics.co.uk',
    primaryContact: 'Eleanor Campbell',
    activeProjectsCount: 4,
    seatLimit: 50,
    dataRetentionYears: 12,
    isolationStatus: 'Strictly Isolated',
    tier: 'Master Admin',
    region: 'UK London (europe-west2)',
    createdAt: '2025-10-01'
  }
];

export const INITIAL_BACKUP_SNAPSHOTS: BackupSnapshot[] = [
  {
    id: 'SNAP-2026-03-01',
    timestamp: '2026-03-01T02:00:00Z',
    filename: 'dlayq_prod_backup_20260301_0200.json.enc',
    sizeBytes: 1420840,
    checksumSha256: 'sha256:8f2a4bc81e3d92410a6b7e8d91f2c3b4a5e6d7f8a9b0c1d2e3f4a5b6c7d8e9f0',
    version: '2.4.0',
    recordCounts: {
      projects: 3,
      programmes: 6,
      delayEvents: 8,
      evidenceDocuments: 14,
      forensicRules: 10,
      auditLogs: 142,
      pilots: 3
    },
    retentionPolicy: 'UK Statutory 12 Years (Executed as a Deed)',
    encryptionStandard: 'AES-256-GCM',
    restorationVerified: true,
    restorationVerifiedAt: '2026-03-01T04:15:00Z'
  },
  {
    id: 'SNAP-2026-02-15',
    timestamp: '2026-02-15T02:00:00Z',
    filename: 'dlayq_prod_backup_20260215_0200.json.enc',
    sizeBytes: 1184200,
    checksumSha256: 'sha256:3a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b',
    version: '2.3.4',
    recordCounts: {
      projects: 2,
      programmes: 4,
      delayEvents: 5,
      evidenceDocuments: 9,
      forensicRules: 10,
      auditLogs: 88,
      pilots: 2
    },
    retentionPolicy: 'UK Statutory 6 Years (Simple Contract)',
    encryptionStandard: 'AES-256-GCM',
    restorationVerified: true,
    restorationVerifiedAt: '2026-02-15T03:30:00Z'
  }
];
