// DLAYQ — Deterministic Forensic Rules Evaluation Engine
// Evaluates R01 through R10 against programme comparisons, delay events, and evidence.

import {
  ForensicRuleDefinition,
  RuleEvaluationResult,
  ProgrammeComparisonResult,
  DelayEvent,
  EvidenceDocument,
  ContractFormType
} from '../types';
import { INITIAL_FORENSIC_RULES } from '../rules/ruleDefinitions';
import { diffCalendarDays } from './cpm';

export interface RuleEvaluationContext {
  comparison?: ProgrammeComparisonResult;
  delayEvents: DelayEvent[];
  evidenceDocuments: EvidenceDocument[];
  contractForm?: ContractFormType;
  rules?: ForensicRuleDefinition[];
}

export function evaluateAllRules(context: RuleEvaluationContext): RuleEvaluationResult[] {
  const rules = context.rules || INITIAL_FORENSIC_RULES;
  const results: RuleEvaluationResult[] = [];

  for (const rule of rules) {
    const res = evaluateRule(rule, context);
    results.push(res);
  }

  return results;
}

export function evaluateRule(
  rule: ForensicRuleDefinition,
  context: RuleEvaluationContext
): RuleEvaluationResult {
  const now = new Date().toISOString();
  const ruleId = rule.id;
  const ruleVersion = rule.version;
  const ruleTitle = rule.title;
  const severity = rule.severity;

  const comp = context.comparison;
  const events = context.delayEvents || [];
  const docs = context.evidenceDocuments || [];
  const contract = context.contractForm || 'NEC4 ECC Option A (Priced Contract with Activity Schedule)';

  switch (ruleId) {
    case 'R01': {
      // R01: Programme Version Change Detection
      if (!comp) {
        return {
          ruleId,
          ruleVersion,
          ruleTitle,
          triggered: false,
          severity,
          findings: ['No comparative programme pair available for R01 version evaluation.'],
          recommendedAction: 'Select both baseline and updated programme versions to evaluate variances.',
          affectedActivityIds: [],
          evaluatedAt: now,
          evidenceCompletenessScore: 0
        };
      }

      const materiallyChanged = comp.variances.filter(
        v => v.finishVarianceDays !== 0 || v.durationVarianceDays !== 0 || v.predecessorsChanged
      );

      const triggered = materiallyChanged.length > 0;
      const findings = triggered
        ? [
            `Identified ${materiallyChanged.length} materially altered activities between '${comp.baselineName}' and '${comp.updateName}'.`,
            `Added: ${comp.addedCount} | Deleted: ${comp.deletedCount} | Modified: ${comp.modifiedCount}.`,
            materiallyChanged.slice(0, 3).map(v => `${v.activityId} (${v.name}): finish delta ${v.finishVarianceDays > 0 ? '+' : ''}${v.finishVarianceDays}d, duration delta ${v.durationVarianceDays > 0 ? '+' : ''}${v.durationVarianceDays}d.`).join('; ')
          ]
        : ['No material changes detected between programme revisions. Activity parameters match baseline.'];

      return {
        ruleId,
        ruleVersion,
        ruleTitle,
        triggered,
        severity,
        findings,
        recommendedAction: triggered ? 'Isolate driving path variances and verify whether scope changes occurred.' : 'No action required.',
        affectedActivityIds: materiallyChanged.map(v => v.activityId),
        evaluatedAt: now,
        evidenceCompletenessScore: 90
      };
    }

    case 'R02': {
      // R02: Forecast Completion Movement
      if (!comp) {
        return {
          ruleId,
          ruleVersion,
          ruleTitle,
          triggered: false,
          severity,
          findings: ['No comparative programme pair provided.'],
          recommendedAction: 'Import updated programme to measure completion date movement.',
          affectedActivityIds: [],
          evaluatedAt: now,
          evidenceCompletenessScore: 0
        };
      }

      const varianceDays = comp.completionVarianceDays;
      const triggered = varianceDays > 0;
      const delayedCritActivities = comp.variances.filter(v => v.updateCritical && v.finishVarianceDays > 0);

      const findings = triggered
        ? [
            `Net forecast project completion slipped by ${varianceDays} calendar days (Baseline: ${comp.baselineCompletionDate} -> Update: ${comp.updateCompletionDate}).`,
            `Identified ${delayedCritActivities.length} critical path activities contributing directly to terminal date movement.`,
            `Primary driving activities: ${delayedCritActivities.slice(0, 3).map(a => `${a.activityId} (+${a.finishVarianceDays}d)`).join(', ') || 'None identified'}.`
          ]
        : varianceDays < 0
        ? [`Forecast completion improved by ${Math.abs(varianceDays)} days (Acceleration observed).`]
        : ['Forecast completion date is unchanged relative to baseline.'];

      return {
        ruleId,
        ruleVersion,
        ruleTitle,
        triggered,
        severity,
        findings,
        recommendedAction: triggered
          ? 'Conduct window analysis or time-impact analysis on primary driving critical path activities.'
          : 'Monitor critical float thresholds.',
        affectedActivityIds: delayedCritActivities.map(a => a.activityId),
        evaluatedAt: now,
        evidenceCompletenessScore: 85
      };
    }

    case 'R03': {
      // R03: Critical Path Sensitivity & Float Depletion
      if (!comp) {
        return {
          ruleId,
          ruleVersion,
          ruleTitle,
          triggered: false,
          severity,
          findings: ['Comparative programme data required.'],
          recommendedAction: 'Run CPM analysis to determine total float movement.',
          affectedActivityIds: [],
          evaluatedAt: now,
          evidenceCompletenessScore: 0
        };
      }

      const criticalActs = comp.variances.filter(v => v.updateCritical);
      const newlyCritical = comp.variances.filter(v => v.criticalPathChange === 'became_critical');
      const floatDepleted = comp.variances.filter(
        v => !v.updateCritical && (v.baselineFloat || 0) > 5 && (v.updateFloat || 0) <= 2
      );

      const triggered = criticalActs.length > 0 || newlyCritical.length > 0 || floatDepleted.length > 0;
      const findings = [
        `Active critical path comprises ${criticalActs.length} activities (Total Float <= 0d).`,
        `Newly critical activities: ${newlyCritical.length} (${newlyCritical.map(a => a.activityId).join(', ') || 'None'}).`,
        `Near-critical activities with severe float depletion: ${floatDepleted.length} (${floatDepleted.map(a => a.activityId).join(', ') || 'None'}).`
      ];

      return {
        ruleId,
        ruleVersion,
        ruleTitle,
        triggered,
        severity,
        findings,
        recommendedAction: newlyCritical.length > 0
          ? 'Investigate why secondary paths consumed available float and became critical.'
          : 'Preserve critical path activity records.',
        affectedActivityIds: [...newlyCritical.map(a => a.activityId), ...floatDepleted.map(a => a.activityId)],
        evaluatedAt: now,
        evidenceCompletenessScore: 90
      };
    }

    case 'R04': {
      // R04: Progress Discrepancy & Record Inconsistency
      const discrepancyEvents = events.filter(e => {
        const hasContradictory = e.contradictoryEvidenceIds && e.contradictoryEvidenceIds.length > 0;
        const missingNotes = e.missingEvidenceNotes && e.missingEvidenceNotes.length > 0;
        return hasContradictory || missingNotes;
      });

      const triggered = discrepancyEvents.length > 0;
      const findings = triggered
        ? [
            `Identified ${discrepancyEvents.length} delay events with documented factual contradictions or missing contemporary records.`,
            ...discrepancyEvents.map(e => `Event ${e.eventCode} (${e.title}): ${e.missingEvidenceNotes.join('; ') || 'Contradictory evidence on file'}.`)
          ]
        : ['Reported progress records align with contemporary progress documentation on file.'];

      return {
        ruleId,
        ruleVersion,
        ruleTitle,
        triggered,
        severity,
        findings,
        recommendedAction: triggered
          ? 'Reconcile site inspection diaries with claimed physical progress percentages before formal submission.'
          : 'Contemporaneous records verified.',
        affectedActivityIds: discrepancyEvents.flatMap(e => e.affectedActivityIds),
        evaluatedAt: now,
        evidenceCompletenessScore: triggered ? 45 : 95
      };
    }

    case 'R05': {
      // R05: Potential Employer-Risk Event Classification
      const employerEvents = events.filter(
        e =>
          e.candidateResponsibleParty === 'Employer' ||
          e.category === 'Late Design Information' ||
          e.category === 'Restricted Site Access' ||
          e.category === 'Employer Variation / Instruction'
      );

      const triggered = employerEvents.length > 0;
      const findings = triggered
        ? [
            `Classified ${employerEvents.length} candidate Employer-Risk delay events for expert contractual evaluation.`,
            ...employerEvents.map(
              e => `Event ${e.eventCode} ('${e.title}'): Impact ${e.delayImpactDays}d (Critical: ${e.criticalDelayDays}d) — Category: ${e.category}.`
            )
          ]
        : ['No delay events currently categorized under Employer Risk.'];

      return {
        ruleId,
        ruleVersion,
        ruleTitle,
        triggered,
        severity,
        findings,
        recommendedAction: triggered
          ? 'Review formal Project Manager Instructions (PMIs) and confirm notification compliance under contract.'
          : 'No action required.',
        affectedActivityIds: employerEvents.flatMap(e => e.affectedActivityIds),
        evaluatedAt: now,
        evidenceCompletenessScore: 80
      };
    }

    case 'R06': {
      // R06: Potential Contractor-Risk Event Classification
      const contractorEvents = events.filter(
        e =>
          e.candidateResponsibleParty === 'Contractor' ||
          e.candidateResponsibleParty === 'Subcontractor' ||
          e.category === 'Contractor Resource Deficiency' ||
          e.category === 'Contractor Sequencing Re-alignment'
      );

      const triggered = contractorEvents.length > 0;
      const findings = triggered
        ? [
            `Classified ${contractorEvents.length} candidate Contractor/Subcontractor-Risk delay events.`,
            ...contractorEvents.map(
              e => `Event ${e.eventCode} ('${e.title}'): Impact ${e.delayImpactDays}d (Critical: ${e.criticalDelayDays}d) — Category: ${e.category}.`
            )
          ]
        : ['No delays currently classified under internal contractor risk.'];

      return {
        ruleId,
        ruleVersion,
        ruleTitle,
        triggered,
        severity,
        findings,
        recommendedAction: triggered
          ? 'Assess mitigation measures, resource redeployment, and non-compensable delay duration.'
          : 'No action required.',
        affectedActivityIds: contractorEvents.flatMap(e => e.affectedActivityIds),
        evaluatedAt: now,
        evidenceCompletenessScore: 80
      };
    }

    case 'R07': {
      // R07: Concurrent Delay Scrutiny Gate
      // Detect overlapping windows between Employer and Contractor events
      const employerEvents = events.filter(
        e => e.candidateResponsibleParty === 'Employer' || e.category === 'Late Design Information' || e.category === 'Restricted Site Access'
      );
      const contractorEvents = events.filter(
        e => e.candidateResponsibleParty === 'Contractor' || e.category === 'Contractor Resource Deficiency'
      );

      const concurrentPairs: string[] = [];
      const affectedActs: string[] = [];

      for (const emp of employerEvents) {
        for (const con of contractorEvents) {
          // Check date overlap: startA <= endB AND startB <= endA
          if (emp.startDate <= con.endDate && con.startDate <= emp.endDate) {
            concurrentPairs.push(
              `Overlap detected between Employer Event ${emp.eventCode} (${emp.startDate} to ${emp.endDate}) and Contractor Event ${con.eventCode} (${con.startDate} to ${con.endDate}).`
            );
            affectedActs.push(...emp.affectedActivityIds, ...con.affectedActivityIds);
          }
        }
      }

      const triggered = concurrentPairs.length > 0;
      const findings = triggered
        ? [
            `CRITICAL FORENSIC GATE: Potential concurrent delay identified across ${concurrentPairs.length} overlapping event pair(s).`,
            ...concurrentPairs,
            'LEGAL CAVEAT (SCL Delay and Disruption Protocol Core Principle 10): True legal concurrency requires that two or more effective delay causes arise at the same time and both independently cause delay to the completion date on separate critical paths. Do NOT automatically conclude legal concurrency without day-by-day CPM time-impact analysis.'
          ]
        : ['No overlapping Employer and Contractor delay windows detected in current event register.'];

      return {
        ruleId,
        ruleVersion,
        ruleTitle,
        triggered,
        severity,
        findings,
        recommendedAction: triggered
          ? 'MANDATORY: Submit for Independent Reviewer forensic determination. Mark status as "Further Analysis Required" until critical path dominance is substantiated.'
          : 'No concurrency observed.',
        affectedActivityIds: Array.from(new Set(affectedActs)),
        evaluatedAt: now,
        evidenceCompletenessScore: triggered ? 60 : 100
      };
    }

    case 'R08': {
      // R08: Evidence Sufficiency & Corroboration Review
      const deficientEvents = events.filter(e => !e.supportingEvidenceIds || e.supportingEvidenceIds.length === 0);
      const triggered = deficientEvents.length > 0;

      const findings = triggered
        ? [
            `Identified ${deficientEvents.length} delay event(s) lacking any primary supporting contemporary documents: ${deficientEvents.map(e => e.eventCode).join(', ')}.`,
            'Under UK law and standard CPR Part 35 disclosure, unsupported factual assertions fail evidential weight.'
          ]
        : [
            `All ${events.length} delay events in the register possess at least one linked contemporaneous evidence record.`
          ];

      return {
        ruleId,
        ruleVersion,
        ruleTitle,
        triggered,
        severity,
        findings,
        recommendedAction: triggered
          ? 'Upload contemporaneous records (Site Diary, RFI log, Minutes) and link them to affected delay events before closing.'
          : 'Evidential sufficiency threshold satisfied.',
        affectedActivityIds: deficientEvents.flatMap(e => e.affectedActivityIds),
        evaluatedAt: now,
        evidenceCompletenessScore: triggered ? 40 : 95
      };
    }

    case 'R09': {
      // R09: Contractual Notice Timing & Time-Bar Analysis
      const isNEC = contract.includes('NEC');
      const timeBarIssues: string[] = [];
      const affectedActs: string[] = [];

      for (const ev of events) {
        if (ev.candidateResponsibleParty === 'Employer' || ev.category.includes('Design') || ev.category.includes('Access')) {
          if (ev.contractNoticeCompliance) {
            if (!ev.contractNoticeCompliance.isCompliant) {
              timeBarIssues.push(
                `Event ${ev.eventCode}: Notice issued beyond contractual window (${ev.contractNoticeCompliance.caveat}).`
              );
              affectedActs.push(...ev.affectedActivityIds);
            }
          } else if (isNEC && ev.startDate) {
            // Check dummy 8-week (56 calendar days) benchmark from event start to today or end
            const daysElapsed = diffCalendarDays(ev.startDate, ev.endDate || new Date().toISOString().slice(0, 10));
            if (daysElapsed > 56) {
              timeBarIssues.push(
                `Event ${ev.eventCode} ('${ev.title}'): Event window spans ${daysElapsed} days (> 56 days / 8 weeks). Verify formal NEC4 Clause 61.3 notice was served within 8 weeks of Contractor becoming aware.`
              );
              affectedActs.push(...ev.affectedActivityIds);
            }
          }
        }
      }

      const triggered = timeBarIssues.length > 0;
      const findings = triggered
        ? [
            `Identified ${timeBarIssues.length} event(s) with potential contractual notice timing or time-bar risks:`,
            ...timeBarIssues,
            'CONTRACTUAL CAVEAT: Under NEC4 Clause 61.3, failure to notify within 8 weeks may extinguish entitlement unless the Project Manager was obligated to notify or contract amendments apply.'
          ]
        : [
            'All evaluated Employer-risk events show timely notice or are within the 8-week notification envelope.'
          ];

      return {
        ruleId,
        ruleVersion,
        ruleTitle,
        triggered,
        severity,
        findings,
        recommendedAction: triggered
          ? 'Obtain legal/contract review regarding Clause 61.3 compliance and Project Manager instruction dates.'
          : 'Notice records compliant.',
        affectedActivityIds: Array.from(new Set(affectedActs)),
        evaluatedAt: now,
        evidenceCompletenessScore: triggered ? 50 : 90
      };
    }

    case 'R10': {
      // R10: Expert Review Gatekeeper
      const unapprovedEvents = events.filter(e => e.reviewStatus !== 'expert_approved');
      const establishedWithoutApproval = events.filter(
        e => e.causationEstablished && e.reviewStatus !== 'expert_approved'
      );

      const triggered = establishedWithoutApproval.length > 0 || unapprovedEvents.length > 0;
      const findings = establishedWithoutApproval.length > 0
        ? [
            `CRITICAL FORENSIC COMPLIANCE VIOLATION: ${establishedWithoutApproval.length} event(s) assert "Causation Established" but lack formal sign-off from an Independent Reviewer (${establishedWithoutApproval.map(e => e.eventCode).join(', ')}).`,
            'Under CPR Part 35 and forensic delay practice, no hypothesis may be published as a definitive conclusion without independent peer review.'
          ]
        : unapprovedEvents.length > 0
        ? [
            `Gatekeeper Active: ${unapprovedEvents.length} of ${events.length} delay events remain under provisional review. Formal exports will carry "DRAFT / UNVERIFIED" watermark.`
          ]
        : [
            'All delay events have undergone independent peer review and received expert sign-off.'
          ];

      return {
        ruleId,
        ruleVersion,
        ruleTitle,
        triggered,
        severity,
        findings,
        recommendedAction: establishedWithoutApproval.length > 0
          ? 'Revoke unverified causation assertions or prompt Independent Reviewer to conduct formal review.'
          : unapprovedEvents.length > 0
          ? 'Request Independent Reviewer sign-off prior to issuing final external report.'
          : 'Gatekeeper cleared for formal expert issue.',
        affectedActivityIds: establishedWithoutApproval.flatMap(e => e.affectedActivityIds),
        evaluatedAt: now,
        evidenceCompletenessScore: unapprovedEvents.length === 0 ? 100 : 75
      };
    }

    default:
      return {
        ruleId,
        ruleVersion,
        ruleTitle,
        triggered: false,
        severity,
        findings: [`Rule ${ruleId} has no custom evaluation handler.`],
        recommendedAction: 'Verify rule logic definition.',
        affectedActivityIds: [],
        evaluatedAt: now,
        evidenceCompletenessScore: 0
      };
  }
}

/**
 * Standalone Rule Test Runner
 * Evaluates a single rule with simulated input and checks against expectations.
 */
export function runSingleRuleTest(
  ruleId: string,
  simulatedContext: RuleEvaluationContext,
  expectedTriggered: boolean
): { passed: boolean; actualResult: RuleEvaluationResult; message: string } {
  const rule = (simulatedContext.rules || INITIAL_FORENSIC_RULES).find(r => r.id === ruleId) || INITIAL_FORENSIC_RULES[0];
  const actualResult = evaluateRule(rule, simulatedContext);
  const passed = actualResult.triggered === expectedTriggered;

  return {
    passed,
    actualResult,
    message: passed
      ? `Assertion PASSED: Rule ${ruleId} triggered state (${actualResult.triggered}) matched expected (${expectedTriggered}).`
      : `Assertion FAILED: Rule ${ruleId} returned triggered=${actualResult.triggered}, expected=${expectedTriggered}.`
  };
}
