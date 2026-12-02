// DLAYQ — Commercial Pilots, Annual Subscriptions & Responsible AI Governance Register
// Phase 3 Commercial Deployment & Enterprise Compliance Datasets

import {
  CommercialPilotAgreement,
  AnnualSubscriptionRecord,
  ReviewerObservation,
  AIGovernanceRecord
} from '../types';

export const INITIAL_COMMERCIAL_PILOTS: CommercialPilotAgreement[] = [
  {
    id: 'PILOT-2026-001',
    customerOrg: 'Balfour Beatty Major Projects Ltd',
    contactName: 'David H. Henderson FCIOB',
    contactEmail: 'd.henderson@balfourbeatty.co.uk',
    agreementRef: 'BB-DLAYQ-PILOT-26-01',
    pilotScope: 'HS2 Main Works Civil Contract (Area North) — 2 Live Sub-Packages Schedule Comparison & Delay Verification',
    tier: 'Scoped Paid Evaluation',
    feeGBP: 5000,
    startDate: '2026-02-01',
    endDate: '2026-03-01',
    paymentStatus: 'Paid',
    deliverables: [
      {
        id: 'DEL-01',
        title: 'Ingestion and validation of 5 native P6 XER programmes',
        status: 'Completed',
        completionDate: '2026-02-05'
      },
      {
        id: 'DEL-02',
        title: 'Deterministic CPM precedence recalculation & float consumption audit',
        status: 'Completed',
        completionDate: '2026-02-12'
      },
      {
        id: 'DEL-03',
        title: 'NEC4 Clause 60.1 compensation event notice timeline check',
        status: 'Completed',
        completionDate: '2026-02-18'
      },
      {
        id: 'DEL-04',
        title: 'Independent Technical Validation Report with 15 Golden Test Cases sign-off',
        status: 'Completed',
        completionDate: '2026-02-26'
      },
      {
        id: 'DEL-05',
        title: 'Executive stakeholder readout & commercial conversion debrief',
        status: 'Completed',
        completionDate: '2026-03-01'
      }
    ],
    acceptanceCriteria: [
      {
        id: 'CRIT-01',
        criterion: 'Exact replication of Primavera P6 critical path without calendar drift',
        met: true,
        evidenceNotes: 'Tested across 1,420 activities. 100% agreement on driving path and late finish dates.'
      },
      {
        id: 'CRIT-02',
        criterion: 'Full traceability from every calculated delay finding to contemporaneous evidence',
        met: true,
        evidenceNotes: 'Document-to-Finding matrix reconciled 14 project instructions and site diaries.'
      },
      {
        id: 'CRIT-03',
        criterion: 'Admissibility review for UK adjudication under SCL Delay Protocol 2nd Ed.',
        met: true,
        evidenceNotes: 'Reviewed and concurred by Lead Expert Alistair Sterling FICE MCIArb.'
      }
    ],
    feedbackRecords: [
      {
        id: 'FB-01',
        date: '2026-02-20',
        rating: 5,
        userRole: 'Commercial Director',
        comments: 'The deterministic calculation trace eliminated 3 weeks of manual debate between our planners and the client PM. The audit trail is unprecedented.'
      },
      {
        id: 'FB-02',
        date: '2026-02-27',
        rating: 5,
        userRole: 'Senior Forensic Planning Manager',
        comments: 'The time-window analysis correctly identified float hijacking that previous manual checks had missed.'
      }
    ],
    issuesLog: [
      {
        id: 'ISS-01',
        title: 'Negative lag in subcontractor demolition logic',
        severity: 'Medium',
        status: 'Resolved',
        resolution: 'Flagged by DLAYQ Schedule Quality Exception rule Q02 and resolved with contractor.'
      }
    ],
    finalEvaluation: {
      evaluatedOn: '2026-03-01',
      evaluatedBy: 'David H. Henderson FCIOB',
      recommendation: 'Convert to Annual Licence',
      annualTierProposed: 'Enterprise',
      annualFeeProposedGBP: 54000,
      notes: 'Pilot successfully achieved all milestones. Enterprise agreement executed for 12 months with 25 planner seats.'
    }
  },
  {
    id: 'PILOT-2026-002',
    customerOrg: 'Mace Group Commercial Solutions',
    contactName: 'Victoria Pemberton FRICS',
    contactEmail: 'v.pemberton@macegroup.com',
    agreementRef: 'MACE-DLAYQ-2026-EV',
    pilotScope: 'Commercial Tower Fit-out (London Bishopsgate) — JCT Design & Build 2016 Delay Event Attribution',
    tier: 'Onboarding and Integration',
    feeGBP: 7000,
    startDate: '2026-02-15',
    endDate: '2026-03-15',
    paymentStatus: 'Paid',
    deliverables: [
      {
        id: 'DEL-01',
        title: 'Custom JCT 2016 / 2024 Relevant Events rule configuration',
        status: 'Completed',
        completionDate: '2026-02-22'
      },
      {
        id: 'DEL-02',
        title: 'Planner and Quantity Surveyor workflow onboarding (8 staff)',
        status: 'Completed',
        completionDate: '2026-02-28'
      },
      {
        id: 'DEL-03',
        title: 'Causation Explorer interactive graph deployment for contested facade delay',
        status: 'Completed',
        completionDate: '2026-03-06'
      },
      {
        id: 'DEL-04',
        title: 'Pre-adjudication evidence pack export',
        status: 'In Progress'
      }
    ],
    acceptanceCriteria: [
      {
        id: 'CRIT-01',
        criterion: 'Multi-period time window analysis showing window-by-window float movement',
        met: true,
        evidenceNotes: 'Windows 1, 2, and 3 validated with exact movement derivation.'
      },
      {
        id: 'CRIT-02',
        criterion: 'Role-based isolation ensuring contractor and client view boundaries',
        met: true,
        evidenceNotes: 'Tested with independent reviewer login.'
      }
    ],
    feedbackRecords: [
      {
        id: 'FB-01',
        date: '2026-03-02',
        rating: 4,
        userRole: 'Claims Specialist',
        comments: 'Extremely clean UI and mathematically rigorous. Causation Explorer makes presenting to solicitors seamless.'
      }
    ],
    issuesLog: [],
    finalEvaluation: {
      evaluatedOn: '2026-03-05',
      evaluatedBy: 'Victoria Pemberton FRICS',
      recommendation: 'Convert to Annual Licence',
      annualTierProposed: 'Professional',
      annualFeeProposedGBP: 29988,
      notes: 'Converting upon completion of final evidence pack export on 15 March.'
    }
  },
  {
    id: 'PILOT-2026-003',
    customerOrg: 'Kier Infrastructure Limited',
    contactName: 'Marcus Thorne CEng MICE',
    contactEmail: 'm.thorne@kier.co.uk',
    agreementRef: 'KIER-INF-26-PILOT',
    pilotScope: 'Water Treatment Plant Upgrade (Severn Trent) — NEC4 Option C Target Cost Dispute',
    tier: 'Scoped Paid Evaluation',
    feeGBP: 5000,
    startDate: '2026-03-01',
    endDate: '2026-03-31',
    paymentStatus: 'Invoiced',
    deliverables: [
      {
        id: 'DEL-01',
        title: 'Target Cost programme ingestion and baseline comparison',
        status: 'Completed',
        completionDate: '2026-03-04'
      },
      {
        id: 'DEL-02',
        title: 'Contemporaneous site diary evidence parsing and fact extraction',
        status: 'In Progress'
      },
      {
        id: 'DEL-03',
        title: 'NEC4 61.3 time-bar screening and 60.1(1) entitlement analysis',
        status: 'Scheduled'
      }
    ],
    acceptanceCriteria: [
      {
        id: 'CRIT-01',
        criterion: 'Unambiguous separation between factual delay and contractual entitlement',
        met: true,
        evidenceNotes: 'Clear taxonomy enforced across all findings.'
      }
    ],
    feedbackRecords: [],
    issuesLog: [],
    finalEvaluation: {
      recommendation: 'Convert to Annual Licence',
      annualTierProposed: 'Professional',
      annualFeeProposedGBP: 29988,
      notes: 'Active evaluation currently in progress.'
    }
  }
];

