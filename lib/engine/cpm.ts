// DLAYQ — Deterministic CPM Precedence Network Calculation Engine
// Compliant with UK Forensic Schedule Analysis Standards (SCL Delay and Disruption Protocol)

import { ProgrammeActivity, PredecessorLink } from '../types';

export interface ScheduleValidationError {
  code: 'DUPLICATE_ID' | 'MISSING_PREDECESSOR' | 'CIRCULAR_LOGIC' | 'INVALID_DURATION' | 'INCONSISTENT_DATES' | 'INVALID_PROGRESS' | 'UNSUPPORTED_RELATIONSHIP';
  severity: 'error' | 'warning';
  activityId?: string;
  message: string;
  suggestedAction: string;
}

export interface ScheduleValidationReport {
  isValid: boolean;
  errors: ScheduleValidationError[];
  warnings: ScheduleValidationError[];
  circularPath?: string[];
  totalActivities: number;
  openEndsCount: number;
  unlinkedCount: number;
}

export interface CPMCalculationResult {
  activities: ProgrammeActivity[];
  projectEarlyFinish: string;
  projectLateFinish: string;
  criticalPathActivityIds: string[];
  cycleDetected: boolean;
  cycleChain?: string[];
  limitations: string[];
  assumptions: string[];
}

/**
 * Calendar utility: 5-day standard UK working week (Monday - Friday).
 * Preserves deterministic working day additions/subtractions.
 */
export function isWorkingDay(date: Date): boolean {
  const day = date.getUTCDay();
  return day !== 0 && day !== 6; // Sunday = 0, Saturday = 6
}

export function parseDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function formatDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addWorkingDays(startDateStr: string, workingDays: number): string {
  if (workingDays <= 0) return startDateStr;
  let current = parseDate(startDateStr);
  let daysAdded = 0;

  // If start day is weekend, advance to next Monday
  while (!isWorkingDay(current)) {
    current.setUTCDate(current.getUTCDate() + 1);
  }

  // Activity of duration 1 finishes on same working day: duration = finish - start + 1
  let daysRemaining = workingDays - 1;
  while (daysRemaining > 0) {
    current.setUTCDate(current.getUTCDate() + 1);
    if (isWorkingDay(current)) {
      daysRemaining--;
    }
  }

  return formatDate(current);
}

export function subtractWorkingDays(startDateStr: string, workingDays: number): string {
  if (workingDays <= 0) return startDateStr;
  let current = parseDate(startDateStr);
  let daysSubtracted = 0;

  while (!isWorkingDay(current)) {
    current.setUTCDate(current.getUTCDate() - 1);
  }

  let daysRemaining = workingDays;
  while (daysRemaining > 0) {
    current.setUTCDate(current.getUTCDate() - 1);
    if (isWorkingDay(current)) {
      daysRemaining--;
    }
  }

  return formatDate(current);
}

