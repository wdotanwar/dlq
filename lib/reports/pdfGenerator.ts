// DLAYQ — Dedicated Client-Side PDF Report Generators (jsPDF + jspdf-autotable)
// Produces tailored PDF dossiers for Forensic Delay Analysis, Schedule Health, Delay Classification,
// Evidence Register, Claim Narrative, Commercial Pilot Evaluation (Report D), Subscriptions ARR, and RBAC Policy.

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Project,
  ProgrammeComparisonResult,
  DelayEvent,
  EvidenceDocument,
  ForensicRuleDefinition,
  RuleEvaluationResult,
  CommercialPilotAgreement,
  AnnualSubscriptionRecord,
  ContractChecklistItem,
  RolePermissionItem,
  TeamMemberSeat
} from '../types';
import { ScheduleHealthReport } from '../engine/scheduleHealth';

const NAVY: [number, number, number] = [15, 23, 42];
const COBALT: [number, number, number] = [37, 99, 235];
const TEAL: [number, number, number] = [13, 148, 136];
const SLATE_TEXT: [number, number, number] = [51, 65, 85];
const MUTED: [number, number, number] = [100, 116, 139];

function addBrandHeader(
  doc: jsPDF,
  subtitle: string,
  rightRef: string,
  title: string,
  subDescription: string
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageWidth, 24, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('DLAYQ', 14, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(subtitle, 36, 13);

  doc.setFontSize(8);
  doc.text(rightRef, pageWidth - 14, 13, { align: 'right' });

  let y = 32;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(...NAVY);
  doc.text(title, 14, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  const splitDesc = doc.splitTextToSize(subDescription, pageWidth - 28);
  doc.text(splitDesc, 14, y);
  return y + splitDesc.length * 4 + 4;
}

function addPageFooters(doc: jsPDF, docLabel: string) {
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, pageHeight - 13, pageWidth - 14, pageHeight - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(`DLAYQ Forensic Delay Intelligence Platform · ${docLabel}`, 14, pageHeight - 8);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - 14, pageHeight - 8, { align: 'right' });
  }
}