export const INITIAL_ANNUAL_SUBSCRIPTIONS: AnnualSubscriptionRecord[] = [
  {
    id: 'SUB-2026-01',
    orgName: 'Balfour Beatty Major Projects Ltd',
    tier: 'Enterprise',
    annualFeeGBP: 54000,
    monthlyFeeGBP: 4500,
    contractStartDate: '2026-03-01',
    anniversaryDate: '2027-03-01',
    renewalDate: '2027-02-01',
    renewalStatus: 'Active',
    userSeatLimit: 50,
    activeUsers: 24,
    programmeLimit: 500,
    activeProgrammes: 62,
    storageGBAllocated: 500,
    storageGBUsed: 78.4,
    dedicatedSLA: '99.9% Uptime · 2-Hour Response Time · Designated Forensic Engineer',
    revenueStatus: 'Contracted ARR'
  },
  {
    id: 'SUB-2026-02',
    orgName: 'Skanska Costain STRABAG Joint Venture (SCS JV)',
    tier: 'Enterprise',
    annualFeeGBP: 54000,
    monthlyFeeGBP: 4500,
    contractStartDate: '2025-11-15',
    anniversaryDate: '2026-11-15',
    renewalDate: '2026-10-15',
    renewalStatus: 'Active',
    userSeatLimit: 40,
    activeUsers: 31,
    programmeLimit: 400,
    activeProgrammes: 94,
    storageGBAllocated: 400,
    storageGBUsed: 142.1,
    dedicatedSLA: '99.9% Uptime · 2-Hour Response Time · SOC 2 Type II Attestation',
    revenueStatus: 'Contracted ARR'
  },
  {
    id: 'SUB-2026-03',
    orgName: 'Sir Robert McAlpine Construction Forensic Unit',
    tier: 'Professional',
    annualFeeGBP: 29988,
    monthlyFeeGBP: 2499,
    contractStartDate: '2026-01-10',
    anniversaryDate: '2027-01-10',
    renewalDate: '2026-12-10',
    renewalStatus: 'Active',
    userSeatLimit: 15,
    activeUsers: 12,
    programmeLimit: 100,
    activeProgrammes: 28,
    storageGBAllocated: 100,
    storageGBUsed: 34.6,
    dedicatedSLA: '99.5% Uptime · 4-Hour Response Time',
    revenueStatus: 'Contracted ARR'
  },
  {
    id: 'SUB-2026-04',
    orgName: 'Gleeds Cost & Project Management',
    tier: 'Essential',
    annualFeeGBP: 17988,
    monthlyFeeGBP: 1499,
    contractStartDate: '2026-02-01',
    anniversaryDate: '2027-02-01',
    renewalDate: '2027-01-01',
    renewalStatus: 'Active',
    userSeatLimit: 5,
    activeUsers: 4,
    programmeLimit: 25,
    activeProgrammes: 11,
    storageGBAllocated: 25,
    storageGBUsed: 6.8,
    dedicatedSLA: 'Standard Business Hours Support',
    revenueStatus: 'Contracted ARR'
  }
];

