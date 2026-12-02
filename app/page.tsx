// DLAYQ — Forensic Delay Intelligence Platform
// Main Application Entry Point with Lazy Dashboard Module Loading

'use client';

import React, { useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { DLAYQProvider, useDLAYQ } from '../lib/store/appStore';
import { LandingPage } from '../components/landing/LandingPage';

function WorkspaceLoadingFallback() {
  return (
    <div className="min-h-[320px] flex items-center justify-center text-[13.5px] font-sans text-[#526179]">
      Loading workspace module...
    </div>
  );
}

const AppLayout = dynamic(
  () => import('../components/layout/AppLayout').then(m => m.AppLayout),
  { ssr: false }
);
const OverviewView = dynamic(
  () => import('../components/views/OverviewView').then(m => m.OverviewView),
  { loading: WorkspaceLoadingFallback }
);
const ProjectsView = dynamic(
  () => import('../components/views/ProjectsView').then(m => m.ProjectsView),
  { loading: WorkspaceLoadingFallback }
);
const ProgrammeAnalysisView = dynamic(
  () => import('../components/views/ProgrammeAnalysisView').then(m => m.ProgrammeAnalysisView),
  { loading: WorkspaceLoadingFallback }
);
const ScheduleHealthView = dynamic(
  () => import('../components/views/ScheduleHealthView').then(m => m.ScheduleHealthView),
  { loading: WorkspaceLoadingFallback }
);
const AnalyticsHubView = dynamic(
  () => import('../components/views/AnalyticsHubView').then(m => m.AnalyticsHubView),
  { loading: WorkspaceLoadingFallback }
);
const TimeWindowAnalysisView = dynamic(
  () => import('../components/views/TimeWindowAnalysisView').then(m => m.TimeWindowAnalysisView),
  { loading: WorkspaceLoadingFallback }
);
const ForensicDelayLabView = dynamic(
  () => import('../components/views/ForensicDelayLabView').then(m => m.ForensicDelayLabView),
  { loading: WorkspaceLoadingFallback }
);
const CausationExplorerView = dynamic(
  () => import('../components/views/CausationExplorerView').then(m => m.CausationExplorerView),
  { loading: WorkspaceLoadingFallback }
);
const DelayEventsView = dynamic(
  () => import('../components/views/DelayEventsView').then(m => m.DelayEventsView),
  { loading: WorkspaceLoadingFallback }
);
const EvidenceIntelligenceView = dynamic(
  () => import('../components/views/EvidenceIntelligenceView').then(m => m.EvidenceIntelligenceView),
  { loading: WorkspaceLoadingFallback }
);
const ClaimBuilderView = dynamic(
  () => import('../components/views/ClaimBuilderView').then(m => m.ClaimBuilderView),
  { loading: WorkspaceLoadingFallback }
);
const ForensicRulesView = dynamic(
  () => import('../components/views/ForensicRulesView').then(m => m.ForensicRulesView),
  { loading: WorkspaceLoadingFallback }
);
const MethodologyControlView = dynamic(
  () => import('../components/views/MethodologyControlView').then(m => m.MethodologyControlView),
  { loading: WorkspaceLoadingFallback }
);
const ContractReviewView = dynamic(
  () => import('../components/views/ContractReviewView').then(m => m.ContractReviewView),
  { loading: WorkspaceLoadingFallback }
);
const ReviewerWorkspaceView = dynamic(
  () => import('../components/views/ReviewerWorkspaceView'),
  { loading: WorkspaceLoadingFallback }
);
const ReportsView = dynamic(
  () => import('../components/views/ReportsView').then(m => m.ReportsView),
  { loading: WorkspaceLoadingFallback }
);
const ValidationLabView = dynamic(
  () => import('../components/views/ValidationLabView').then(m => m.ValidationLabView),
  { loading: WorkspaceLoadingFallback }
);
const BenchmarkingView = dynamic(
  () => import('../components/views/BenchmarkingView').then(m => m.BenchmarkingView),
  { loading: WorkspaceLoadingFallback }
);
const CommercialPilotsView = dynamic(
  () => import('../components/views/CommercialPilotsView'),
  { loading: WorkspaceLoadingFallback }
);
const SecurityGovernanceView = dynamic(
  () => import('../components/views/SecurityGovernanceView'),
  { loading: WorkspaceLoadingFallback }
);
const CustomerAcceptanceView = dynamic(
  () => import('../components/views/CustomerAcceptanceView').then(m => m.CustomerAcceptanceView),
  { loading: WorkspaceLoadingFallback }
);
const ProductionHardeningView = dynamic(
  () => import('../components/views/ProductionHardeningView').then(m => m.ProductionHardeningView),
  { loading: WorkspaceLoadingFallback }
);
const AdministrationView = dynamic(
  () => import('../components/views/AdministrationView').then(m => m.AdministrationView),
  { loading: WorkspaceLoadingFallback }
);
const RolesPermissionsView = dynamic(
  () => import('../components/views/RolesPermissionsView').then(m => m.RolesPermissionsView),
  { loading: WorkspaceLoadingFallback }
);

const emptySubscribe = () => () => {};

function WorkspaceRouter() {
  const { currentView } = useDLAYQ();

  switch (currentView) {
    case 'overview':
      return <OverviewView />;
    case 'projects':
      return <ProjectsView />;
    case 'programme_analysis':
      return <ProgrammeAnalysisView />;
    case 'schedule_health':
      return <ScheduleHealthView />;
    case 'analytics_hub':
      return <AnalyticsHubView />;
    case 'time_window_analysis':
      return <TimeWindowAnalysisView />;
    case 'forensic_delay_lab':
      return <ForensicDelayLabView />;
    case 'causation_explorer':
      return <CausationExplorerView />;
    case 'delay_events':
      return <DelayEventsView />;
    case 'evidence_intelligence':
      return <EvidenceIntelligenceView />;
    case 'claim_builder':
      return <ClaimBuilderView />;
    case 'forensic_rules':
      return <ForensicRulesView />;
    case 'methodology_control':
      return <MethodologyControlView />;
    case 'contract_review':
      return <ContractReviewView />;
    case 'reviewer_workspace':
      return <ReviewerWorkspaceView />;
    case 'reports':
      return <ReportsView />;
    case 'validation_lab':
      return <ValidationLabView />;
    case 'benchmarking':
      return <BenchmarkingView />;
    case 'customer_acceptance':
      return <CustomerAcceptanceView />;
    case 'production_hardening':
      return <ProductionHardeningView />;
    case 'commercial_pilots':
      return <CommercialPilotsView key="pilots" initialTab="pilots" />;
    case 'subscriptions':
      return <CommercialPilotsView key="subscriptions" initialTab="subscriptions" />;
    case 'roles_permissions':
      return <RolesPermissionsView />;
    case 'security_governance':
      return <SecurityGovernanceView />;
    case 'administration':
      return <AdministrationView />;
    default:
      return <OverviewView />;
  }
}

function AuthenticatedEntry() {
  const { isAuthenticated } = useDLAYQ();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient || !isAuthenticated) {
    return <LandingPage />;
  }

  return (
    <AppLayout>
      <WorkspaceRouter />
    </AppLayout>
  );
}

export default function HomePage() {
  return (
    <DLAYQProvider>
      <AuthenticatedEntry />
    </DLAYQProvider>
  );
}