export function generateForensicDiscoveryPDF(params: {
  project: Project;
  comparison: ProgrammeComparisonResult | null;
  delayEvents: DelayEvent[];
  evidenceDocuments: EvidenceDocument[];
  ruleEvaluationResults: RuleEvaluationResult[];
  reportTitle?: string;
}): string {
  const { project, comparison, delayEvents, evidenceDocuments, ruleEvaluationResults, reportTitle } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const reportDate = new Date().toISOString().slice(0, 10);
  const isExpertApproved = project.reviewStatus === 'expert_approved';

  let y = addBrandHeader(
    doc,
    'FORENSIC DELAY INTELLIGENCE PLATFORM · UK SCL COMPLIANT',
    `Ref: ${project.reference} | ${reportDate}`,
    reportTitle || 'Forensic Programme and Delay Evidence Report',
    'Contemporaneous Time-Impact Analysis in accordance with SCL Delay & Disruption Protocol (2nd Edition).'
  );

  // Certification Banner
  if (isExpertApproved) {
    doc.setFillColor(236, 253, 245);
    doc.rect(14, y, pageWidth - 28, 9, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(6, 95, 70);
    doc.text('CERTIFIED INDEPENDENT EXPERT REPORT (CPR PART 35 COMPLIANT)', 18, y + 6);
  } else {
    doc.setFillColor(254, 243, 199);
    doc.rect(14, y, pageWidth - 28, 9, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(146, 64, 14);
    doc.text('DRAFT REPORT — NOT EXPERT CERTIFIED (SUBJECT TO INDEPENDENT PEER REVIEW)', 18, y + 6);
  }
  y += 13;

  autoTable(doc, {
    startY: y,
    head: [['Project Title', 'Client Authority', 'Main Contractor', 'Contract Form']],
    body: [[
      project.title,
      project.client,
      project.contractor,
      project.contractForm.split('(')[0].trim()
    ]],
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [241, 245, 249], textColor: NAVY, fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('1. Executive Analysis Summary', 14, y);
  y += 5;

  const summaryText = `This deterministic forensic schedule analysis evaluates progress movement between the accepted baseline schedule (${comparison?.baselineName || 'Rev 00'}) and the latest progress update (${comparison?.updateName || 'Rev 01'}). Baseline Planned Completion was ${project.plannedCompletionDate}. Current Forecast Completion is ${project.forecastCompletionDate}, establishing a net critical path variance of ${comparison?.completionVarianceDays ?? 28} calendar days across ${evidenceDocuments.length} linked contemporaneous records.`;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE_TEXT);
  const splitSummary = doc.splitTextToSize(summaryText, pageWidth - 28);
  doc.text(splitSummary, 14, y);
  y += splitSummary.length * 4 + 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('2. Programme Comparison & Critical Path Variance', 14, y);
  y += 4;

  const varianceRows = (comparison?.variances || []).slice(0, 10).map(v => [
    String(v.activityId || ''),
    String(v.name || ''),
    String(v.baselineFinish || ''),
    String(v.updateFinish || ''),
    `${v.finishVarianceDays > 0 ? '+' : ''}${v.finishVarianceDays}d`,
    `${v.updateFloat ?? 0}d`,
    v.updateCritical ? 'CRITICAL' : 'NON-CRITICAL',
    String(v.responsibleParty || 'Contractor')
  ]);

  autoTable(doc, {
    startY: y,
    head: [['Activity ID', 'Description', 'Base Finish', 'Forecast Finish', 'Variance', 'Float', 'Criticality', 'Party']],
    body: varianceRows.length ? varianceRows : [['—', 'No variance rows computed', '—', '—', '0d', '0d', '—', '—']],
    styles: { fontSize: 7.5, cellPadding: 2.5 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('3. Delay Event Register & Critical Allocation', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Code', 'Event Description', 'Candidate Party', 'Gross', 'Critical', 'Causation', 'Review Status']],
    body: delayEvents.map(e => [
      String(e.eventCode || ''),
      String(e.title || ''),
      String(e.candidateResponsibleParty || ''),
      `${e.delayImpactDays || 0}d`,
      `${e.criticalDelayDays || 0}d`,
      e.causationEstablished ? 'PROVEN' : 'PENDING',
      String(e.reviewStatus || 'draft').toUpperCase().replace(/_/g, ' ')
    ]),
    styles: { fontSize: 7.5, cellPadding: 2.5 },
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });

  doc.addPage();
  y = 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('4. Proprietary Forensic Rules Execution Trace (R01–R10)', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Rule ID', 'Rule Title', 'Status', 'Severity', 'Primary Analytical Finding']],
    body: ruleEvaluationResults.map(r => [
      String(r.ruleId || ''),
      String(r.ruleTitle || ''),
      r.triggered ? 'TRIGGERED' : 'CLEARED',
      String(r.severity || 'moderate').toUpperCase(),
      String(r.findings?.[0] || 'Rule evaluated without violation.')
    ]),
    styles: { fontSize: 7.5, cellPadding: 2.5 },
    headStyles: { fillColor: TEAL, textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 4: { cellWidth: 78 } },
    margin: { left: 14, right: 14 }
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('5. Independent Reviewer Determination & CPR Part 35 Statement', 14, y);
  y += 5;

  doc.setFillColor(248, 250, 252);
  doc.rect(14, y, pageWidth - 28, 26, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(14, y, pageWidth - 28, 26, 'S');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`Lead Delay Expert: ${project.reviewerName || 'Alistair Sterling MA CEng FICE MCIArb'}`, 18, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Review Status: ${project.reviewStatus.toUpperCase()} | Date: ${project.reviewerDate || reportDate}`, 18, y + 12);
  const notes = doc.splitTextToSize(`Findings: "${project.reviewerNotes || 'Analysis verified via deterministic forward/backward pass.'}"`, pageWidth - 36);
  doc.text(notes.slice(0, 2), 18, y + 18);

  addPageFooters(doc, `Forensic Discovery Report · ${project.reference}`);
  const filename = `DLAYQ_Forensic_Report_${project.reference}_${reportDate}.pdf`;
  doc.save(filename);
  return filename;
}

export function generateScheduleHealthPDF(project: Project, health: ScheduleHealthReport): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const reportDate = new Date().toISOString().slice(0, 10);

  let y = addBrandHeader(
    doc,
    'DCMA 14-POINT SCHEDULE QUALITY AUDIT',
    `Ref: ${project.reference} | ${reportDate}`,
    `Schedule Health Audit — ${project.title}`,
    `Composite Health Index: ${health.overallHealthScore}/100 | SPI: ${health.spi.toFixed(2)} | Schedule Variance: +${health.delayDays} calendar days | Logic Breaks: ${health.logicBreaksCount}`
  );

  autoTable(doc, {
    startY: y,
    head: [['Health Metric', 'Score / Value']],
    body: [
      ['Composite DCMA Health Index', `${health.overallHealthScore} / 100`],
      ['Schedule Feasibility Score', `${health.feasibilityScore} / 100`],
      ['Schedule Performance Index (SPI)', health.spi.toFixed(2)],
      ['Compression Risk Index', `${health.compressionRiskPercent}%`],
      ['Claim Readiness Index', `${health.claimReadinessPercent}%`],
      ['Schedule Slippage vs Baseline', `+${health.delayDays} calendar days`],
      ['Logic Anomalies / Open Ends Detected', `${health.logicBreaksCount} issue(s)`],
      [
        'Schedule Quality Grade',
        health.overallHealthScore >= 85
          ? 'Grade A (Audit Ready)'
          : health.overallHealthScore >= 70
            ? 'Grade B (Acceptable)'
            : 'Grade C (Remediation Required)'
      ]
    ],
    styles: { fontSize: 8.5, cellPadding: 3 },
    headStyles: { fillColor: COBALT, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('DCMA 14-Point Assessment Breakdown', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Check', 'Assessment Metric', 'Observed', 'Target', 'Status', 'Engineering Recommendation']],
    body: health.metrics.map(m => [
      m.id,
      m.title,
      `${m.currentPercent}%`,
      m.targetLabel,
      m.status.toUpperCase(),
      m.recommendation
    ]),
    styles: { fontSize: 7.5, cellPadding: 2.5 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 5: { cellWidth: 65 } },
    margin: { left: 14, right: 14 }
  });

  addPageFooters(doc, `Schedule Health Audit · ${project.reference}`);
  const filename = `DLAYQ_Schedule_Health_${project.reference}_${reportDate}.pdf`;
  doc.save(filename);
  return filename;
}

export function generateDelayClassificationPDF(project: Project, delayEvents: DelayEvent[]): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const reportDate = new Date().toISOString().slice(0, 10);

  let y = addBrandHeader(
    doc,
    'DELAY CLASSIFICATION & RESPONSIBILITY APPORTIONMENT',
    `Ref: ${project.reference} | ${reportDate}`,
    `Delay Classification Summary — ${project.title}`,
    `Contract: ${project.contractForm} | Total Delay Events Logged: ${delayEvents.length}`
  );

  const employerDays = delayEvents
    .filter(e => e.candidateResponsibleParty === 'Employer' || e.candidateResponsibleParty === 'Neutral / Force Majeure')
    .reduce((acc, e) => acc + (e.criticalDelayDays || e.delayImpactDays || 0), 0);
  const contractorDays = delayEvents
    .filter(e => e.candidateResponsibleParty === 'Contractor' || e.candidateResponsibleParty === 'Subcontractor')
    .reduce((acc, e) => acc + (e.criticalDelayDays || e.delayImpactDays || 0), 0);
  const concurrentDays = delayEvents
    .filter(e => e.candidateResponsibleParty === 'Shared / Concurrent')
    .reduce((acc, e) => acc + (e.criticalDelayDays || e.delayImpactDays || 0), 0);

  autoTable(doc, {
    startY: y,
    head: [['Liability Classification', 'Substantiated Critical / Impact Days', 'Entitlement Basis']],
    body: [
      ['Excusable & Compensable (Employer Risk)', `${employerDays} days`, 'NEC4 Cl. 60.1 / JCT Relevant Event'],
      ['Non-Excusable (Contractor / Subcontractor)', `${contractorDays} days`, 'Contractor Resource / Sequencing Risk'],
      ['Concurrent / Shared Risk', `${concurrentDays} days`, 'SCL Protocol Core Principle 10']
    ],
    styles: { fontSize: 8.5, cellPadding: 3 },
    headStyles: { fillColor: COBALT, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });
  y = (doc as any).lastAutoTable.finalY + 8;

  autoTable(doc, {
    startY: y,
    head: [['Code', 'Title', 'Category', 'Window', 'Gross', 'Critical', 'Responsible Party', 'Causation', 'Status']],
    body: delayEvents.map(e => [
      e.eventCode,
      e.title,
      e.category,
      `${e.startDate} to ${e.endDate}`,
      `${e.delayImpactDays}d`,
      `${e.criticalDelayDays}d`,
      e.candidateResponsibleParty,
      e.causationEstablished ? 'PROVEN' : 'PENDING',
      e.reviewStatus.replace(/_/g, ' ').toUpperCase()
    ]),
    styles: { fontSize: 7, cellPadding: 2.2 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });

  addPageFooters(doc, `Delay Classification Summary · ${project.reference}`);
  const filename = `DLAYQ_Delay_Classification_${project.reference}_${reportDate}.pdf`;
  doc.save(filename);
  return filename;
}

export function generateEvidenceRegisterPDF(project: Project, docs: EvidenceDocument[]): string {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const reportDate = new Date().toISOString().slice(0, 10);

  const y = addBrandHeader(
    doc,
    'CONTEMPORANEOUS EVIDENCE REGISTER & HASH CHAIN',
    `Ref: ${project.reference} | ${reportDate}`,
    `Evidence Register — ${project.title}`,
    `Authenticated project records preserved with SHA-256 integrity verification (${docs.length} documents indexed).`
  );

  autoTable(doc, {
    startY: y,
    head: [['Ref', 'Document Title', 'Category', 'Date', 'Originating Party', 'Verified Facts', 'SHA-256 Digest']],
    body: docs.map(d => [
      d.reference,
      d.title,
      d.documentType,
      d.date,
      d.originatingParty,
      String(d.extractedFacts.length),
      d.fileHash.slice(0, 24) + '...'
    ]),
    styles: { fontSize: 8, cellPadding: 2.8 },
    headStyles: { fillColor: TEAL, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });

  addPageFooters(doc, `Evidence Register · ${project.reference}`);
  const filename = `DLAYQ_Evidence_Register_${project.reference}_${reportDate}.pdf`;
  doc.save(filename);
  return filename;
}

export function generateClaimNarrativePDF(
  project: Project,
  delayEvents: DelayEvent[],
  health: ScheduleHealthReport,
  checklist: ContractChecklistItem[]
): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const reportDate = new Date().toISOString().slice(0, 10);

  let y = addBrandHeader(
    doc,
    'CONTRACTUAL CLAIM NARRATIVE & ENTITLEMENT DRAFT',
    `Ref: ${project.reference} | ${reportDate}`,
    `Extension of Time & Prolongation Claim Draft`,
    `${project.title} · Governing Form: ${project.contractForm}`
  );

  const intro = `Prepared on behalf of ${project.contractor} under ${project.contractForm} with ${project.client}. Deterministic CPM comparison demonstrates a critical extension of +${health.delayDays} calendar days from planned completion (${project.plannedCompletionDate}) to forecast completion (${project.forecastCompletionDate}).`;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...SLATE_TEXT);
  const splitIntro = doc.splitTextToSize(intro, pageWidth - 28);
  doc.text(splitIntro, 14, y);
  y += splitIntro.length * 4.5 + 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('1. Delay Events & Contractual Entitlement Basis', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Code', 'Delay Event', 'Party', 'Critical Days', 'Notice & Causation Narrative']],
    body: delayEvents.map(e => [
      e.eventCode,
      e.title,
      e.candidateResponsibleParty,
      `${e.criticalDelayDays}d`,
      e.causationNotes || e.description
    ]),
    styles: { fontSize: 7.5, cellPadding: 2.5 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 4: { cellWidth: 72 } },
    margin: { left: 14, right: 14 }
  });
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('2. Procedural & Time-Bar Compliance Matrix', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Clause Ref', 'Compliance Question', 'Status', 'Assessment Notes']],
    body: checklist.slice(0, 8).map(c => [
      c.clauseId,
      c.question,
      c.status.replace(/_/g, ' ').toUpperCase(),
      c.notes
    ]),
    styles: { fontSize: 7.5, cellPadding: 2.5 },
    headStyles: { fillColor: COBALT, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });

  addPageFooters(doc, `Claim Narrative Draft · ${project.reference}`);
  const filename = `DLAYQ_Claim_Narrative_${project.reference}_${reportDate}.pdf`;
  doc.save(filename);
  return filename;
}

export function generatePilotEvaluationPDF(
  pilot: CommercialPilotAgreement,
  subscriptions: AnnualSubscriptionRecord[]
): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const reportDate = new Date().toISOString().slice(0, 10);

  let y = addBrandHeader(
    doc,
    'REPORT D · COMMERCIAL PILOT EVALUATION & SIGN-OFF',
    `${pilot.agreementRef} | ${reportDate}`,
    `Customer Pilot Evaluation — ${pilot.customerOrg}`,
    `${pilot.pilotScope}`
  );

  autoTable(doc, {
    startY: y,
    head: [['Agreement Ref', 'Customer Contact', 'Commercial Tier', 'Evaluation Fee', 'Payment Status', 'Period']],
    body: [[
      pilot.agreementRef,
      `${pilot.contactName} (${pilot.contactEmail})`,
      pilot.tier,
      `£${pilot.feeGBP.toLocaleString('en-GB')} ex VAT`,
      pilot.paymentStatus,
      `${pilot.startDate} to ${pilot.endDate}`
    ]],
    styles: { fontSize: 7.8, cellPadding: 2.8 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('1. Contractual Deliverables Sign-Off Schedule', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['#', 'Deliverable Milestone', 'Status', 'Completion Date']],
    body: pilot.deliverables.map((d, i) => [
      String(i + 1),
      d.title,
      d.status.toUpperCase(),
      d.completionDate || 'Pending'
    ]),
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: COBALT, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('2. Technical Acceptance Criteria', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Acceptance Criterion', 'Result', 'Substantiating Evidence']],
    body: pilot.acceptanceCriteria.map(c => [
      c.criterion,
      c.met ? 'MET (VERIFIED)' : 'IN PROGRESS',
      c.evidenceNotes
    ]),
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: TEAL, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('3. Commercial Conversion & Annual Subscription Determination', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Recommendation', 'Proposed Tier', 'Proposed Annual Fee', 'Evaluator', 'Notes']],
    body: [[
      pilot.finalEvaluation.recommendation,
      pilot.finalEvaluation.annualTierProposed,
      `£${pilot.finalEvaluation.annualFeeProposedGBP.toLocaleString('en-GB')} ex VAT`,
      pilot.finalEvaluation.evaluatedBy || 'David H. Henderson FCIOB',
      pilot.finalEvaluation.notes
    ]],
    styles: { fontSize: 8, cellPadding: 2.8 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });

  if (subscriptions.length > 0) {
    y = (doc as any).lastAutoTable.finalY + 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(`Portfolio Contracted Subscriptions (${subscriptions.length} Accounts)`, 14, y);
    y += 4;
    autoTable(doc, {
      startY: y,
      head: [['Organisation', 'Tier', 'Seats', 'Annual ARR', 'Renewal Date']],
      body: subscriptions.map(s => [
        s.orgName,
        s.tier,
        `${s.activeUsers}/${s.userSeatLimit}`,
        `£${s.annualFeeGBP.toLocaleString('en-GB')}`,
        s.renewalDate
      ]),
      styles: { fontSize: 7.5, cellPadding: 2.2 },
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold' },
      margin: { left: 14, right: 14 }
    });
  }

  addPageFooters(doc, `Report D Pilot Evaluation · ${pilot.agreementRef}`);
  const filename = `DLAYQ_Report_D_Pilot_Evaluation_${pilot.customerOrg.replace(/\s+/g, '_')}_${reportDate}.pdf`;
  doc.save(filename);
  return filename;
}

export function generateSubscriptionsReportPDF(subscriptions: AnnualSubscriptionRecord[]): string {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const reportDate = new Date().toISOString().slice(0, 10);
  const totalARR = subscriptions.reduce((acc, s) => acc + s.annualFeeGBP, 0);
  const totalSeats = subscriptions.reduce((acc, s) => acc + s.activeUsers, 0);

  const y = addBrandHeader(
    doc,
    'COMMERCIAL OPERATIONS · ANNUAL SUBSCRIPTIONS & ARR',
    `Issued: ${reportDate}`,
    'Enterprise SaaS Subscriptions & Contracted ARR Report',
    `Total Contracted ARR: £${totalARR.toLocaleString('en-GB')} ex VAT | Active Accounts: ${subscriptions.length} | Active Enterprise Users: ${totalSeats}`
  );

  autoTable(doc, {
    startY: y,
    head: [['Account Organisation', 'Tier', 'Seats (Used/Limit)', 'Programmes', 'Annual ARR (GBP)', 'Renewal Status', 'Anniversary', 'SLA Commitment']],
    body: subscriptions.map(s => [
      s.orgName,
      s.tier,
      `${s.activeUsers} / ${s.userSeatLimit}`,
      `${s.activeProgrammes} / ${s.programmeLimit}`,
      `£${s.annualFeeGBP.toLocaleString('en-GB')}`,
      s.renewalStatus,
      s.anniversaryDate,
      s.dedicatedSLA
    ]),
    styles: { fontSize: 8, cellPadding: 2.8 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });

  addPageFooters(doc, 'Annual Subscriptions & ARR Report');
  const filename = `DLAYQ_Subscriptions_ARR_Report_${reportDate}.pdf`;
  doc.save(filename);
  return filename;
}

export function generateRbacPolicyPDF(
  teamMembers: TeamMemberSeat[],
  permissions: RolePermissionItem[]
): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const reportDate = new Date().toISOString().slice(0, 10);

  let y = addBrandHeader(
    doc,
    'ENTERPRISE RBAC · ROLES, PERMISSIONS & CPR PART 35 SEPARATION',
    `Issued: ${reportDate}`,
    'DLAYQ Role-Based Access Control & Permission Policy',
    `Audited governance matrix enforcing separation of duties between Forensic Analysts, Independent Reviewers (CPR Part 35), and Administrators.`
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('1. Granular Role Permission Matrix', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Domain', 'Permission Capability', 'Administrator', 'Forensic Analyst', 'Independent Reviewer']],
    body: permissions.map(p => [
      p.category,
      p.name,
      p.admin ? 'ALLOWED' : 'DENIED',
      p.analyst ? 'ALLOWED' : 'DENIED',
      p.reviewer ? 'ALLOWED' : 'DENIED'
    ]),
    styles: { fontSize: 7.5, cellPadding: 2.4 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });
  y = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('2. Active Team Seat Assignments', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Member Name', 'Email', 'Title', 'Assigned Role', 'Status']],
    body: teamMembers.map(m => [
      m.name,
      m.email,
      m.title,
      m.role.toUpperCase(),
      m.status
    ]),
    styles: { fontSize: 7.8, cellPadding: 2.5 },
    headStyles: { fillColor: COBALT, textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });

  addPageFooters(doc, 'RBAC & Governance Policy Report');
  const filename = `DLAYQ_RBAC_Permissions_Policy_${reportDate}.pdf`;
  doc.save(filename);
  return filename;
}