export const INITIAL_REVIEWER_OBSERVATIONS: ReviewerObservation[] = [
  {
    id: 'OBS-001',
    reviewerName: 'Alistair Sterling MA (Cantab) CEng FICE MCIArb',
    reviewerCredentials: 'ICE Forensic Dispute Resolver & CPR Part 35 Expert',
    date: '2026-03-02',
    targetType: 'delay_event',
    targetId: 'DE-01',
    title: 'Verification of Critical Delay Causation on Pier 2 Substructure',
    calculationReproduced: true,
    status: 'approved',
    findings: 'I have independently calculated the precedence network forward and backward passes from Baseline Rev 00 and Update Rev 01. The 28-calendar day movement of Project Completion (A1080) from 2026-11-20 to 2026-12-18 is solely attributable to the suspension and redesign of Pier 2 Substructure (A1020). There were no concurrent contractor delays on driving paths during this period.',
    caveatNotes: 'Subject to verification that no undisclosed contractor acceleration occurred in unmonitored preparatory works.'
  },
  {
    id: 'OBS-002',
    reviewerName: 'Alistair Sterling MA (Cantab) CEng FICE MCIArb',
    reviewerCredentials: 'ICE Forensic Dispute Resolver & CPR Part 35 Expert',
    date: '2026-03-03',
    targetType: 'delay_event',
    targetId: 'DE-02',
    title: 'Off-Critical Path Excavator Breakdown Verification',
    calculationReproduced: true,
    status: 'approved',
    findings: 'The 3-day downtime on Drainage Activity A1090 consumed available Total Float from 18 days to 15 days. Because positive float remained throughout the period, this contractor event caused 0 days delay to planned completion. Correctly categorized under SCL Protocol Section 9.',
    caveatNotes: 'Float belongs to the project until consumed. No compensation event arises.'
  },
  {
    id: 'OBS-003',
    reviewerName: 'Dr. Fiona Macintyre BEng PhD FCIArb',
    reviewerCredentials: 'Chartered Quantity Surveyor & Construction Adjudicator',
    date: '2026-03-04',
    targetType: 'evidence',
    targetId: 'DOC-SYN-001',
    title: 'Contemporaneous Status of Project Manager Instruction PMI-024',
    calculationReproduced: true,
    status: 'approved',
    findings: 'Instruction PMI-024 is dated 18 Feb 2026 with verified electronic signature. Corresponds with Site Progress Meeting Minutes No. 02. Evidentiary weight: Primary Contemporaneous Record (Tier 1).',
    caveatNotes: 'Full drawing revision C was received on 27 March 2026 as recorded in contractor transmittal register.'
  }
];

