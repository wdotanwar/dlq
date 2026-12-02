// DLAYQ — Deterministic Programme Comparison Engine
// Baseline-vs-Update comparative forensic analysis

import {
  ProgrammeVersion,
  ProgrammeComparisonResult,
  ActivityVariance,
  ProgrammeActivity
} from '../types';
import { diffCalendarDays, diffWorkingDays } from './cpm';

export function compareProgrammes(
  baseline: ProgrammeVersion,
  update: ProgrammeVersion
): ProgrammeComparisonResult {
  const baselineMap = new Map<string, ProgrammeActivity>();
  baseline.activities.forEach(a => baselineMap.set(a.activityId, a));

  const updateMap = new Map<string, ProgrammeActivity>();
  update.activities.forEach(a => updateMap.set(a.activityId, a));

  const variances: ActivityVariance[] = [];
  const criticalPathMovement: string[] = [];

  let addedCount = 0;
  let deletedCount = 0;
  let modifiedCount = 0;
  let newlyCriticalCount = 0;

  // 1. Process Update Activities (Matching or Added)
  for (const updateAct of update.activities) {
    const baseAct = baselineMap.get(updateAct.activityId);

    if (!baseAct) {
      // Added Activity
      addedCount++;
      const isCrit = (updateAct.totalFloat ?? 0) <= 0;
      if (isCrit) newlyCriticalCount++;

      variances.push({
        activityId: updateAct.activityId,
        name: updateAct.name,
        wbs: updateAct.wbs,
        status: 'added',
        updateStart: updateAct.forecastStart || updateAct.plannedStart,
        updateFinish: updateAct.forecastFinish || updateAct.plannedFinish,
        startVarianceDays: 0,
        finishVarianceDays: 0,
        updateDuration: updateAct.originalDuration,
        durationVarianceDays: 0,
        updateFloat: updateAct.totalFloat,
        floatVarianceDays: 0,
        baselineCritical: false,
        updateCritical: isCrit,
        criticalPathChange: isCrit ? 'became_critical' : 'non_critical',
        predecessorsChanged: true,
        updateProgress: updateAct.completionPercentage,
        responsibleParty: updateAct.responsibleParty
      });
    } else {
      // Matching Activity - Compare Variances
      const baseStart = baseAct.plannedStart;
      const baseFinish = baseAct.plannedFinish;
      const updStart = updateAct.forecastStart || updateAct.plannedStart;
      const updFinish = updateAct.forecastFinish || updateAct.plannedFinish;

      const startVar = diffCalendarDays(baseStart, updStart);
      const finishVar = diffCalendarDays(baseFinish, updFinish);
      const durVar = (updateAct.originalDuration || 0) - (baseAct.originalDuration || 0);
      const floatVar = (updateAct.totalFloat ?? 0) - (baseAct.totalFloat ?? 0);

      const baseCrit = (baseAct.totalFloat ?? 0) <= 0;
      const updCrit = (updateAct.totalFloat ?? 0) <= 0;

      let critChange: ActivityVariance['criticalPathChange'] = 'non_critical';
      if (baseCrit && updCrit) {
        critChange = 'remained_critical';
      } else if (!baseCrit && updCrit) {
        critChange = 'became_critical';
        newlyCriticalCount++;
        criticalPathMovement.push(`Activity ${updateAct.activityId} ('${updateAct.name}') migrated onto the critical path (Float: ${baseAct.totalFloat}d -> ${updateAct.totalFloat}d).`);
      } else if (baseCrit && !updCrit) {
        critChange = 'dropped_from_critical';
        criticalPathMovement.push(`Activity ${updateAct.activityId} ('${updateAct.name}') departed from the critical path (Float: ${baseAct.totalFloat}d -> ${updateAct.totalFloat}d).`);
      }

      // Check predecessor modifications
      const basePredStr = (baseAct.predecessors || []).map(p => `${p.predecessorId}-${p.relationship}-${p.lagDays}`).sort().join(',');
      const updPredStr = (updateAct.predecessors || []).map(p => `${p.predecessorId}-${p.relationship}-${p.lagDays}`).sort().join(',');
      const predsChanged = basePredStr !== updPredStr;

      const isModified =
        startVar !== 0 ||
        finishVar !== 0 ||
        durVar !== 0 ||
        floatVar !== 0 ||
        predsChanged ||
        (baseAct.completionPercentage !== updateAct.completionPercentage);

      if (isModified) modifiedCount++;

      variances.push({
        activityId: updateAct.activityId,
        name: updateAct.name,
        wbs: updateAct.wbs,
        status: isModified ? 'modified' : 'unchanged',
        baselineStart: baseStart,
        baselineFinish: baseFinish,
        updateStart: updStart,
        updateFinish: updFinish,
        startVarianceDays: startVar,
        finishVarianceDays: finishVar,
        baselineDuration: baseAct.originalDuration,
        updateDuration: updateAct.originalDuration,
        durationVarianceDays: durVar,
        baselineFloat: baseAct.totalFloat,
        updateFloat: updateAct.totalFloat,
        floatVarianceDays: floatVar,
        baselineCritical: baseCrit,
        updateCritical: updCrit,
        criticalPathChange: critChange,
        predecessorsChanged: predsChanged,
        baselineProgress: baseAct.completionPercentage,
        updateProgress: updateAct.completionPercentage,
        responsibleParty: updateAct.responsibleParty || baseAct.responsibleParty
      });
    }
  }

  // 2. Identify Deleted Activities
  for (const baseAct of baseline.activities) {
    if (!updateMap.has(baseAct.activityId)) {
      deletedCount++;
      variances.push({
        activityId: baseAct.activityId,
        name: baseAct.name,
        wbs: baseAct.wbs,
        status: 'deleted',
        baselineStart: baseAct.plannedStart,
        baselineFinish: baseAct.plannedFinish,
        startVarianceDays: 0,
        finishVarianceDays: 0,
        baselineDuration: baseAct.originalDuration,
        durationVarianceDays: 0,
        baselineFloat: baseAct.totalFloat,
        floatVarianceDays: 0,
        baselineCritical: (baseAct.totalFloat ?? 0) <= 0,
        updateCritical: false,
        criticalPathChange: (baseAct.totalFloat ?? 0) <= 0 ? 'dropped_from_critical' : 'non_critical',
        predecessorsChanged: true,
        baselineProgress: baseAct.completionPercentage,
        responsibleParty: baseAct.responsibleParty
      });
    }
  }

  // Calculate project completion variance
  const baseEnd = baseline.calculatedCompletionDate || baseline.activities.reduce((max, a) => (a.plannedFinish > max ? a.plannedFinish : max), '1970-01-01');
  const updEnd = update.calculatedCompletionDate || update.activities.reduce((max, a) => ((a.forecastFinish || a.plannedFinish) > max ? (a.forecastFinish || a.plannedFinish) : max), '1970-01-01');

  const completionVarianceDays = diffCalendarDays(baseEnd, updEnd);

  return {
    baselineId: baseline.id,
    updateId: update.id,
    baselineName: baseline.name,
    updateName: update.name,
    dataDate: update.dataDate,
    baselineCompletionDate: baseEnd,
    updateCompletionDate: updEnd,
    completionVarianceDays,
    addedCount,
    deletedCount,
    modifiedCount,
    newlyCriticalCount,
    criticalPathMovement,
    variances,
    calculationAssumptions: [
      'Comparative baseline matched strictly by unique Activity ID.',
      'Slippage quantified in elapsed calendar days; working duration variance in working days.',
      'Critical path migration evaluated against <= 0 days Total Float threshold in accordance with SCL Protocol recommendations.'
    ],
    calculationLimitations: [
      'Activities with non-standard calendars (e.g. continuous 7-day or night shifts) retain their native date variances without forced 5-day normalization.',
      'Where multiple critical paths coexist, the primary path is determined by lowest total float.'
    ]
  };
}