export function advanceWorkingDaysInclusive(startDateStr: string, workingDays: number): string {
  if (workingDays <= 1) {
    let cur = parseDate(startDateStr);
    while (!isWorkingDay(cur)) {
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return formatDate(cur);
  }
  return addWorkingDays(startDateStr, workingDays);
}

export function diffWorkingDays(startDateStr: string, endDateStr: string): number {
  const start = parseDate(startDateStr);
  const end = parseDate(endDateStr);

  if (start > end) {
    return -diffWorkingDays(endDateStr, startDateStr);
  }

  let count = 0;
  const cur = new Date(start.getTime());
  while (cur <= end) {
    if (isWorkingDay(cur)) {
      count++;
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return count;
}

export function diffCalendarDays(startDateStr: string, endDateStr: string): number {
  const start = parseDate(startDateStr);
  const end = parseDate(endDateStr);
  const diffTime = end.getTime() - start.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Validates programme activities for forensic integrity.
 */
export function validateProgramme(activities: ProgrammeActivity[]): ScheduleValidationReport {
  const errors: ScheduleValidationError[] = [];
  const warnings: ScheduleValidationError[] = [];
  const idMap = new Map<string, ProgrammeActivity>();
  const duplicateIds = new Set<string>();

  // 1. Check Duplicates & basic validity
  for (const act of activities) {
    if (!act.activityId || act.activityId.trim() === '') {
      errors.push({
        code: 'DUPLICATE_ID',
        severity: 'error',
        message: `Activity found with empty or missing Activity ID (${act.name || 'Unnamed'}).`,
        suggestedAction: 'Ensure every activity possesses a unique alphanumeric Activity ID.'
      });
      continue;
    }

    if (idMap.has(act.activityId)) {
      duplicateIds.add(act.activityId);
      errors.push({
        code: 'DUPLICATE_ID',
        severity: 'error',
        activityId: act.activityId,
        message: `Duplicate Activity ID '${act.activityId}' identified in schedule.`,
        suggestedAction: 'Renumber duplicate activity references prior to network calculation.'
      });
    } else {
      idMap.set(act.activityId, act);
    }

    // Durations
    if (act.originalDuration < 0 || act.remainingDuration < 0) {
      errors.push({
        code: 'INVALID_DURATION',
        severity: 'error',
        activityId: act.activityId,
        message: `Activity '${act.activityId}' has negative duration (OD: ${act.originalDuration}, RD: ${act.remainingDuration}).`,
        suggestedAction: 'Durations must be positive integer working days or zero for milestones.'
      });
    }

    // Date sanity
    if (act.plannedStart && act.plannedFinish) {
      if (act.plannedFinish < act.plannedStart) {
        errors.push({
          code: 'INCONSISTENT_DATES',
          severity: 'error',
          activityId: act.activityId,
          message: `Planned finish (${act.plannedFinish}) precedes planned start (${act.plannedStart}).`,
          suggestedAction: 'Re-align planned start and completion dates.'
        });
      }
    }

    // Progress consistency
    if (act.completionPercentage < 0 || act.completionPercentage > 100) {
      errors.push({
        code: 'INVALID_PROGRESS',
        severity: 'error',
        activityId: act.activityId,
        message: `Completion percentage ${act.completionPercentage}% is outside valid 0-100 range.`,
        suggestedAction: 'Normalise progress between 0% and 100%.'
      });
    }

    if (act.completionPercentage === 100 && !act.actualFinish) {
      warnings.push({
        code: 'INVALID_PROGRESS',
        severity: 'warning',
        activityId: act.activityId,
        message: `Activity marked 100% complete but missing Actual Finish date.`,
        suggestedAction: 'Record contemporaneous Actual Finish date for complete activity.'
      });
    }
  }

  // 2. Validate Predecessor links and open ends
  let openEndsCount = 0;
  let unlinkedCount = 0;

  for (const act of activities) {
    if (!act.predecessors || act.predecessors.length === 0) {
      openEndsCount++;
    }

    for (const pred of act.predecessors || []) {
      if (!idMap.has(pred.predecessorId)) {
        errors.push({
          code: 'MISSING_PREDECESSOR',
          severity: 'error',
          activityId: act.activityId,
          message: `Activity references non-existent predecessor ID '${pred.predecessorId}'.`,
          suggestedAction: 'Verify predecessor activity exists or remove broken dependency link.'
        });
      }

      if (pred.relationship !== 'FS') {
        warnings.push({
          code: 'UNSUPPORTED_RELATIONSHIP',
          severity: 'warning',
          activityId: act.activityId,
          message: `Relationship type '${pred.relationship}' between '${pred.predecessorId}' and '${act.activityId}'. Only 'FS' (Finish-to-Start) is calculated in deterministic CPM core; others preserve source values.`,
          suggestedAction: 'FS relationships are primary for forensic SCL delay verification.'
        });
      }
    }
  }

  // 3. Cycle Detection (Circular Logic) using Depth-First Search
  const visited = new Map<string, number>(); // 0: unvisited, 1: visiting, 2: visited
  let circularPath: string[] | undefined;

  function dfs(currId: string, path: string[]): boolean {
    visited.set(currId, 1);
    path.push(currId);

    const act = idMap.get(currId);
    if (act && act.predecessors) {
      for (const pred of act.predecessors) {
        if (!idMap.has(pred.predecessorId)) continue;
        const state = visited.get(pred.predecessorId) || 0;
        if (state === 1) {
          // Found cycle
          const cycleStartIndex = path.indexOf(pred.predecessorId);
          circularPath = [...path.slice(cycleStartIndex), pred.predecessorId];
          return true;
        }
        if (state === 0) {
          if (dfs(pred.predecessorId, path)) return true;
        }
      }
    }

    path.pop();
    visited.set(currId, 2);
    return false;
  }

  for (const act of activities) {
    if ((visited.get(act.activityId) || 0) === 0) {
      if (dfs(act.activityId, [])) {
        errors.push({
          code: 'CIRCULAR_LOGIC',
          severity: 'error',
          activityId: act.activityId,
          message: `Circular dependency detected: ${circularPath?.join(' -> ')}`,
          suggestedAction: 'Break circular precedence loop to permit topological CPM scheduling.'
        });
        break;
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    circularPath,
    totalActivities: activities.length,
    openEndsCount,
    unlinkedCount
  };
}

/**
 * Deterministic CPM Forward & Backward Pass Calculation.
 * Implements SCL Protocol recommendations: finish-to-start network logic,
 * calculating Early Dates, Late Dates, and Total Float.
 */
export function calculateCPM(
  rawActivities: ProgrammeActivity[],
  projectStartDateStr?: string
): CPMCalculationResult {
  const assumptions: string[] = [
    'Standard 5-day UK construction working calendar (Monday to Friday, 8-hour shift equivalent).',
    'Finish-to-Start (FS) logic calculated deterministically; lag applied in working days.',
    'Total Float calculated as LF - EF = LS - ES (where positive/zero/negative values reflect schedule leeway).',
    'Critical path identified as activities with minimum Total Float (<= 0 working days).'
  ];
  const limitations: string[] = [];

  const validation = validateProgramme(rawActivities);
  if (!validation.isValid) {
    limitations.push(`Calculations halted due to ${validation.errors.length} fatal schedule errors (e.g. ${validation.errors[0]?.message}). Source values retained.`);
    return {
      activities: rawActivities,
      projectEarlyFinish: rawActivities[rawActivities.length - 1]?.forecastFinish || '',
      projectLateFinish: rawActivities[rawActivities.length - 1]?.forecastFinish || '',
      criticalPathActivityIds: rawActivities.filter(a => a.totalFloat <= 0).map(a => a.activityId),
      cycleDetected: !!validation.circularPath,
      cycleChain: validation.circularPath,
      limitations,
      assumptions
    };
  }

  // Clone activities
  const activities: ProgrammeActivity[] = rawActivities.map(a => ({ ...a }));
  const actMap = new Map<string, ProgrammeActivity>();
  activities.forEach(a => actMap.set(a.activityId, a));

  // Determine earliest anchor date
  let networkStartDate = projectStartDateStr || activities[0]?.plannedStart;
  activities.forEach(a => {
    if (a.plannedStart && a.plannedStart < networkStartDate) {
      networkStartDate = a.plannedStart;
    }
  });

  // Build Adjacency Graph (predecessor -> successors) and in-degree for topological sort
  const successorsMap = new Map<string, { succId: string; lag: number; rel: string }[]>();
  const inDegree = new Map<string, number>();

  activities.forEach(a => {
    successorsMap.set(a.activityId, []);
    inDegree.set(a.activityId, 0);
  });

  activities.forEach(a => {
    (a.predecessors || []).forEach(pred => {
      if (actMap.has(pred.predecessorId)) {
        successorsMap.get(pred.predecessorId)!.push({
          succId: a.activityId,
          lag: pred.lagDays || 0,
          rel: pred.relationship || 'FS'
        });
        inDegree.set(a.activityId, (inDegree.get(a.activityId) || 0) + 1);
      }
    });
  });

  // Topological sorting (Kahn's Algorithm)
  const queue: string[] = [];
  inDegree.forEach((deg, id) => {
    if (deg === 0) queue.push(id);
  });

  const sortedIds: string[] = [];
  while (queue.length > 0) {
    const currId = queue.shift()!;
    sortedIds.push(currId);

    const succs = successorsMap.get(currId) || [];
    for (const succ of succs) {
      const newDeg = (inDegree.get(succ.succId) || 1) - 1;
      inDegree.set(succ.succId, newDeg);
      if (newDeg === 0) {
        queue.push(succ.succId);
      }
    }
  }

  // Check if all activities processed
  if (sortedIds.length !== activities.length) {
    limitations.push('Unable to fully topologically order network due to unresolved open loops. Source float values retained.');
    return {
      activities,
      projectEarlyFinish: activities[activities.length - 1]?.forecastFinish || '',
      projectLateFinish: activities[activities.length - 1]?.forecastFinish || '',
      criticalPathActivityIds: activities.filter(a => a.totalFloat <= 0).map(a => a.activityId),
      cycleDetected: true,
      limitations,
      assumptions
    };
  }

  // FORWARD PASS: Compute Early Start (ES) and Early Finish (EF)
  for (const id of sortedIds) {
    const act = actMap.get(id)!;
    const dur = Math.max(act.remainingDuration ?? act.originalDuration ?? 1, 1);
    let earliestPossibleStart = act.plannedStart || networkStartDate;

    // Check all predecessors across PDM relationship types (FS, SS, FF, SF)
    for (const pred of act.predecessors || []) {
      const predAct = actMap.get(pred.predecessorId);
      if (!predAct) continue;

      const lag = pred.lagDays || 0;
      let candidateStart = earliestPossibleStart;

      if (pred.relationship === 'FS') {
        const predEF = predAct.earlyFinish || predAct.plannedFinish;
        candidateStart = lag >= 0 ? addWorkingDays(predEF, lag > 0 ? lag : 1) : subtractWorkingDays(predEF, Math.abs(lag));
      } else if (pred.relationship === 'SS') {
        const predES = predAct.earlyStart || predAct.plannedStart;
        candidateStart = lag >= 0 ? addWorkingDays(predES, lag) : subtractWorkingDays(predES, Math.abs(lag));
      } else if (pred.relationship === 'FF') {
        const predEF = predAct.earlyFinish || predAct.plannedFinish;
        const requiredEF = lag >= 0 ? addWorkingDays(predEF, lag) : subtractWorkingDays(predEF, Math.abs(lag));
        candidateStart = dur > 1 ? subtractWorkingDays(requiredEF, dur - 1) : requiredEF;
      } else if (pred.relationship === 'SF') {
        const predES = predAct.earlyStart || predAct.plannedStart;
        const requiredEF = lag >= 0 ? addWorkingDays(predES, lag) : subtractWorkingDays(predES, Math.abs(lag));
        candidateStart = dur > 1 ? subtractWorkingDays(requiredEF, dur - 1) : requiredEF;
      }

      if (candidateStart > earliestPossibleStart) {
        earliestPossibleStart = candidateStart;
      }
    }

    act.earlyStart = earliestPossibleStart;
    act.earlyFinish = dur > 1 ? addWorkingDays(act.earlyStart, dur) : act.earlyStart;
  }

  // Project End Date is max Early Finish among all activities
  let projectEarlyFinish = sortedIds.reduce((maxDate, id) => {
    const ef = actMap.get(id)!.earlyFinish!;
    return ef > maxDate ? ef : maxDate;
  }, '1970-01-01');

  // BACKWARD PASS: Compute Late Finish (LF) and Late Start (LS)
  // Set terminal activities Late Finish = projectEarlyFinish
  for (let i = sortedIds.length - 1; i >= 0; i--) {
    const id = sortedIds[i];
    const act = actMap.get(id)!;
    const dur = Math.max(act.remainingDuration ?? act.originalDuration ?? 1, 1);
    const succs = successorsMap.get(id) || [];

    if (succs.length === 0) {
      act.lateFinish = projectEarlyFinish;
    } else {
      let minLateFinish = '9999-12-31';

      for (const succ of succs) {
        const succAct = actMap.get(succ.succId)!;
        const lag = succ.lag || 0;
        let candidateLF = succAct.lateStart || projectEarlyFinish;

        if (succ.rel === 'FS') {
          const succLS = succAct.lateStart || projectEarlyFinish;
          candidateLF = lag >= 0 ? subtractWorkingDays(succLS, lag > 0 ? lag : 1) : addWorkingDays(succLS, Math.abs(lag));
        } else if (succ.rel === 'SS') {
          const succLS = succAct.lateStart || projectEarlyFinish;
          const allowedLS = lag >= 0 ? subtractWorkingDays(succLS, lag) : addWorkingDays(succLS, Math.abs(lag));
          candidateLF = dur > 1 ? addWorkingDays(allowedLS, dur - 1) : allowedLS;
        } else if (succ.rel === 'FF') {
          const succLF = succAct.lateFinish || projectEarlyFinish;
          candidateLF = lag >= 0 ? subtractWorkingDays(succLF, lag) : addWorkingDays(succLF, Math.abs(lag));
        } else if (succ.rel === 'SF') {
          const succLF = succAct.lateFinish || projectEarlyFinish;
          const allowedLS = lag >= 0 ? subtractWorkingDays(succLF, lag) : addWorkingDays(succLF, Math.abs(lag));
          candidateLF = dur > 1 ? addWorkingDays(allowedLS, dur - 1) : allowedLS;
        }

        if (candidateLF < minLateFinish) {
          minLateFinish = candidateLF;
        }
      }
      act.lateFinish = minLateFinish === '9999-12-31' ? projectEarlyFinish : minLateFinish;
    }

    // Late Start = Late Finish minus duration
    act.lateStart = dur > 1 ? subtractWorkingDays(act.lateFinish, dur - 1) : act.lateFinish;

    // Compute Total Float in working days: LF - EF
    const calculatedFloat = diffWorkingDays(act.earlyFinish!, act.lateFinish!);
    const sign = act.lateFinish! >= act.earlyFinish! ? 1 : -1;
    act.totalFloat = sign * Math.abs(calculatedFloat);
    act.isCritical = act.totalFloat <= 0;
    act.criticalityTier = act.totalFloat <= 0 ? 'critical' : act.totalFloat <= 5 ? 'near_critical' : 'non_critical';
  }

  const criticalPathIds = activities.filter(a => a.isCritical).map(a => a.activityId);

  return {
    activities,
    projectEarlyFinish,
    projectLateFinish: projectEarlyFinish,
    criticalPathActivityIds: criticalPathIds,
    cycleDetected: false,
    limitations,
    assumptions
  };
}

/**
 * Generates an auditable deterministic calculation trace for any activity.
 */
export function generateActivityCalculationTrace(
  act: ProgrammeActivity,
  allActivities: ProgrammeActivity[]
): import('../types').CalculationTrace {
  const actMap = new Map<string, ProgrammeActivity>();
  allActivities.forEach(a => actMap.set(a.activityId, a));

  const dur = act.remainingDuration ?? act.originalDuration ?? 1;
  const predDetails = (act.predecessors || []).map(p => {
    const predAct = actMap.get(p.predecessorId);
    return `${p.predecessorId} (${predAct?.name || 'Unknown'}) via ${p.relationship}${p.lagDays ? `+${p.lagDays}d` : ''}`;
  });

  return {
    id: `TRACE-ACT-${act.activityId}`,
    findingTitle: `Activity ${act.activityId} — CPM Precedence & Float Trace`,
    targetEntityId: act.activityId,
    calculatedAt: new Date().toISOString(),
    engineVersion: 'DLAYQ CPM Engine v2.1.0 (Deterministic Precedence Network)',
    standardsCompliance: [
      'Society of Construction Law (SCL) Delay and Disruption Protocol (2nd Edition, Core Principle 4)',
      'BS 6079:2018 Project Management Guidelines',
      'Civil Procedure Rules (CPR) Part 35 Practice Direction (Independent Expert Methodology)'
    ],
    inputs: {
      activityId: act.activityId,
      name: act.name,
      calendar: act.calendarRef || 'UK-5DAY-STD (Monday to Friday, 8hr/day)',
      originalDurationDays: act.originalDuration,
      remainingDurationDays: act.remainingDuration,
      plannedStart: act.plannedStart,
      plannedFinish: act.plannedFinish,
      predecessors: predDetails.length > 0 ? predDetails : ['None (Network Start Anchor)']
    },
    assumptions: [
      'Standard 5-day UK working week calendar. Weekend non-working days excluded deterministically.',
      'Positive or zero Total Float indicates scheduling leeway; zero or negative Total Float denotes driving critical path.',
      'Near-critical activities are defined as having Total Float between 1 and 5 working days inclusive.'
    ],
    intermediateCalculations: [
      {
        step: 1,
        description: 'Network Predecessor Resolution (Forward Pass)',
        formula: 'ES = max(Early Finish of Predecessors + lag)',
        value: `Early Start determined as ${act.earlyStart || act.plannedStart}`
      },
      {
        step: 2,
        description: 'Early Finish Computation',
        formula: 'EF = ES + working_duration - 1 day',
        value: `Early Finish determined as ${act.earlyFinish || act.plannedFinish} (Duration: ${dur} working days)`
      },
      {
        step: 3,
        description: 'Network Successor Resolution (Backward Pass)',
        formula: 'LF = min(Late Start of Successors - lag)',
        value: `Late Finish computed as ${act.lateFinish || act.forecastFinish}`
      },
      {
        step: 4,
        description: 'Late Start Computation',
        formula: 'LS = LF - working_duration + 1 day',
        value: `Late Start computed as ${act.lateStart || act.plannedStart}`
      },
      {
        step: 5,
        description: 'Total Float Derivation',
        formula: 'TF = LF - EF = LS - ES',
        value: `${act.totalFloat ?? 0} working days`
      }
    ],
    rulesEvaluated: [
      {
        ruleId: 'R01',
        version: '1.2.0',
        triggered: (act.totalFloat ?? 0) <= 0,
        effect: (act.totalFloat ?? 0) <= 0 ? 'Assigned to Critical Path' : 'Float leeway confirmed'
      },
      {
        ruleId: 'R03',
        version: '1.1.0',
        triggered: (act.totalFloat ?? 0) <= 5,
        effect: (act.totalFloat ?? 0) <= 0 ? 'Critical Path' : (act.totalFloat ?? 0) <= 5 ? 'Near-Critical Warning' : 'Non-Critical'
      }
    ],
    finalResult: {
      summary: `Activity ${act.activityId} possesses ${act.totalFloat ?? 0} working days Total Float. Classified as ${act.criticalityTier ? act.criticalityTier.toUpperCase().replace('_', ' ') : ((act.totalFloat ?? 0) <= 0 ? 'CRITICAL' : 'NON-CRITICAL')}.`,
      varianceDays: act.totalFloat,
      criticalDelayDays: (act.totalFloat ?? 0) <= 0 ? Math.abs(act.totalFloat ?? 0) : 0,
      entitlementClassification: (act.totalFloat ?? 0) <= 0 ? 'Requires delay causation verification under contract' : 'Absorbed in available float buffer'
    },
    limitations: [
      'Calendar logic assumes 5-day standard working week. Discretionary contractor overtime is not modelled without signed shift logs.',
      'Statutory undertaker or marine tidal constraints must be verified via contemporaneous permit records.'
    ]
  };
}

/**
 * Generates an auditable deterministic calculation trace for Project Completion Movement.
 */
export function generateCompletionMovementTrace(
  comparison: import('../types').ProgrammeComparisonResult
): import('../types').CalculationTrace {
  return {
    id: `TRACE-COMPLETION-${comparison.baselineId}-${comparison.updateId}`,
    findingTitle: `Forecast Project Completion Movement (+${comparison.completionVarianceDays} Calendar Days)`,
    targetEntityId: comparison.updateId,
    calculatedAt: new Date().toISOString(),
    engineVersion: 'DLAYQ Programme Comparison Engine v2.0.0',
    standardsCompliance: [
      'SCL Delay and Disruption Protocol (2nd Edition, Core Principle 4 & 5)',
      'NEC4 Clause 32 (Revised Programme Forecasting)',
      'Civil Procedure Rules (CPR) Part 35 Overriding Duty to the Court'
    ],
    inputs: {
      baselineProgramme: comparison.baselineName,
      updateProgramme: comparison.updateName,
      dataDate: comparison.dataDate,
      baselineCompletionDate: comparison.baselineCompletionDate,
      updateCompletionDate: comparison.updateCompletionDate
    },
    assumptions: [
      'Variance measured in elapsed calendar days from accepted baseline completion milestone to update forecast completion.',
      'Deterministic critical path comparison evaluates float exhaustion and longest path migration.'
    ],
    intermediateCalculations: [
      {
        step: 1,
        description: 'Baseline Planned Completion Anchor',
        value: comparison.baselineCompletionDate
      },
      {
        step: 2,
        description: 'Update Forecast Completion Terminal',
        value: comparison.updateCompletionDate
      },
      {
        step: 3,
        description: 'Gross Completion Movement Calculation',
        formula: 'diffCalendarDays(Baseline Completion, Update Completion)',
        value: `+${comparison.completionVarianceDays} calendar days`
      },
      {
        step: 4,
        description: 'Critical Path Activity Shift Count',
        value: `${comparison.newlyCriticalCount} activities became critical`
      }
    ],
    rulesEvaluated: [
      {
        ruleId: 'R01',
        version: '1.2.0',
        triggered: comparison.modifiedCount > 0,
        effect: `${comparison.modifiedCount} activities modified between versions`
      },
      {
        ruleId: 'R02',
        version: '1.3.0',
        triggered: comparison.completionVarianceDays > 0,
        effect: `Project slipped by ${comparison.completionVarianceDays} days on critical path`
      }
    ],
    finalResult: {
      summary: `Net project completion slipped by ${comparison.completionVarianceDays} calendar days (from ${comparison.baselineCompletionDate} to ${comparison.updateCompletionDate}). Driven by critical path activities.`,
      varianceDays: comparison.completionVarianceDays,
      criticalDelayDays: comparison.completionVarianceDays,
      entitlementClassification: 'Requires contemporaneous evidence of cause and contractual notice review'
    },
    limitations: comparison.calculationLimitations
  };
}

/**
 * Generates an auditable deterministic calculation trace for Delay Events.
 */
export function generateDelayEventCalculationTrace(
  event: import('../types').DelayEvent,
  comparison?: import('../types').ProgrammeComparisonResult
): import('../types').CalculationTrace {
  const affectedActs = event.affectedActivityIds || [];
  const matchingVariances = comparison?.variances.filter(v => affectedActs.includes(v.activityId)) || [];

  return {
    id: `TRACE-EVENT-${event.eventCode}`,
    findingTitle: `Delay Event ${event.eventCode} — ${event.title}`,
    targetEntityId: event.id,
    calculatedAt: new Date().toISOString(),
    engineVersion: 'DLAYQ Forensic Causation Engine v2.0.0',
    standardsCompliance: [
      'SCL Delay and Disruption Protocol (2nd Edition, Core Principle 10 Concurrency & Float)',
      'NEC4 Clause 61.3 & 60.1 Compensation Event Mechanics',
      'Civil Procedure Rules (CPR) Part 35 Expert Declaration'
    ],
    inputs: {
      eventCode: event.eventCode,
      category: event.category,
      startDate: event.startDate,
      endDate: event.endDate,
      candidateResponsibleParty: event.candidateResponsibleParty,
      affectedActivities: affectedActs,
      supportingEvidenceCount: event.supportingEvidenceIds?.length || 0,
      contradictoryEvidenceCount: event.contradictoryEvidenceIds?.length || 0
    },
    assumptions: [
      'Contemporaneous records govern factual timing. Retrospective witness evidence without documentary support is weighted lower under CPR Part 35.',
      'Critical path delay requires proof that the affected activity was on or became on the longest driving path during the event window.'
    ],
    intermediateCalculations: [
      {
        step: 1,
        description: 'Gross Duration of Cause Window',
        formula: 'diffCalendarDays(startDate, endDate)',
        value: `${diffCalendarDays(event.startDate, event.endDate)} calendar days`
      },
      {
        step: 2,
        description: 'Driving Schedule Variance on Linked Activities',
        value: matchingVariances.map(v => `${v.activityId}: +${v.finishVarianceDays}d variance (Float: ${v.updateFloat}d)`).join('; ') || `+${event.delayImpactDays}d gross impact`
      },
      {
        step: 3,
        description: 'Substantiated Net Critical Delay',
        formula: 'Net slippage of driving critical path activities',
        value: `${event.criticalDelayDays} calendar days`
      },
      {
        step: 4,
        description: 'Notice Window Timing Compliance',
        value: event.contractNoticeCompliance ? `${event.contractNoticeCompliance.clause}: ${event.contractNoticeCompliance.isCompliant ? 'Compliant' : 'Flagged'} (${event.contractNoticeCompliance.caveat})` : 'Under assessment'
      }
    ],
    rulesEvaluated: [
      {
        ruleId: 'R05',
        version: '1.3.0',
        triggered: event.candidateResponsibleParty === 'Employer',
        effect: event.candidateResponsibleParty === 'Employer' ? 'Potential Employer Risk event substantiated' : 'Not Employer Risk'
      },
      {
        ruleId: 'R07',
        version: '1.4.0',
        triggered: event.candidateResponsibleParty === 'Shared / Concurrent',
        effect: 'Concurrency review active under SCL Core Principle 10'
      },
      {
        ruleId: 'R08',
        version: '1.2.0',
        triggered: (event.supportingEvidenceIds?.length || 0) > 0,
        effect: `${event.supportingEvidenceIds?.length || 0} primary documents corroborated`
      },
      {
        ruleId: 'R10',
        version: '1.0.0',
        triggered: event.reviewStatus === 'expert_approved',
        effect: event.reviewStatus === 'expert_approved' ? 'Certified by Independent Delay Expert' : 'Provisional analyst finding only'
      }
    ],
    finalResult: {
      summary: `Event ${event.eventCode} substantiates ${event.criticalDelayDays} calendar days critical path delay to milestone "${event.affectedMilestone}". Party: ${event.candidateResponsibleParty}. Status: ${event.reviewStatus.toUpperCase().replace(/_/g, ' ')}.`,
      varianceDays: event.delayImpactDays,
      criticalDelayDays: event.criticalDelayDays,
      entitlementClassification: event.candidateResponsibleParty === 'Employer' ? 'Prima facie entitlement to Extension of Time (EOT) subject to Clause 61.3 review' : 'Contractor risk event / Non-excusable delay'
    },
    limitations: [
      'Concurrent delay evaluation requires day-by-day window analysis prior to final tribunal submission.',
      'Notice compliance assumes standard contract wording without overriding bespoke Z-clause modifications.'
    ]
  };
}
