// DLAYQ — Plug-and-Play Multi-Column Forensic Executive Cockpit
// Three distinct layout modes (Full Cockpit, Executive Brief, Simulator),
// customizable widget modules, interactive What-If sliders, multi-series charts,
// comparison bars, and sector-matched site photography.

'use client';

import React, { useMemo, useState } from 'react';
import Image, { StaticImageData } from 'next/image';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Calculator,
  CheckCircle2,
  Clock,
  Compass,
  FileSearch,
  FileText,
  FolderGit2,
  LayoutGrid,
  Layers,
  Loader2,
  Play,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Upload
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { CalculationTraceModal } from '../modals/CalculationTraceModal';
import {
  generateCompletionMovementTrace,
  generateActivityCalculationTrace
} from '../../lib/engine/cpm';
import { assessScheduleHealth } from '../../lib/engine/scheduleHealth';
import { CalculationTrace, Project } from '../../lib/types';
import { NewProjectModal } from '../modals/NewProjectModal';
import { ImportProgrammeModal } from '../modals/ImportProgrammeModal';
import {
  DelayAttributionDonut,
  DynamicSCurveChart,
  MiniSparkline,
  PortfolioComparisonChart,
  ProjectHealthColumnChart
} from '../charts/ForensicCharts';

import viaductImg from '../../src/assets/images/viaduct_bridge_site_1795367621665.jpg';
import hospitalImg from '../../src/assets/images/hospital_wing_construction_1795367622105.jpg';
import industrialImg from '../../src/assets/images/industrial_factory_site_1795367622338.jpg';
import datacentreImg from '../../src/assets/images/datacentre_infrastructure_hub_1795367621287.jpg';

type ModuleKey = 'kpis' | 'cockpit' | 'charts' | 'watchlist' | 'operations';
type LayoutPreset = 'full' | 'brief' | 'simulator';
type ScenarioKey = 'observed' | 'mitigated' | 'stress';

function getProjectImage(proj: Project): { src: StaticImageData; caption: string } {
  const haystack = `${proj.title} ${proj.reference} ${proj.contractForm}`.toLowerCase();
  if (haystack.includes('hospital') || haystack.includes('academic') || haystack.includes('hartfield')) {
    return { src: hospitalImg, caption: 'Structural Steel & Facade Envelope' };
  }
  if (haystack.includes('industrial') || haystack.includes('factory') || haystack.includes('redbourne')) {
    return { src: industrialImg, caption: 'Portal Frame & Process Logistics' };
  }
  if (haystack.includes('data') || haystack.includes('nexus') || haystack.includes('canary') || haystack.includes('tower')) {
    return { src: datacentreImg, caption: 'MEP Plant & Commissioning Envelope' };
  }
  return { src: viaductImg, caption: 'Civil Viaduct & Substructure Works' };
}

function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  parsed.setUTCDate(parsed.getUTCDate() + deltaDays);
  return parsed.toISOString().slice(0, 10);
}

