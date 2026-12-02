// DLAYQ — Persistent Guided Forensic Demonstration Controller
// Enterprise Floating Controller guiding external assessors through the 7-step forensic analysis journey

'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  ChevronRight,
  ChevronLeft,
  X,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Play,
  FileText,
  Calculator,
  Compass,
  Scale,
  ShieldCheck,
  FolderGit2,
  GitCompare,
  FileSearch,
  Maximize2,
  Minimize2,
  ExternalLink
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';

interface StepMetadata {
  step: number;
  title: string;
  shortTitle: string;
  targetView: string;
  icon: React.ComponentType<{ className?: string }>;
  whatYouAreSeeing: string;
  whyItMatters: string;
  actionRequired: string;
  forensicTakeaway: string;
  primaryActionLabel: string;
}

const DEMO_STEPS: StepMetadata[] = [
  {
    step: 1,
    title: 'Project Setup & Contract Baseline',
    shortTitle: 'Project Setup',
    targetView: 'projects',
    icon: FolderGit2,
    whatYouAreSeeing:
      'The Thames Estuary Marine Hub particulars: NEC4 ECC Option A, £84.5M contract value, planned completion date 30 October 2026, and defined Sectional Milestones.',
    whyItMatters:
      'Under UK legal precedent (Walter Lilly v Mackay) and SCL Protocol 2nd Edition, baseline completion milestones and contract notification frameworks establish the reference standard against which all delay entitlement is measured.',
    actionRequired:
      'Confirm the accepted baseline contract dates and milestone allocations.',
    forensicTakeaway:
      'Clean contract boundary established: 30 Oct 2026 baseline completion fixed as the contractual baseline.',
    primaryActionLabel: 'Confirm Project Particulars'
  },
  {
    step: 2,
    title: 'Schedule Ingestion & Integrity Validation',
    shortTitle: 'Programme Import',
    targetView: 'programme_analysis',
    icon: GitCompare,
    whatYouAreSeeing:
      'Contemporaneous Baseline Programme (Rev 00) and Update Programme (Rev 01) ingested with cryptographic SHA-256 validation, 5-day UK working calendars, and logic precedence links.',
    whyItMatters:
      'Schedule validation ensures mathematical integrity: zero open ends, zero circular logic loops, and verifiable calendar parameters before executing delay calculations.',
    actionRequired:
      'Review schedule versions and verify calendar alignment between Rev 00 and Rev 01.',
    forensicTakeaway:
      'Both programmes validated with 100% precedence integrity. Rev 01 data date aligns with Month 2 progress review.',
    primaryActionLabel: 'Verify Schedule Integrity'
  },
  {
    step: 3,
    title: 'Deterministic CPM Programme Analysis',
    shortTitle: 'CPM Analysis',
    targetView: 'programme_analysis',
    icon: Calculator,
    whatYouAreSeeing:
      'Forward and backward pass Critical Path Method (CPM) calculation identifying duration deltas, total float movement, and critical path migration between baseline and update.',
    whyItMatters:
      'SCL Protocol Core Principle 4 mandates that critical delay must be demonstrated using objective CPM mathematics rather than subjective impression or retrospective bar charts.',
    actionRequired:
      'Execute the CPM Schedule Engine to calculate the exact completion variance and inspect the mathematical trace.',
    forensicTakeaway:
      'Deterministic +28 calendar days critical delay calculated to Project Completion (30 Oct → 27 Nov 2026). Total Float on Activity A1020 drops from 12d to 0d (driving).',
    primaryActionLabel: 'Run CPM Schedule Engine'
  },
  {
    step: 4,
    title: 'Contemporaneous Evidence Intelligence',
    shortTitle: 'Evidence Records',
    targetView: 'evidence_intelligence',
    icon: FileSearch,
    whatYouAreSeeing:
      'Contemporaneous Project Manager Instructions (PMI-024), progress meeting minutes, and daily site diaries with extracted facts verified against cryptographic document hashes.',
    whyItMatters:
      'SCL Protocol Core Principle 1 requires contemporaneous records over post-hoc assertions. Schedule calculations without corroborating contemporaneous documentation fail before UK tribunals.',
    actionRequired:
      'Inspect verified facts in PMI-024 and verify linkage to Activity A1020 (Pier 2 Substructure).',
    forensicTakeaway:
      'PMI-024 confirmed as authentic Employer Instruction ordering geotechnical redesign on Pier 2 substructure.',
    primaryActionLabel: 'Inspect Evidence Repository'
  },
  {
    step: 5,
    title: 'Forensic Causation & Rule Evaluation',
    shortTitle: 'Causation & Rules',
    targetView: 'causation_explorer',
    icon: Compass,
    whatYouAreSeeing:
      'Executable evaluation of DLAYQ Forensic Rules R01–R10, causal precedence graph, and concurrency validation between Employer Risk Event DE-01 and Contractor plant issue DE-02.',
    whyItMatters:
      'SCL Protocol Core Principle 10 governs concurrent delay: contractor-responsible slippage on non-critical paths does not extinguish entitlement to time for employer critical delays.',
    actionRequired:
      'Examine the causation chain for DE-01 and verify concurrency rules evaluation.',
    forensicTakeaway:
      'Causation established: PMI-024 is the sole proximate cause of the 28-day critical path shift; parallel piling breakdown consumed available float without driving completion.',
    primaryActionLabel: 'Validate Causation Graph'
  },
  {
    step: 6,
    title: 'Contract Review & Expert Attestation',
    shortTitle: 'Expert Review',
    targetView: 'reviewer_workspace',
    icon: Scale,
    whatYouAreSeeing:
      'NEC4 Clause 61.3 8-week time-bar compliance audit, candidate notice verification, and CPR Part 35 / PD 35 expert declaration workspace.',
    whyItMatters:
      'Under UK NEC4 case law, failure to notify within 8 weeks creates a strict time-bar barring all extension of time. The expert must verify notice compliance and attest their duty to the tribunal.',
    actionRequired:
      'Verify Clause 61.3 notice compliance (15 days elapsed < 56 days) and record simulated expert determination.',
    forensicTakeaway:
      'Notice is timely and legally compliant. Independent Lead Delay Expert Alistair Sterling endorses 28-day entitlement.',
    primaryActionLabel: 'Record Reviewer Determination'
  },
  {
    step: 7,
    title: 'Final Report & Benchmark Concordance',
    shortTitle: 'Report & Validation',
    targetView: 'reports',
    icon: FileText,
    whatYouAreSeeing:
      'Formal 11-section CPR Part 35 / SCL Protocol Forensic Delay Report with client-side PDF export and 5-of-5 golden benchmark case concordance.',
    whyItMatters:
      'Tribunals and adjudicators require self-contained, reproducible, peer-reviewed evidence dossiers with unbroken audit trails and exact mathematical repeatability.',
    actionRequired:
      'Download the complete certified Forensic PDF Report and review benchmark concordance.',
    forensicTakeaway:
      'Complete end-to-end forensic analysis verified: 100% calculation concordance with Primavera P6 / Asta Powerproject audit benchmarks.',
    primaryActionLabel: 'Download Certified PDF Report'
  }
];