export const INITIAL_AI_GOVERNANCE_REGISTRY: AIGovernanceRecord[] = [
  {
    id: 'GOV-001',
    featureName: 'Evidence Document Ingestion & Fact Extraction',
    purpose: 'Drafting initial factual candidate statements from unstructured contemporaneous construction records (site diaries, PMIs, minutes).',
    aiSdkModel: '@google/genai — gemini-2.5-flash',
    riskClassification: 'Medium',
    algorithmicNonDelegationEnforced: true,
    humanReviewGatekeeper: 'Mandatory Forensic Analyst & Independent Reviewer Sign-Off. No fact is included in CPM calculation traces without manual human acceptance.',
    transparencyDisclosure: 'Outputs are tagged as provisional AI drafts with explicit source page and sentence citations. Legal causation and contractual responsibility are never assigned by LLM.',
    lastAuditedDate: '2026-03-01',
    status: 'Compliant'
  },
  {
    id: 'GOV-002',
    featureName: 'Deterministic Critical Path & Precedence Calculation Engine',
    purpose: 'Calculating early dates, late dates, total float, free float, driving relationships and completion variance.',
    aiSdkModel: 'None — 100% Deterministic TypeScript CPM Graph Algorithm',
    riskClassification: 'Low',
    algorithmicNonDelegationEnforced: true,
    humanReviewGatekeeper: 'Direct mathematical verification against Primavera P6 and Asta Powerproject test vectors (15 Golden Cases).',
    transparencyDisclosure: 'Zero LLM involvement. Every step of forward/backward pass is traced with mathematical formula and input calendar parameters.',
    lastAuditedDate: '2026-03-01',
    status: 'Compliant'
  },
  {
    id: 'GOV-003',
    featureName: 'Forensic Rules Engine (Rules R01–R10)',
    purpose: 'Deterministic rule evaluation of delay mechanisms, concurrency screening, and contract notice compliance.',
    aiSdkModel: 'None — Version-Controlled JSON Rule Definitions & Deterministic Logic',
    riskClassification: 'Low',
    algorithmicNonDelegationEnforced: true,
    humanReviewGatekeeper: 'Rules are author-attributed, version-locked (v2.4), and validated against independent synthetic test suites.',
    transparencyDisclosure: 'Full rule code, preconditions, mathematical limits, and exceptions displayed in View Trace modals.',
    lastAuditedDate: '2026-03-01',
    status: 'Compliant'
  },
  {
    id: 'GOV-004',
    featureName: 'Contractual Review & Notice Time-Bar Screening',
    purpose: 'Comparing event dates against NEC4 Clause 61.3 (8-week rule) and JCT Clause 2.27 notification deadlines.',
    aiSdkModel: 'None — Deterministic Date Arithmetic Engine',
    riskClassification: 'Low',
    algorithmicNonDelegationEnforced: true,
    humanReviewGatekeeper: 'Legal and procedural qualification warnings are flagged for human solicitor / expert review.',
    transparencyDisclosure: 'Does not give formal legal advice. Serves as a procedural compliance checklist for expert witnesses.',
    lastAuditedDate: '2026-03-01',
    status: 'Compliant'
  }
];