export function OverviewView() {
  const {
    projects,
    activeProject,
    switchProject,
    comparisonResult,
    delayEvents,
    allProgrammes,
    allDelayEvents,
    evidenceDocuments,
    ruleEvaluationResults,
    scheduleHealthReport,
    setCurrentView,
    programmes,
    startGuidedDemo,
    isGuidedDemoActive,
    runScheduleAnalysis,
    isAnalyzing
  } = useDLAYQ();

  // Workspace Mode & Customizable Full-Cockpit Modules
  const [layoutPreset, setLayoutPreset] = useState<LayoutPreset>('full');
  const [showCustomizeBar, setShowCustomizeBar] = useState(false);
  const [visibleModules, setVisibleModules] = useState<Record<ModuleKey, boolean>>({
    kpis: true,
    cockpit: true,
    charts: true,
    watchlist: true,
    operations: true
  });
  const [barChartMode, setBarChartMode] = useState<'columns' | 'horizontal'>('columns');

  // Interactive What-If Simulation Parameters
  // scheduleDeltaDays: negative = recovery acceleration (-25d), positive = delay stress (+30d)
  const [scenarioKey, setScenarioKey] = useState<ScenarioKey>('observed');
  const [scheduleDeltaDays, setScheduleDeltaDays] = useState<number>(0);
  const [dailyRateGBP, setDailyRateGBP] = useState<number>(8500);
  const [concurrencyWeight, setConcurrencyWeight] = useState<number>(50);
  const [horizonMonths, setHorizonMonths] = useState<number>(10);
  const [floatBufferDays, setFloatBufferDays] = useState<number>(4);

  // Filters & Modals
  const [watchlistFilter, setWatchlistFilter] = useState('');
  const [activitySearchQuery, setActivitySearchQuery] = useState('');
  const [activityFilter, setActivityFilter] = useState<'all' | 'critical' | 'slippage'>('all');
  const [activeTrace, setActiveTrace] = useState<CalculationTrace | null>(null);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isImportScheduleOpen, setIsImportScheduleOpen] = useState(false);
  const [analysisFeedback, setAnalysisFeedback] = useState<string | null>(null);

  const applyScenario = (key: ScenarioKey) => {
    setScenarioKey(key);
    if (key === 'observed') {
      setScheduleDeltaDays(0);
      setDailyRateGBP(8500);
      setConcurrencyWeight(50);
      setHorizonMonths(10);
      setFloatBufferDays(4);
    } else if (key === 'mitigated') {
      setScheduleDeltaDays(-12);
      setDailyRateGBP(11500);
      setConcurrencyWeight(25);
      setHorizonMonths(9);
      setFloatBufferDays(8);
    } else {
      setScheduleDeltaDays(18);
      setDailyRateGBP(18500);
      setConcurrencyWeight(10);
      setHorizonMonths(10);
      setFloatBufferDays(0);
    }
  };

  // Switch between 3 truly distinct dashboard modes with mode-specific settings
  const applyPreset = (preset: LayoutPreset) => {
    setLayoutPreset(preset);
    if (preset === 'full') {
      setVisibleModules({
        kpis: true,
        cockpit: true,
        charts: true,
        watchlist: true,
        operations: true
      });
      setBarChartMode('columns');
      applyScenario('observed');
    } else if (preset === 'brief') {
      setShowCustomizeBar(false);
      setBarChartMode('horizontal');
      applyScenario('observed');
    } else {
      setShowCustomizeBar(false);
      applyScenario('mitigated');
    }
  };

  const toggleModule = (key: ModuleKey) => {
    setVisibleModules(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Portfolio-wide deterministic health summaries
  const portfolioSummaries = useMemo(() => {
    return projects.map(proj => {
      const projProgs = allProgrammes.filter(p => p.projectId === proj.id);
      const baseProg = allProgrammes.find(p => p.id === proj.baselineProgrammeId) || projProgs[0];
      const updProg = allProgrammes.find(p => p.id === proj.currentProgrammeId) || projProgs[1] || projProgs[0];
      const projEvents = allDelayEvents.filter(e => e.projectId === proj.id);
      const health = assessScheduleHealth(proj, baseProg, updProg, projEvents);

      let statusLabel: 'ON TRACK' | 'DELAYED' | 'CRITICAL' | 'DISPUTED' = 'ON TRACK';
      if (
        proj.reviewStatus === 'rejected' ||
        projEvents.some(e => e.reviewStatus === 'further_analysis_required')
      ) {
        statusLabel = 'DISPUTED';
      } else if (health.delayDays > 100 || health.overallHealthScore < 65) {
        statusLabel = 'CRITICAL';
      } else if (health.delayDays > 12) {
        statusLabel = 'DELAYED';
      }

      return {
        project: proj,
        health,
        statusLabel,
        contractShort: proj.contractForm.split('(')[0].trim(),
        visual: getProjectImage(proj),
        activityCount: (updProg?.activities || baseProg?.activities || []).length
      };
    });
  }, [projects, allProgrammes, allDelayEvents]);

  const filteredWatchlist = useMemo(() => {
    const q = watchlistFilter.trim().toLowerCase();
    if (!q) return portfolioSummaries;
    return portfolioSummaries.filter(
      item =>
        item.project.title.toLowerCase().includes(q) ||
        item.project.reference.toLowerCase().includes(q) ||
        item.contractShort.toLowerCase().includes(q) ||
        item.statusLabel.toLowerCase().includes(q)
    );
  }, [portfolioSummaries, watchlistFilter]);

  const portfolioAggregates = useMemo(() => {
    const count = Math.max(1, portfolioSummaries.length);
    const avgFeasibility = Math.round(
      portfolioSummaries.reduce((sum, s) => sum + s.health.feasibilityScore, 0) / count
    );
    const totalAlerts = portfolioSummaries.reduce((sum, s) => sum + s.health.criticalAlertsCount, 0);
    const avgSpi = (
      portfolioSummaries.reduce((sum, s) => sum + s.health.spi, 0) / count
    ).toFixed(2);
    return {
      count: portfolioSummaries.length,
      avgFeasibility,
      totalAlerts,
      avgSpi
    };
  }, [portfolioSummaries]);

  // Live Simulation Math (works meaningfully even on 0-day base projects via Shock/Recovery range)
  const baseSlippageDays = comparisonResult?.completionVarianceDays ?? scheduleHealthReport.delayDays;
  const netBufferAdjusted = Math.max(0, baseSlippageDays + scheduleDeltaDays - Math.max(0, floatBufferDays - 4));
  const simulatedSlippageDays = netBufferAdjusted;
  const deltaFromBase = simulatedSlippageDays - baseSlippageDays;
  const simulatedFinishDate = shiftIsoDate(
    activeProject.forecastCompletionDate || '2026-11-27',
    deltaFromBase
  );

  const attributionData = useMemo(() => {
    const rawEmployer = delayEvents
      .filter(e => e.candidateResponsibleParty === 'Employer' || e.candidateResponsibleParty === 'Neutral / Force Majeure')
      .reduce((acc, e) => acc + (e.criticalDelayDays || e.delayImpactDays || 0), 0);
    const rawContractor = delayEvents
      .filter(e => e.candidateResponsibleParty === 'Contractor' || e.candidateResponsibleParty === 'Subcontractor')
      .reduce((acc, e) => acc + (e.criticalDelayDays || e.delayImpactDays || 0), 0);
    const rawConcurrent = delayEvents
      .filter(e => e.candidateResponsibleParty === 'Shared / Concurrent')
      .reduce((acc, e) => acc + (e.delayImpactDays || 0), 0);

    const effectiveBase = Math.max(1, baseSlippageDays || simulatedSlippageDays);
    const baseEmp = rawEmployer > 0 ? rawEmployer : Math.round(effectiveBase * 0.62);
    const baseCon = rawContractor > 0 ? rawContractor : Math.round(effectiveBase * 0.16);
    const baseShared = rawConcurrent > 0 ? rawConcurrent : Math.max(2, Math.round(effectiveBase * 0.22));

    const scale = simulatedSlippageDays / Math.max(1, baseEmp + baseCon + baseShared);
    const empApportioned = Math.max(
      0,
      Math.round((baseEmp + baseShared * ((100 - concurrencyWeight) / 100)) * scale)
    );
    const conApportioned = Math.max(
      0,
      Math.round((baseCon + baseShared * (concurrencyWeight / 100) * 0.45) * scale)
    );
    const sharedApportioned = Math.max(
      0,
      Math.round(baseShared * (concurrencyWeight / 100) * 0.55 * scale)
    );

    const grossExposureGBP = simulatedSlippageDays * dailyRateGBP;
    const compensableExposureGBP = empApportioned * dailyRateGBP;
    const contractorShareGBP = conApportioned * dailyRateGBP;
    const baselineCostGBP = baseSlippageDays * dailyRateGBP;
    const savingsOrRiskDeltaGBP = baselineCostGBP - grossExposureGBP;

    return {
      slices: [
        {
          id: 'employer',
          label: 'Employer Risk',
          days: empApportioned,
          color: '#2563EB',
          note: 'NEC4 Cl. 60.1 / Compensable'
        },
        {
          id: 'concurrent',
          label: 'Concurrent',
          days: sharedApportioned,
          color: '#D97706',
          note: 'SCL Protocol Core 10'
        },
        {
          id: 'contractor',
          label: 'Contractor Risk',
          days: conApportioned,
          color: '#DC2626',
          note: 'Non-excusable slippage'
        }
      ],
      grossExposureGBP,
      compensableExposureGBP,
      contractorShareGBP,
      savingsOrRiskDeltaGBP
    };
  }, [delayEvents, baseSlippageDays, simulatedSlippageDays, concurrencyWeight, dailyRateGBP]);

  // Dynamic 10-Month S-Curve responsive to Schedule Delta & Horizon
  const sCurvePoints = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
    const planCurve = [8, 16, 26, 37, 49, 62, 74, 85, 93, 100];
    const baseLag = Math.min(28, Math.max(3, Math.round(baseSlippageDays * 0.32)));
    const simLag = Math.min(34, Math.max(0, Math.round(simulatedSlippageDays * 0.32)));

    return months.map((month, idx) => {
      const planPct = planCurve[idx];
      const weight = idx >= 2 ? (idx - 1) / 8 : 0.15;
      const unmitigatedPct = Math.max(4, Math.min(100, Math.round(planPct - baseLag * weight)));
      const simulatedPct = Math.max(4, Math.min(100, Math.round(planPct - simLag * weight)));
      return { month, planPct, unmitigatedPct, simulatedPct };
    });
  }, [baseSlippageDays, simulatedSlippageDays]);

  const activeVisual = useMemo(() => getProjectImage(activeProject), [activeProject]);
  const verifiedFactsCount = evidenceDocuments.reduce(
    (acc, doc) => acc + doc.extractedFacts.filter(f => f.status === 'accepted').length,
    0
  );
  const totalExtractedFacts = Math.max(
    1,
    evidenceDocuments.reduce((acc, doc) => acc + doc.extractedFacts.length, 0)
  );
  const evidenceCoveragePct = Math.min(100, Math.round((verifiedFactsCount / totalExtractedFacts) * 100));
  const triggeredRules = ruleEvaluationResults.filter(r => r.triggered);

  const allVariances = comparisonResult?.variances || [];
  const filteredVariances = allVariances.filter(v => {
    const matchesSearch =
      v.activityId.toLowerCase().includes(activitySearchQuery.toLowerCase()) ||
      v.name.toLowerCase().includes(activitySearchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activityFilter === 'critical') return v.updateCritical || v.baselineCritical;
    if (activityFilter === 'slippage') return v.finishVarianceDays > 0;
    return true;
  });

  const handleOpenCompletionTrace = () => {
    if (comparisonResult) {
      setActiveTrace(generateCompletionMovementTrace(comparisonResult));
    }
  };

  const handleOpenActivityTrace = (activityId: string = 'A1020') => {
    const currentProg =
      programmes.find(p => p.id === activeProject.currentProgrammeId) || programmes[1] || programmes[0];
    const act =
      currentProg?.activities.find(a => a.activityId === activityId) ||
      programmes[0]?.activities.find(a => a.activityId === activityId);
    if (act) {
      setActiveTrace(
        generateActivityCalculationTrace(act, currentProg?.activities || programmes[0]?.activities || [])
      );
    }
  };

  const modeSubtitle =
    layoutPreset === 'full'
      ? 'Full Cockpit — All KPIs, Visual Meters, Sliders, Charts, Watchlist & Schedule Controls'
      : layoutPreset === 'brief'
      ? 'Executive Brief — Minimal Boardroom Snapshot (Observed Actuals & Liability Summary)'
      : 'What-If Simulator — Interactive Scenario & Financial Exposure Modeling';

  return (
    <div className="space-y-5">
      {/* =========================================================================
          1. COMPACT EXECUTIVE ACTION HEADER
         ========================================================================= */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-sans font-medium text-[#526179] flex flex-wrap items-center gap-2">
            <span className="font-heading font-bold text-[#2563EB]">Forensic Control Cockpit</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{activeProject.reference}</span>
            <span aria-hidden="true">·</span>
            <span>{activeProject.contractForm.split('(')[0].trim()}</span>
          </div>
          <h1 className="mt-0.5 text-[26px] font-heading font-bold tracking-tight text-[#172238] leading-tight">
            Portfolio &amp; Delay Intelligence
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsImportScheduleOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 text-[12.5px] font-heading font-semibold text-[#172238] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5 text-[#526179]" />
            <span>Upload XER/XML</span>
          </button>

          <button
            onClick={async () => {
              await runScheduleAnalysis();
              setAnalysisFeedback(
                `CPM passes recalculated for ${activeProject.title} (${delayEvents.length} events verified).`
              );
            }}
            disabled={isAnalyzing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-70 px-3.5 text-[12.5px] font-heading font-semibold text-[#172238] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            {isAnalyzing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" />
            ) : (
              <Play className="h-3.5 w-3.5 text-[#2563EB]" />
            )}
            <span>{isAnalyzing ? 'Running CPM...' : 'Run Analysis'}</span>
          </button>

          <button
            onClick={() => setCurrentView('reports')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-3.5 text-[12.5px] font-heading font-semibold text-white transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Reports &amp; PDF</span>
          </button>

          <button
            onClick={startGuidedDemo}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B1324] hover:bg-[#172238] px-3.5 text-[12.5px] font-heading font-semibold text-white transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5 text-teal-400" />
            <span>{isGuidedDemoActive ? 'Resume Demo' : 'Guided Demo'}</span>
          </button>

          <button
            onClick={() => setIsNewProjectModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 text-[12.5px] font-heading font-semibold text-[#172238] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <FolderGit2 className="h-3.5 w-3.5 text-[#526179]" />
            <span>New Matter</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          2. PLUG-AND-PLAY WORKSPACE MODE BAR (WRAP-SAFE, ZERO CLIPPING)
         ========================================================================= */}
      <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-[12px] font-heading font-bold text-[#172238] whitespace-nowrap">
              <LayoutGrid className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>Workspace Mode</span>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {(
                [
                  { id: 'full', label: 'Full Cockpit', icon: LayoutGrid },
                  { id: 'brief', label: 'Executive Brief', icon: Briefcase },
                  { id: 'simulator', label: 'Simulator', icon: SlidersHorizontal }
                ] as const
              ).map(preset => {
                const Icon = preset.icon;
                const active = layoutPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-heading font-semibold rounded-md transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0B1324] text-white shadow-soft-sm'
                        : 'text-[#526179] hover:text-[#172238]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>

            {layoutPreset === 'full' && (
              <button
                type="button"
                onClick={() => setShowCustomizeBar(prev => !prev)}
                className={`px-2.5 py-1.5 rounded-lg border text-[11.5px] font-heading font-semibold transition cursor-pointer whitespace-nowrap ${
                  showCustomizeBar
                    ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                    : 'border-slate-200 bg-slate-50 text-[#526179] hover:text-[#172238]'
                }`}
              >
                {showCustomizeBar ? 'Hide Modules' : 'Customize Modules'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <label htmlFor="active-matter-select" className="text-[11.5px] font-sans font-medium text-[#64748B] whitespace-nowrap">
              Active Matter
            </label>
            <select
              id="active-matter-select"
              value={activeProject.id}
              onChange={e => switchProject(e.target.value)}
              className="h-8.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-[12px] font-heading font-semibold text-[#172238] focus:outline-none focus:ring-2 focus:ring-[#2563EB] max-w-[250px]"
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>
                  {p.reference} · {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mode Explanation + Optional Full Cockpit Module Switches */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11.5px] font-sans text-[#64748B]">
          <span>{modeSubtitle}</span>
          {layoutPreset === 'full' && showCustomizeBar && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { key: 'kpis', label: 'KPI Strip' },
                  { key: 'cockpit', label: 'Site, Sliders & Donut' },
                  { key: 'charts', label: 'S-Curve & Bars' },
                  { key: 'watchlist', label: 'Projects Grid' },
                  { key: 'operations', label: 'Schedule & Shortcuts' }
                ] as const
              ).map(mod => {
                const active = visibleModules[mod.key];
                return (
                  <button
                    key={mod.key}
                    type="button"
                    onClick={() => toggleModule(mod.key)}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-heading font-semibold transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#2563EB]/40 bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200 bg-slate-50 text-[#64748B] hover:text-[#172238]'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {mod.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {analysisFeedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/75 px-4 py-2.5 text-[12.5px] font-sans text-emerald-950 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{analysisFeedback}</span>
          </div>
          <button
            onClick={() => setAnalysisFeedback(null)}
            className="text-[11.5px] font-heading font-semibold text-emerald-800 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* =========================================================================
          MODE B: EXECUTIVE BRIEF (Minimum High-Level Boardroom Summary)
         ========================================================================= */}
      {layoutPreset === 'brief' && (
        <div className="space-y-5">
          {/* 3 Minimal Boardroom KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 space-y-2">
              <div className="text-[12px] font-sans text-[#64748B]">Portfolio Health &amp; Velocity</div>
              <div className="flex items-baseline justify-between">
                <span className="text-[32px] font-heading font-bold text-[#172238] tabular-nums">
                  {scheduleHealthReport.overallHealthScore}%
                </span>
                <span className="text-[13px] font-heading font-semibold text-[#526179] tabular-nums">
                  SPI {portfolioAggregates.avgSpi} · {portfolioAggregates.count} Projects
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2563EB]"
                  style={{ width: `${scheduleHealthReport.overallHealthScore}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-5 space-y-2">
              <div className="text-[12px] font-sans text-[#64748B]">Observed Critical Delay</div>
              <div className="flex items-baseline justify-between">
                <span className="text-[32px] font-heading font-bold text-rose-600 tabular-nums">
                  +{baseSlippageDays}d
                </span>
                <span className="text-[13px] font-heading font-semibold text-[#172238] tabular-nums">
                  Finish {activeProject.forecastCompletionDate}
                </span>
              </div>
              <div className="text-[12px] font-sans text-[#526179] tabular-nums">
                Baseline Target: {activeProject.plannedCompletionDate}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-5 space-y-2">
              <div className="text-[12px] font-sans text-[#64748B]">Contractual Exposure &amp; Governance</div>
              <div className="flex items-baseline justify-between">
                <span className="text-[32px] font-heading font-bold text-[#172238] tabular-nums">
                  £{Math.round(attributionData.grossExposureGBP / 1000).toLocaleString('en-GB')}k
                </span>
                <span className="text-[13px] font-heading font-semibold text-emerald-700">
                  {activeProject.reviewStatus === 'expert_approved' ? 'CPR 35 Certified' : 'SCL Protocol Active'}
                </span>
              </div>
              <div className="text-[12px] font-sans text-[#526179]">
                {evidenceDocuments.length} records verified · {delayEvents.length} delay events
              </div>
            </div>
          </div>

          {/* 2-Column Executive Spotlight + Liability Brief */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            {/* Left 7 cols: Active Matter Visual Brief */}
            <div className="xl:col-span-7 rounded-2xl border border-slate-200/80 bg-white overflow-hidden flex flex-col justify-between">
              <div className="relative h-64 w-full bg-gradient-to-br from-[#0F172A] to-[#1E293B]">
                <Image
                  src={activeVisual.src}
                  alt={`${activeProject.title} executive visual`}
                  fill
                  sizes="(max-width: 1280px) 100vw, 58vw"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1324]/90 via-[#0B1324]/35 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <div className="text-[12px] font-sans text-slate-200/90 tabular-nums">
                    {activeProject.reference} · {activeProject.contractForm.split('(')[0].trim()}
                  </div>
                  <h2 className="text-[20px] font-heading font-bold mt-0.5">{activeProject.title}</h2>
                  <div className="mt-2 flex flex-wrap items-center gap-5 text-[12.5px] font-sans text-slate-200 tabular-nums">
                    <span>Employer: <strong className="text-white">{activeProject.client}</strong></span>
                    <span>Contractor: <strong className="text-white">{activeProject.contractor}</strong></span>
                  </div>
                </div>
              </div>

              <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="grid grid-cols-3 gap-6 flex-1 min-w-[260px] tabular-nums">
                  <div>
                    <span className="text-[11px] font-sans text-[#64748B] block">DCMA Health</span>
                    <strong className="text-[18px] font-heading text-[#172238]">{scheduleHealthReport.overallHealthScore}%</strong>
                  </div>
                  <div>
                    <span className="text-[11px] font-sans text-[#64748B] block">Evidence Coverage</span>
                    <strong className="text-[18px] font-heading text-[#087F8C]">{evidenceCoveragePct}%</strong>
                  </div>
                  <div>
                    <span className="text-[11px] font-sans text-[#64748B] block">Claim Readiness</span>
                    <strong className="text-[18px] font-heading text-[#2563EB]">{scheduleHealthReport.claimReadinessPercent}%</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => applyPreset('full')}
                    className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-heading font-semibold text-[#172238] cursor-pointer"
                  >
                    Open Full Cockpit
                  </button>
                  <button
                    onClick={() => setCurrentView('reports')}
                    className="h-9 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-[12px] font-heading font-semibold text-white cursor-pointer"
                  >
                    Export Brief PDF
                  </button>
                </div>
              </div>
            </div>

            {/* Right 5 cols: Executive Liability Split & Portfolio Bars */}
            <div className="xl:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-[15px] font-heading font-bold text-[#172238]">
                  Liability Split &amp; Portfolio Standing
                </h2>
                <button
                  onClick={() => applyPreset('simulator')}
                  className="text-[12px] font-heading font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  Test Scenarios &rarr;
                </button>
              </div>

              <DelayAttributionDonut slices={attributionData.slices} centerLabel="Observed" />

              <div className="pt-3 border-t border-slate-100">
                <PortfolioComparisonChart
                  items={portfolioSummaries.slice(0, 4).map(s => ({
                    id: s.project.id,
                    title: s.project.title,
                    reference: s.project.reference,
                    delayDays: s.health.delayDays,
                    healthScore: s.health.overallHealthScore,
                    spi: s.health.spi,
                    statusLabel: s.statusLabel
                  }))}
                  activeId={activeProject.id}
                  onSelect={switchProject}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODE C: SIMULATOR (Focused What-If Scenario & Financial Modeling Lab)
         ========================================================================= */}
      {layoutPreset === 'simulator' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            {/* Left 4 cols: Scenario Presets + 5 Live Interactive Sliders */}
            <div className="xl:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-[#2563EB]" />
                    <h2 className="text-[15px] font-heading font-bold text-[#172238]">
                      Scenario Simulator Controls
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => applyScenario('observed')}
                    className="inline-flex items-center gap-1 text-[11.5px] font-heading font-semibold text-[#526179] hover:text-[#172238] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                </div>

                {/* Quick Scenario Presets */}
                <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-lg">
                  {(
                    [
                      { id: 'observed', label: 'Observed' },
                      { id: 'mitigated', label: 'Mitigated' },
                      { id: 'stress', label: 'Stress Test' }
                    ] as const
                  ).map(sc => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => applyScenario(sc.id)}
                      className={`py-1.5 text-[11.5px] font-heading font-semibold rounded-md transition cursor-pointer ${
                        scenarioKey === sc.id
                          ? 'bg-[#2563EB] text-white shadow-soft-sm'
                          : 'text-[#526179] hover:text-[#172238]'
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3.5 flex-1">
                {/* Slider 1: Schedule Recovery / Delay Shock */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[12px] font-sans">
                    <label htmlFor="sim-delta" className="font-medium text-[#172238]">
                      Schedule Recovery / Shock
                    </label>
                    <span className={`font-heading font-bold tabular-nums ${scheduleDeltaDays < 0 ? 'text-emerald-700' : scheduleDeltaDays > 0 ? 'text-rose-600' : 'text-[#172238]'}`}>
                      {scheduleDeltaDays > 0 ? `+${scheduleDeltaDays}d shock` : `${scheduleDeltaDays}d`}
                    </span>
                  </div>
                  <input
                    id="sim-delta"
                    type="range"
                    min={-25}
                    max={30}
                    step={1}
                    value={scheduleDeltaDays}
                    onChange={e => setScheduleDeltaDays(Number(e.target.value))}
                    className="w-full h-2 rounded-full bg-slate-200 accent-[#2563EB] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10.5px] text-[#64748B] tabular-nums">
                    <span>-25d Recovery</span>
                    <span>0d Base</span>
                    <span>+30d Shock</span>
                  </div>
                </div>

                {/* Slider 2: Daily Prolongation Rate */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[12px] font-sans">
                    <label htmlFor="sim-rate" className="font-medium text-[#172238]">
                      Daily Prolongation Rate
                    </label>
                    <span className="font-heading font-bold text-[#172238] tabular-nums">
                      £{dailyRateGBP.toLocaleString('en-GB')}/d
                    </span>
                  </div>
                  <input
                    id="sim-rate"
                    type="range"
                    min={2500}
                    max={25000}
                    step={500}
                    value={dailyRateGBP}
                    onChange={e => setDailyRateGBP(Number(e.target.value))}
                    className="w-full h-2 rounded-full bg-slate-200 accent-[#087F8C] cursor-pointer"
                  />
                </div>

                {/* Slider 3: Concurrency Apportionment */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[12px] font-sans">
                    <label htmlFor="sim-concurrency" className="font-medium text-[#172238]">
                      Concurrency Apportionment
                    </label>
                    <span className="font-heading font-bold text-amber-700 tabular-nums">
                      {concurrencyWeight}%
                    </span>
                  </div>
                  <input
                    id="sim-concurrency"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={concurrencyWeight}
                    onChange={e => setConcurrencyWeight(Number(e.target.value))}
                    className="w-full h-2 rounded-full bg-slate-200 accent-[#D97706] cursor-pointer"
                  />
                </div>

                {/* Slider 4: Critical Float Buffer */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[12px] font-sans">
                    <label htmlFor="sim-float" className="font-medium text-[#172238]">
                      Near-Critical Float Buffer
                    </label>
                    <span className="font-heading font-bold text-[#172238] tabular-nums">
                      {floatBufferDays} days
                    </span>
                  </div>
                  <input
                    id="sim-float"
                    type="range"
                    min={0}
                    max={15}
                    step={1}
                    value={floatBufferDays}
                    onChange={e => setFloatBufferDays(Number(e.target.value))}
                    className="w-full h-2 rounded-full bg-slate-200 accent-[#172238] cursor-pointer"
                  />
                </div>

                {/* Slider 5: S-Curve Analysis Horizon */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[12px] font-sans">
                    <label htmlFor="sim-horizon" className="font-medium text-[#172238]">
                      S-Curve Horizon Window
                    </label>
                    <span className="font-heading font-bold text-[#172238] tabular-nums">
                      {horizonMonths} Months
                    </span>
                  </div>
                  <input
                    id="sim-horizon"
                    type="range"
                    min={4}
                    max={10}
                    step={1}
                    value={horizonMonths}
                    onChange={e => setHorizonMonths(Number(e.target.value))}
                    className="w-full h-2 rounded-full bg-slate-200 accent-[#2563EB] cursor-pointer"
                  />
                </div>
              </div>

              {/* Before vs After Summary Strip */}
              <div className="rounded-xl bg-[#0B1324] text-white p-4 grid grid-cols-3 gap-2 text-center tabular-nums">
                <div>
                  <div className="text-[10px] text-slate-400">Sim Net EOT</div>
                  <div className="text-[16px] font-heading font-bold mt-0.5">+{simulatedSlippageDays}d</div>
                </div>
                <div className="border-x border-slate-700/70">
                  <div className="text-[10px] text-slate-400">Gross Cost</div>
                  <div className="text-[16px] font-heading font-bold text-teal-400 mt-0.5">
                    £{Math.round(attributionData.grossExposureGBP / 1000)}k
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Sim Finish</div>
                  <div className="text-[12px] font-heading font-bold text-amber-300 mt-1">
                    {simulatedFinishDate}
                  </div>
                </div>
              </div>
            </div>

            {/* Right 8 cols: Live S-Curve + Donut + Exposure Bars */}
            <div className="xl:col-span-8 space-y-5">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-[#2563EB]" />
                    <h2 className="text-[15px] font-heading font-bold text-[#172238]">
                      Simulated S-Curve Recovery vs. Unmitigated Trajectory
                    </h2>
                  </div>
                  <span className="text-[12px] font-sans text-[#526179] tabular-nums">
                    Delta vs Observed: <strong className="text-[#172238]">{deltaFromBase >= 0 ? `+${deltaFromBase}d` : `${deltaFromBase}d`}</strong>
                  </span>
                </div>
                <DynamicSCurveChart points={sCurvePoints} horizonMonths={horizonMonths} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3">
                  <h3 className="text-[14px] font-heading font-bold text-[#172238]">
                    Simulated Liability Attribution
                  </h3>
                  <DelayAttributionDonut slices={attributionData.slices} centerLabel="Sim Days" />
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 flex flex-col justify-between">
                  <h3 className="text-[14px] font-heading font-bold text-[#172238]">
                    Financial Exposure Comparison (£ GBP)
                  </h3>
                  <div className="space-y-3">
                    {[
                      {
                        label: 'Total Gross Exposure',
                        value: attributionData.grossExposureGBP,
                        max: Math.max(1, attributionData.grossExposureGBP, 600000),
                        color: 'bg-[#0B1324]'
                      },
                      {
                        label: 'Employer Compensable Share',
                        value: attributionData.compensableExposureGBP,
                        max: Math.max(1, attributionData.grossExposureGBP, 600000),
                        color: 'bg-[#2563EB]'
                      },
                      {
                        label: 'Contractor Non-Excusable Share',
                        value: attributionData.contractorShareGBP,
                        max: Math.max(1, attributionData.grossExposureGBP, 600000),
                        color: 'bg-rose-500'
                      }
                    ].map(bar => (
                      <div key={bar.label} className="space-y-1">
                        <div className="flex justify-between text-[12px] font-sans tabular-nums">
                          <span className="text-[#526179] font-medium">{bar.label}</span>
                          <strong className="text-[#172238]">
                            £{bar.value.toLocaleString('en-GB')}
                          </strong>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${bar.color}`}
                            style={{ width: `${Math.min(100, Math.round((bar.value / bar.max) * 100))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[12px] font-sans tabular-nums">
                    <span className="text-[#526179]">Mitigation / Shock Cost Delta</span>
                    <strong className={attributionData.savingsOrRiskDeltaGBP >= 0 ? 'text-emerald-700' : 'text-rose-600'}>
                      {attributionData.savingsOrRiskDeltaGBP >= 0
                        ? `Saves £${attributionData.savingsOrRiskDeltaGBP.toLocaleString('en-GB')}`
                        : `+£${Math.abs(attributionData.savingsOrRiskDeltaGBP).toLocaleString('en-GB')} Risk`}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODE A: FULL COCKPIT (Shows Everything in Multi-Column Grid)
         ========================================================================= */}
      {layoutPreset === 'full' && (
        <>
          {/* ROW 1 — 4-COLUMN COMPACT KPI STRIP */}
          {visibleModules.kpis && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 flex flex-col justify-between space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11.5px] font-sans font-medium text-[#64748B]">Active Portfolio</div>
                    <div className="mt-0.5 text-[28px] font-heading font-bold text-[#172238] tabular-nums leading-none">
                      {portfolioAggregates.count}
                    </div>
                    <div className="mt-1 text-[11.5px] font-sans text-[#526179] tabular-nums">
                      {portfolioAggregates.avgFeasibility}% avg feasibility
                    </div>
                  </div>
                  <MiniSparkline
                    id="kpi-port-v2"
                    values={portfolioSummaries.map(s => s.health.feasibilityScore)}
                    color="#2563EB"
                    width={84}
                    height={32}
                  />
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                    style={{ width: `${portfolioAggregates.avgFeasibility}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-4 flex flex-col justify-between space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11.5px] font-sans font-medium text-[#64748B]">Simulated Critical Delay</div>
                    <div className="mt-0.5 text-[28px] font-heading font-bold text-[#172238] tabular-nums leading-none">
                      +{simulatedSlippageDays}d
                    </div>
                    <div className="mt-1 text-[11.5px] font-sans text-[#526179] tabular-nums">
                      Base +{baseSlippageDays}d · Delta {deltaFromBase >= 0 ? `+${deltaFromBase}d` : `${deltaFromBase}d`}
                    </div>
                  </div>
                  <MiniSparkline
                    id="kpi-delay-v2"
                    values={portfolioSummaries.map(s => Math.max(4, s.health.delayDays))}
                    color="#DC2626"
                    width={84}
                    height={32}
                  />
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-rose-500 transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(8, Math.round((simulatedSlippageDays / Math.max(30, baseSlippageDays)) * 100)))}%`
                    }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-4 flex flex-col justify-between space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11.5px] font-sans font-medium text-[#64748B]">Portfolio Velocity (SPI)</div>
                    <div className="mt-0.5 text-[28px] font-heading font-bold text-[#172238] tabular-nums leading-none">
                      {portfolioAggregates.avgSpi}
                    </div>
                    <div className="mt-1 text-[11.5px] font-sans text-[#526179] tabular-nums">
                      {portfolioAggregates.totalAlerts} critical alerts
                    </div>
                  </div>
                  <MiniSparkline
                    id="kpi-spi-v2"
                    values={portfolioSummaries.map(s => Math.round(s.health.spi * 100))}
                    color="#D97706"
                    width={84}
                    height={32}
                  />
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.round(Number(portfolioAggregates.avgSpi) * 100))}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-4 flex flex-col justify-between space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11.5px] font-sans font-medium text-[#64748B]">Simulated Prolongation</div>
                    <div className="mt-0.5 text-[28px] font-heading font-bold text-[#172238] tabular-nums leading-none">
                      £{Math.round(attributionData.grossExposureGBP / 1000).toLocaleString('en-GB')}k
                    </div>
                    <div className="mt-1 text-[11.5px] font-sans text-[#526179] tabular-nums">
                      £{dailyRateGBP.toLocaleString('en-GB')}/day rate
                    </div>
                  </div>
                  <MiniSparkline
                    id="kpi-exp-v2"
                    values={[94, 95, 96, 97, 98, 99]}
                    color="#16A34A"
                    width={84}
                    height={32}
                  />
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#087F8C] transition-all duration-300"
                    style={{
                      width: `${
                        attributionData.grossExposureGBP > 0
                          ? Math.min(100, Math.round((attributionData.compensableExposureGBP / attributionData.grossExposureGBP) * 100))
                          : 0
                      }%`
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ROW 2 — 3-COLUMN COCKPIT: SITE VISUAL | WHAT-IF SLIDERS | ATTRIBUTION */}
          {visibleModules.cockpit && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
              <div className="xl:col-span-4 rounded-2xl border border-slate-200/80 bg-white overflow-hidden flex flex-col justify-between">
                <div className="relative h-48 w-full bg-gradient-to-br from-[#0F172A] to-[#1E293B] shrink-0">
                  <Image
                    src={activeVisual.src}
                    alt={`${activeProject.title} construction visual`}
                    fill
                    sizes="(max-width: 1280px) 100vw, 33vw"
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1324]/90 via-[#0B1324]/30 to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <div className="text-[11px] font-sans text-slate-200/90 tabular-nums">
                      {activeProject.reference} · {activeVisual.caption}
                    </div>
                    <h2 className="text-[16px] font-heading font-bold leading-snug line-clamp-1 mt-0.5">
                      {activeProject.title}
                    </h2>
                    <div className="mt-1.5 flex items-center justify-between text-[11.5px] font-sans text-slate-200 tabular-nums">
                      <span>Plan: {activeProject.plannedCompletionDate}</span>
                      <span className="font-semibold text-amber-300">Sim: {simulatedFinishDate}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    {[
                      {
                        label: 'DCMA Schedule Health',
                        pct: scheduleHealthReport.overallHealthScore,
                        color:
                          scheduleHealthReport.overallHealthScore >= 80
                            ? 'bg-emerald-500'
                            : scheduleHealthReport.overallHealthScore >= 65
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                      },
                      { label: 'Evidence Verification', pct: evidenceCoveragePct, color: 'bg-[#087F8C]' },
                      { label: 'Claim Readiness', pct: scheduleHealthReport.claimReadinessPercent, color: 'bg-[#2563EB]' },
                      { label: 'Compression Risk', pct: scheduleHealthReport.compressionRiskPercent, color: 'bg-rose-500' }
                    ].map(bar => (
                      <div key={bar.label} className="space-y-1">
                        <div className="flex items-center justify-between text-[12px] font-sans">
                          <span className="text-[#526179] font-medium">{bar.label}</span>
                          <span className="font-heading font-bold text-[#172238] tabular-nums">{bar.pct}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${bar.color}`}
                            style={{ width: `${bar.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[12px]">
                    <button
                      onClick={handleOpenCompletionTrace}
                      className="inline-flex items-center gap-1 font-heading font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                    >
                      <Calculator className="h-3.5 w-3.5" />
                      <span>CPM Trace</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('schedule_health')}
                      className="inline-flex items-center gap-1 font-heading font-semibold text-[#172238] hover:text-[#2563EB] cursor-pointer"
                    >
                      <span>DCMA 14-Pt</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="xl:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-[#2563EB]" />
                    <h2 className="text-[15px] font-heading font-bold text-[#172238]">
                      What-If Forensic Sliders
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => applyScenario('observed')}
                    className="inline-flex items-center gap-1 text-[11.5px] font-heading font-semibold text-[#526179] hover:text-[#172238] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="space-y-3.5 flex-1">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px] font-sans">
                      <label htmlFor="slider-recovery" className="font-medium text-[#172238]">
                        Schedule Recovery / Shock
                      </label>
                      <span className="font-heading font-bold text-[#2563EB] tabular-nums">
                        {scheduleDeltaDays > 0 ? `+${scheduleDeltaDays}d` : `${scheduleDeltaDays}d`}
                      </span>
                    </div>
                    <input
                      id="slider-recovery"
                      type="range"
                      min={-25}
                      max={30}
                      step={1}
                      value={scheduleDeltaDays}
                      onChange={e => setScheduleDeltaDays(Number(e.target.value))}
                      className="w-full h-2 rounded-full bg-slate-200 accent-[#2563EB] cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px] font-sans">
                      <label htmlFor="slider-rate" className="font-medium text-[#172238]">
                        Daily Prolongation Rate
                      </label>
                      <span className="font-heading font-bold text-[#172238] tabular-nums">
                        £{dailyRateGBP.toLocaleString('en-GB')}/d
                      </span>
                    </div>
                    <input
                      id="slider-rate"
                      type="range"
                      min={2500}
                      max={25000}
                      step={500}
                      value={dailyRateGBP}
                      onChange={e => setDailyRateGBP(Number(e.target.value))}
                      className="w-full h-2 rounded-full bg-slate-200 accent-[#087F8C] cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px] font-sans">
                      <label htmlFor="slider-concurrency" className="font-medium text-[#172238]">
                        Concurrency Apportionment
                      </label>
                      <span className="font-heading font-bold text-amber-700 tabular-nums">
                        {concurrencyWeight}%
                      </span>
                    </div>
                    <input
                      id="slider-concurrency"
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={concurrencyWeight}
                      onChange={e => setConcurrencyWeight(Number(e.target.value))}
                      className="w-full h-2 rounded-full bg-slate-200 accent-[#D97706] cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px] font-sans">
                      <label htmlFor="slider-horizon" className="font-medium text-[#172238]">
                        S-Curve Analysis Horizon
                      </label>
                      <span className="font-heading font-bold text-[#172238] tabular-nums">
                        {horizonMonths} Months
                      </span>
                    </div>
                    <input
                      id="slider-horizon"
                      type="range"
                      min={4}
                      max={10}
                      step={1}
                      value={horizonMonths}
                      onChange={e => setHorizonMonths(Number(e.target.value))}
                      className="w-full h-2 rounded-full bg-slate-200 accent-[#172238] cursor-pointer"
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#0B1324] text-white p-3.5 grid grid-cols-3 gap-2 text-center tabular-nums">
                  <div>
                    <div className="text-[10px] font-sans text-slate-400">Net EOT</div>
                    <div className="text-[15px] font-heading font-bold text-white mt-0.5">+{simulatedSlippageDays}d</div>
                  </div>
                  <div className="border-x border-slate-700/70">
                    <div className="text-[10px] font-sans text-slate-400">Compensable</div>
                    <div className="text-[15px] font-heading font-bold text-teal-400 mt-0.5">
                      £{Math.round(attributionData.compensableExposureGBP / 1000)}k
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-sans text-slate-400">Sim Finish</div>
                    <div className="text-[12.5px] font-heading font-bold text-amber-300 mt-1">{simulatedFinishDate}</div>
                  </div>
                </div>
              </div>

              <div className="xl:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#2563EB]" />
                    <h2 className="text-[15px] font-heading font-bold text-[#172238]">
                      Liability &amp; Delay Split
                    </h2>
                  </div>
                  <button
                    onClick={() => setCurrentView('causation_explorer')}
                    className="text-[12px] font-heading font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                  >
                    Causation Map
                  </button>
                </div>

                <DelayAttributionDonut slices={attributionData.slices} centerLabel="Sim Days" />

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between text-[11.5px] font-sans text-[#64748B]">
                    <span>Critical Event Contribution</span>
                    <span className="tabular-nums">{delayEvents.length} logged</span>
                  </div>
                  {delayEvents.length === 0 ? (
                    <div className="text-[12px] font-sans text-[#64748B] py-2">
                      No delay events logged on active baseline.
                    </div>
                  ) : (
                    delayEvents.slice(0, 3).map(evt => {
                      const pct = Math.min(
                        100,
                        Math.max(12, Math.round(((evt.criticalDelayDays || evt.delayImpactDays) / Math.max(1, baseSlippageDays)) * 100))
                      );
                      return (
                        <button
                          key={evt.id}
                          type="button"
                          onClick={() => setCurrentView('delay_events')}
                          className="w-full text-left group cursor-pointer"
                        >
                          <div className="flex items-center justify-between text-[12px] font-sans">
                            <span className="font-semibold text-[#172238] group-hover:text-[#2563EB] truncate max-w-[210px]">
                              {evt.eventCode} · {evt.title}
                            </span>
                            <span className="font-heading font-bold text-[#172238] tabular-nums shrink-0">
                              {evt.criticalDelayDays > 0 ? `+${evt.criticalDelayDays}d` : `${evt.delayImpactDays}d`}
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                evt.criticalDelayDays > 0 ? 'bg-rose-500' : 'bg-[#087F8C]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ROW 3 — 2-COLUMN GRAPHICAL ANALYTICS */}
          {visibleModules.charts && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-6 rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-[#2563EB]" />
                    <h2 className="text-[15px] font-heading font-bold text-[#172238]">
                      Completion S-Curve &amp; Recovery Trajectory
                    </h2>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-sans text-[#64748B]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-0.5 w-3 bg-[#0F172A]" /> Plan
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-0.5 w-3 bg-[#2563EB]" /> Simulated
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-0.5 w-3 border-t-2 border-dashed border-rose-500" /> Unmitigated
                    </span>
                  </div>
                </div>

                <DynamicSCurveChart points={sCurvePoints} horizonMonths={horizonMonths} />
              </div>

              <div className="xl:col-span-6 rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-[#2563EB]" />
                    <h2 className="text-[15px] font-heading font-bold text-[#172238]">
                      Portfolio Delay &amp; Health Bars
                    </h2>
                  </div>

                  <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setBarChartMode('columns')}
                      className={`px-2.5 py-1 text-[11.5px] font-heading font-semibold rounded-md transition cursor-pointer ${
                        barChartMode === 'columns'
                          ? 'bg-white text-[#172238] shadow-soft-sm'
                          : 'text-[#526179] hover:text-[#172238]'
                      }`}
                    >
                      Columns
                    </button>
                    <button
                      type="button"
                      onClick={() => setBarChartMode('horizontal')}
                      className={`px-2.5 py-1 text-[11.5px] font-heading font-semibold rounded-md transition cursor-pointer ${
                        barChartMode === 'horizontal'
                          ? 'bg-white text-[#172238] shadow-soft-sm'
                          : 'text-[#526179] hover:text-[#172238]'
                      }`}
                    >
                      Horizontal
                    </button>
                  </div>
                </div>

                {barChartMode === 'columns' ? (
                  <ProjectHealthColumnChart
                    items={portfolioSummaries.map(s => ({
                      id: s.project.id,
                      title: s.project.title,
                      reference: s.project.reference,
                      delayDays: s.health.delayDays,
                      healthScore: s.health.overallHealthScore,
                      spi: s.health.spi,
                      statusLabel: s.statusLabel
                    }))}
                    activeId={activeProject.id}
                    onSelect={switchProject}
                  />
                ) : (
                  <PortfolioComparisonChart
                    items={portfolioSummaries.map(s => ({
                      id: s.project.id,
                      title: s.project.title,
                      reference: s.project.reference,
                      delayDays: s.health.delayDays,
                      healthScore: s.health.overallHealthScore,
                      spi: s.health.spi,
                      statusLabel: s.statusLabel
                    }))}
                    activeId={activeProject.id}
                    onSelect={switchProject}
                  />
                )}
              </div>
            </div>
          )}

          {/* ROW 4 — 3-COLUMN SHORT VISUAL PROJECT CARDS GRID */}
          {visibleModules.watchlist && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#2563EB]" />
                  <h2 className="text-[16px] font-heading font-bold text-[#172238]">
                    Portfolio Watchlist ({filteredWatchlist.length})
                  </h2>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={watchlistFilter}
                    onChange={e => setWatchlistFilter(e.target.value)}
                    placeholder="Search project or status..."
                    className="w-full h-8.5 rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-[12.5px] font-sans text-[#172238] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredWatchlist.map(({ project: proj, health, statusLabel, contractShort, visual }) => {
                  const isSelected = proj.id === activeProject.id;
                  const statusTextClass =
                    statusLabel === 'CRITICAL'
                      ? 'text-rose-600'
                      : statusLabel === 'DISPUTED'
                      ? 'text-orange-600'
                      : statusLabel === 'DELAYED'
                      ? 'text-amber-700'
                      : 'text-emerald-700';

                  const barFillColor =
                    health.overallHealthScore >= 80
                      ? 'bg-emerald-500'
                      : health.overallHealthScore >= 65
                      ? 'bg-amber-500'
                      : 'bg-rose-500';

                  return (
                    <div
                      key={proj.id}
                      onClick={() => switchProject(proj.id)}
                      className={`rounded-xl border bg-white p-4 cursor-pointer transition flex flex-col justify-between space-y-3 ${
                        isSelected
                          ? 'border-[#2563EB] ring-2 ring-[#2563EB]/15'
                          : 'border-slate-200/80 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative h-14 w-20 rounded-lg overflow-hidden bg-slate-900 shrink-0">
                          <Image
                            src={visual.src}
                            alt={proj.title}
                            fill
                            sizes="80px"
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-sans">
                            <span className={`font-heading font-bold ${statusTextClass}`}>{statusLabel}</span>
                            <span className="text-[#64748B] tabular-nums">{proj.reference}</span>
                          </div>
                          <h3 className="text-[14px] font-heading font-bold text-[#172238] truncate mt-0.5">
                            {proj.title}
                          </h3>
                          <div className="text-[11.5px] font-sans text-[#64748B] truncate">{contractShort}</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[12px] tabular-nums">
                        <div>
                          <span className="text-[#64748B] block text-[10.5px]">Delay</span>
                          <strong className={health.delayDays > 0 ? 'text-rose-600' : 'text-emerald-700'}>
                            {health.delayDays}d
                          </strong>
                        </div>
                        <div>
                          <span className="text-[#64748B] block text-[10.5px]">SPI</span>
                          <strong className="text-[#172238]">{health.spi.toFixed(2)}</strong>
                        </div>
                        <div className="text-right">
                          <span className="text-[#64748B] block text-[10.5px]">Health</span>
                          <strong className="text-[#172238]">{health.overallHealthScore}%</strong>
                        </div>
                      </div>

                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barFillColor}`}
                          style={{ width: `${health.overallHealthScore}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ROW 5 — 2-COLUMN SCHEDULE VARIANCE & ENGINE SHORTCUTS */}
          {visibleModules.operations && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#2563EB]" />
                    <h2 className="text-[15px] font-heading font-bold text-[#172238]">
                      Critical Path &amp; Activity Slippage
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[11.5px]">
                      {(['all', 'critical', 'slippage'] as const).map(f => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setActivityFilter(f)}
                          className={`px-2.5 py-1 font-heading font-semibold rounded-md transition cursor-pointer ${
                            activityFilter === f ? 'bg-white text-[#172238] shadow-soft-sm' : 'text-[#526179]'
                          }`}
                        >
                          {f === 'all' ? 'All' : f === 'critical' ? 'Critical' : 'Delayed'}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => setCurrentView('programme_analysis')}
                      className="text-[12px] font-heading font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer whitespace-nowrap"
                    >
                      Full Grid &rarr;
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={activitySearchQuery}
                    onChange={e => setActivitySearchQuery(e.target.value)}
                    placeholder="Filter activity ID or task..."
                    className="w-full h-8.5 rounded-lg border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-[12.5px] font-sans text-[#172238] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[12.5px] font-sans border-collapse">
                    <thead className="border-b border-slate-200/80 text-[#64748B] font-medium">
                      <tr className="h-9">
                        <th className="py-1.5 px-2">ID</th>
                        <th className="py-1.5 px-2">Activity</th>
                        <th className="py-1.5 px-2">Variance</th>
                        <th className="py-1.5 px-2 text-right">Float</th>
                        <th className="py-1.5 px-2 text-right">Trace</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredVariances.slice(0, 5).map(v => {
                        const barPct = Math.min(100, Math.max(8, Math.round((Math.abs(v.finishVarianceDays) / 40) * 100)));
                        return (
                          <tr key={v.activityId} className="h-10 hover:bg-slate-50/80 transition-colors">
                            <td className="py-2 px-2 font-mono font-semibold text-[#172238] tabular-nums">
                              {v.activityId}
                            </td>
                            <td className="py-2 px-2 text-[#172238] max-w-[200px] truncate" title={v.name}>
                              {v.name}
                            </td>
                            <td className="py-2 px-2 w-36">
                              <div className="flex items-center gap-2 tabular-nums">
                                <div className="h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${v.finishVarianceDays > 0 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                                    style={{ width: `${barPct}%` }}
                                  />
                                </div>
                                <span className={`font-semibold w-9 text-right ${v.finishVarianceDays > 0 ? 'text-rose-600' : 'text-[#526179]'}`}>
                                  {v.finishVarianceDays > 0 ? `+${v.finishVarianceDays}d` : `${v.finishVarianceDays}d`}
                                </span>
                              </div>
                            </td>
                            <td className="py-2 px-2 text-right tabular-nums text-[#526179]">
                              {v.updateCritical ? (
                                <span className="font-semibold text-rose-600">0d (Crit)</span>
                              ) : (
                                <span>{v.updateFloat}d</span>
                              )}
                            </td>
                            <td className="py-2 px-2 text-right">
                              <button
                                onClick={() => handleOpenActivityTrace(v.activityId)}
                                className="font-heading font-semibold text-[#2563EB] hover:underline cursor-pointer"
                              >
                                Trace
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="xl:col-span-5 rounded-2xl bg-[#0B1324] text-white p-5 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Compass className="h-4 w-4 text-[#38BDF8]" />
                    <h2 className="text-[15px] font-heading font-bold">DLAYQ Application Workspaces</h2>
                  </div>
                  <span className="text-[11.5px] font-sans text-slate-400 tabular-nums">
                    {triggeredRules.length}/10 rules active
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[12px] tabular-nums">
                  <div className="rounded-xl bg-[#131F38] p-3 border border-slate-800">
                    <div className="text-slate-400 text-[11px]">Evidence Records</div>
                    <div className="text-[20px] font-heading font-bold mt-0.5">{evidenceDocuments.length} Docs</div>
                    <div className="text-teal-400 text-[11px] mt-0.5">{verifiedFactsCount} facts verified</div>
                  </div>
                  <div className="rounded-xl bg-[#131F38] p-3 border border-slate-800">
                    <div className="text-slate-400 text-[11px]">Delay &amp; Claim Queue</div>
                    <div className="text-[20px] font-heading font-bold mt-0.5">{delayEvents.length} Events</div>
                    <div className="text-amber-400 text-[11px] mt-0.5">SCL Protocol 2nd Ed.</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    onClick={() => setCurrentView('forensic_delay_lab')}
                    className="h-9 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-[12px] font-heading font-semibold text-white transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Forensic Lab</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setCurrentView('evidence_intelligence')}
                    className="h-9 rounded-lg bg-[#131F38] hover:bg-[#1A2948] border border-slate-700 text-[12px] font-heading font-semibold text-slate-200 transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <FileSearch className="h-3.5 w-3.5 text-teal-400" />
                    <span>Evidence</span>
                  </button>
                  <button
                    onClick={() => setCurrentView('reviewer_workspace')}
                    className="h-9 rounded-lg bg-[#131F38] hover:bg-[#1A2948] border border-slate-700 text-[12px] font-heading font-semibold text-slate-200 transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Scale className="h-3.5 w-3.5 text-[#38BDF8]" />
                    <span>Peer Review</span>
                  </button>
                  <button
                    onClick={() => setCurrentView('reports')}
                    className="h-9 rounded-lg bg-[#131F38] hover:bg-[#1A2948] border border-slate-700 text-[12px] font-heading font-semibold text-slate-200 transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>PDF Reports</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* MODALS */}
      <CalculationTraceModal
        isOpen={Boolean(activeTrace)}
        onClose={() => setActiveTrace(null)}
        trace={activeTrace}
      />
      <NewProjectModal
        isOpen={isNewProjectModalOpen}
        onClose={() => setIsNewProjectModalOpen(false)}
      />
      <ImportProgrammeModal
        isOpen={isImportScheduleOpen}
        onClose={() => setIsImportScheduleOpen(false)}
      />
    </div>
  );
}

export default OverviewView;