export function GuidedDemoController() {
  const {
    isGuidedDemoActive,
    guidedDemoStep,
    stepActionsCompleted,
    isAnalyzing,
    lastAnalyzedAt,
    setCurrentView,
    nextGuidedDemoStep,
    prevGuidedDemoStep,
    exitGuidedDemo,
    restartGuidedDemo,
    completeStepAction,
    runScheduleAnalysis,
    switchRole
  } = useDLAYQ();

  const [isMinimized, setIsMinimized] = useState(false);
  const [isExecutingAction, setIsExecutingAction] = useState(false);

  if (!isGuidedDemoActive) return null;

  const currentStepData = DEMO_STEPS.find(s => s.step === guidedDemoStep) || DEMO_STEPS[0];
  const StepIcon = currentStepData.icon;
  const isStepCompleted = Boolean(stepActionsCompleted[guidedDemoStep]);
  const progressPercent = Math.round((guidedDemoStep / 7) * 100);

  const handleExecutePrimaryAction = async () => {
    setIsExecutingAction(true);
    try {
      if (guidedDemoStep === 1) {
        completeStepAction(1);
        setCurrentView('projects');
      } else if (guidedDemoStep === 2) {
        completeStepAction(2);
        setCurrentView('programme_analysis');
      } else if (guidedDemoStep === 3) {
        setCurrentView('programme_analysis');
        await runScheduleAnalysis();
        completeStepAction(3);
      } else if (guidedDemoStep === 4) {
        completeStepAction(4);
        setCurrentView('evidence_intelligence');
      } else if (guidedDemoStep === 5) {
        completeStepAction(5);
        setCurrentView('causation_explorer');
      } else if (guidedDemoStep === 6) {
        completeStepAction(6);
        switchRole('reviewer');
        setCurrentView('reviewer_workspace');
      } else if (guidedDemoStep === 7) {
        completeStepAction(7);
        setCurrentView('reports');
      }
    } finally {
      setIsExecutingAction(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 w-[420px] max-w-[calc(100vw-2.5rem)] animate-in fade-in slide-in-from-bottom-3 duration-200">
      <div className="rounded-2xl border border-slate-700/80 bg-[#0F1B2F]/95 text-white shadow-soft-xl backdrop-blur-xl overflow-hidden ring-1 ring-white/10">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3 bg-[#13223A]/90">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-500/20 text-teal-400 border border-teal-500/30 shrink-0">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-teal-400">
                  Forensic Demonstration Tour
                </span>
                <span className="text-[11px] font-sans font-semibold text-slate-400">
                  Step {guidedDemoStep} of 7
                </span>
              </div>
              <h4 className="text-[13.5px] font-heading font-semibold text-white truncate">
                {currentStepData.shortTitle}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="rounded p-1 text-slate-400 hover:text-white hover:bg-slate-800 transition"
              title={isMinimized ? 'Expand tour details' : 'Minimize tour dock'}
            >
              {isMinimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={exitGuidedDemo}
              className="rounded p-1 text-slate-400 hover:text-white hover:bg-slate-800 transition"
              title="Exit guided demonstration"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Linear Progress Bar */}
        <div className="h-1 w-full bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-teal-500 to-[#FA5A1E] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {!isMinimized && (
          <div className="p-4 space-y-3.5 max-h-[70vh] overflow-y-auto custom-scrollbar-dark text-[13px] font-sans">
            {/* Step Title & Icon Banner */}
            <div className="flex items-center gap-2.5 pb-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800/80 text-teal-400 border border-slate-700/60 shrink-0">
                <StepIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-[15px] font-heading font-bold text-white leading-tight">
                  {currentStepData.title}
                </h3>
                <span className="text-[11.5px] text-slate-400 font-sans">
                  Target Workspace: <strong className="text-teal-300">{currentStepData.targetView.replace(/_/g, ' ')}</strong>
                </span>
              </div>
            </div>

            {/* Structured 4-Part Explanatory Grid */}
            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
              {/* Section 1: What You Are Seeing */}
              <div>
                <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                  What You Are Seeing
                </span>
                <p className="mt-1 text-[12.5px] text-slate-300 leading-relaxed font-sans">
                  {currentStepData.whatYouAreSeeing}
                </p>
              </div>

              {/* Section 2: Why It Matters */}
              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  Why It Matters (Legal & SCL Protocol)
                </span>
                <p className="mt-1 text-[12.5px] text-slate-300 leading-relaxed font-sans">
                  {currentStepData.whyItMatters}
                </p>
              </div>

              {/* Section 3: Action To Take */}
              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  Action To Take
                </span>
                <p className="mt-1 text-[12.5px] text-slate-300 leading-relaxed font-sans">
                  {currentStepData.actionRequired}
                </p>
              </div>

              {/* Section 4: Forensic Takeaway */}
              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#FA5A1E] flex items-center gap-1.5">
                  <CheckCircle2 className="h-3 w-3 text-[#FA5A1E]" />
                  Forensic Takeaway
                </span>
                <p className="mt-1 text-[12.5px] text-slate-200 font-medium leading-relaxed font-sans">
                  {currentStepData.forensicTakeaway}
                </p>
              </div>
            </div>

            {/* Primary Action Button (Executes Real Operation) */}
            <div className="pt-1">
              <button
                onClick={handleExecutePrimaryAction}
                disabled={isAnalyzing || isExecutingAction}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-[#087F8C] hover:from-teal-400 hover:to-[#0A96A6] px-4 py-2.5 text-[13.5px] font-heading font-bold text-white shadow-soft transition-all duration-150 disabled:opacity-50 cursor-pointer"
              >
                {isAnalyzing || isExecutingAction ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Executing Engine Calculation...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-white text-white" />
                    <span>{currentStepData.primaryActionLabel}</span>
                  </>
                )}
              </button>
            </div>

            {/* Navigation & Utilities Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[12px]">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={prevGuidedDemoStep}
                  disabled={guidedDemoStep === 1}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40 transition cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>

                <button
                  onClick={nextGuidedDemoStep}
                  disabled={guidedDemoStep === 7}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FA5A1E] text-white font-semibold hover:bg-[#EE460D] disabled:opacity-40 transition cursor-pointer shadow-soft-sm"
                >
                  <span>Next Step</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={restartGuidedDemo}
                  className="text-slate-400 hover:text-white transition flex items-center gap-1"
                  title="Restart demonstration from Step 1"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Restart</span>
                </button>
                <span className="text-slate-600">·</span>
                <button
                  onClick={exitGuidedDemo}
                  className="text-slate-400 hover:text-white transition"
                >
                  Exit Tour
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default GuidedDemoController;
