// DLAYQ — Enterprise Vertical Accordion Left Sidebar Navigation
// Conforming to Section 1-8: Complete removal of horizontal submenus, expandable dark left sidebar accordion,
// independent scrolling (1366x768 laptop compliant), and clean single-tier top header.

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import {
  LayoutDashboard,
  FolderGit2,
  GitCompare,
  Compass,
  FileCheck,
  Building2,
  Clock,
  Layers,
  FileSearch,
  Scale,
  PackageCheck,
  BookOpen,
  UserCheck,
  FileText,
  FlaskConical,
  Award,
  ClipboardCheck,
  Briefcase,
  ShieldCheck,
  Cpu,
  Database,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  CheckCircle2,
  GitFork,
  Type,
  Minus,
  Plus,
  LogOut
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { NavigationView } from '../../lib/store/appStore';
import { CommandBar } from './CommandBar';
import { GuidedDemoController } from '../demo/GuidedDemoController';

export type PrimaryModuleId =
  | 'dashboard'
  | 'projects'
  | 'programme_intelligence'
  | 'forensic_intelligence'
  | 'reports_validation'
  | 'business_operations';

interface SubToolItem {
  id: NavigationView;
  label: string;
  badge?: string | number;
}

interface PrimaryModule {
  id: PrimaryModuleId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultView: NavigationView;
  isExpandable: boolean;
  views: NavigationView[];
  subTools?: SubToolItem[];
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const {
    currentView,
    setCurrentView,
    currentUser,
    currentRole,
    switchRole,
    activeProject,
    delayEvents,
    evidenceDocuments,
    catTests,
    fontScale,
    increaseFontScale,
    decreaseFontScale,
    resetFontScale,
    signOutUser
  } = useDLAYQ();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [isCommandBarOpen, setIsCommandBarOpen] = useState(false);

  // Global Keyboard listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandBarOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openDelaysCount = delayEvents.filter(e => e.reviewStatus !== 'expert_approved').length;
  const passedCatCount = catTests.filter(t => t.status === 'passed').length;

  // The SIX Primary Navigation Modules with Expandable Submenus
  const PRIMARY_MODULES: PrimaryModule[] = useMemo(() => [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      defaultView: 'overview',
      isExpandable: false,
      views: ['overview']
    },
    {
      id: 'projects',
      label: 'Projects',
      icon: FolderGit2,
      defaultView: 'projects',
      isExpandable: false,
      views: ['projects']
    },
    {
      id: 'programme_intelligence',
      label: 'Programme Intelligence',
      icon: GitCompare,
      defaultView: 'programme_analysis',
      isExpandable: true,
      views: ['programme_analysis', 'schedule_health', 'analytics_hub', 'time_window_analysis'],
      subTools: [
        { id: 'programme_analysis', label: 'Programme Comparison' },
        { id: 'schedule_health', label: 'Schedule Health', badge: 'DCMA' },
        { id: 'analytics_hub', label: 'Analytics Hub' },
        { id: 'time_window_analysis', label: 'Time-Window Analysis' }
      ]
    },
    {
      id: 'forensic_intelligence',
      label: 'Forensic Intelligence',
      icon: Compass,
      defaultView: 'forensic_delay_lab',
      isExpandable: true,
      views: [
        'forensic_delay_lab',
        'causation_explorer',
        'delay_events',
        'evidence_intelligence',
        'claim_builder',
        'forensic_rules',
        'methodology_control',
        'contract_review'
      ],
      subTools: [
        { id: 'forensic_delay_lab', label: 'Forensic Delay Lab' },
        { id: 'causation_explorer', label: 'Causation Explorer' },
        { id: 'delay_events', label: 'Delay Events', badge: openDelaysCount > 0 ? openDelaysCount : undefined },
        { id: 'evidence_intelligence', label: 'Evidence Review', badge: evidenceDocuments.length },
        { id: 'claim_builder', label: 'Claim Builder' },
        { id: 'forensic_rules', label: 'Forensic Rules' },
        { id: 'methodology_control', label: 'Methodology Control' },
        { id: 'contract_review', label: 'Contract Review' }
      ]
    },
    {
      id: 'reports_validation',
      label: 'Reports & Validation',
      icon: FileCheck,
      defaultView: 'reports',
      isExpandable: true,
      views: [
        'reports',
        'reviewer_workspace',
        'validation_lab',
        'benchmarking',
        'customer_acceptance'
      ],
      subTools: [
        { id: 'reports', label: 'Forensic Reports' },
        { id: 'reviewer_workspace', label: 'Reviewer Workspace' },
        { id: 'validation_lab', label: 'Validation Laboratory' },
        { id: 'benchmarking', label: 'Benchmarking', badge: '5/5' },
        { id: 'customer_acceptance', label: 'Customer Acceptance', badge: `${passedCatCount}/18` }
      ]
    },
    {
      id: 'business_operations',
      label: 'Business Operations',
      icon: Building2,
      defaultView: 'commercial_pilots',
      isExpandable: true,
      views: [
        'commercial_pilots',
        'subscriptions',
        'roles_permissions',
        'security_governance',
        'production_hardening',
        'administration'
      ],
      subTools: [
        { id: 'commercial_pilots', label: 'Commercial Pilots' },
        { id: 'subscriptions', label: 'Subscriptions & Licensing' },
        { id: 'roles_permissions', label: 'Roles & Permissions' },
        { id: 'security_governance', label: 'Security & Governance' },
        { id: 'production_hardening', label: 'Production Hardening' },
        { id: 'administration', label: 'Administration & Audit' }
      ]
    }
  ], [openDelaysCount, evidenceDocuments.length, passedCatCount]);

  // Determine active primary module
  const activeModule = useMemo(() => {
    return (
      PRIMARY_MODULES.find(m => m.views.includes(currentView)) || PRIMARY_MODULES[0]
    );
  }, [PRIMARY_MODULES, currentView]);

  // Accordion state: track user toggles for module expansion
  const [toggledModules, setToggledModules] = useState<Record<string, boolean>>({
    programme_intelligence: true,
    forensic_intelligence: true
  });

  // Calculate whether a module is expanded (auto-expands if it contains active view or defaults)
  const isModuleExpanded = (moduleId: string): boolean => {
    if (typeof toggledModules[moduleId] === 'boolean') {
      return toggledModules[moduleId];
    }
    if (activeModule.id === moduleId) {
      return true;
    }
    return moduleId === 'programme_intelligence' || moduleId === 'forensic_intelligence';
  };

  // Toggle or navigate on primary module click
  const handlePrimaryModuleClick = (module: PrimaryModule) => {
    if (!module.isExpandable) {
      // Direct navigation (Dashboard, Projects)
      setCurrentView(module.defaultView);
      return;
    }

    if (isSidebarCollapsed) {
      // If collapsed, expand sidebar and navigate to default
      setIsSidebarCollapsed(false);
      setToggledModules(prev => ({
        ...prev,
        [module.id]: true
      }));
      setCurrentView(module.defaultView);
      return;
    }

    // Accordion toggle behavior
    const isCurrentlyExpanded = isModuleExpanded(module.id);
    const nextState = !isCurrentlyExpanded;

    setToggledModules(prev => ({
      ...prev,
      [module.id]: nextState
    }));

    // If opening and not currently inside this module's views, navigate to its default view
    if (nextState && !module.views.includes(currentView)) {
      setCurrentView(module.defaultView);
    }
  };

  // Find label of active child for the breadcrumb
  const currentSubToolLabel = useMemo(() => {
    if (currentView === 'overview') return 'Overview';
    if (currentView === 'projects') return 'Project Portfolio';
    const sub = activeModule.subTools?.find(st => st.id === currentView);
    if (sub) return sub.label;
    return currentView.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }, [activeModule, currentView]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F1F5F9] text-[#172238] antialiased font-sans">
      {/* =========================================================================
          LEFT SIDEBAR NAVIGATION
          Fixed container, scrollable accordion middle, fixed footer account
          Expanded: 260px | Collapsed: 72px
         ========================================================================= */}
      <aside
        className={`no-print flex h-full flex-col shrink-0 border-r border-slate-800/80 bg-[#0B1324] text-slate-300 transition-all duration-180 ease-in-out z-30 select-none overflow-x-hidden ${
          isSidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {/* Fixed Brand Lockup Header (44-50px content in 64px container) */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4 shrink-0">
          {!isSidebarCollapsed ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <Image
                src="/assets/aistudio/dlayq_light_12e10a49.png"
                alt="DLAYQ"
                width={104}
                height={26}
                referrerPolicy="no-referrer"
                className="h-6 w-auto object-contain shrink-0"
                priority
              />
              <div className="border-l border-slate-700/80 pl-2.5 min-w-0">
                <span className="text-[11px] font-heading font-bold text-[#0E9A9A] uppercase block leading-tight truncate">
                  Forensic
                </span>
                <span className="text-[10px] font-sans font-medium text-slate-400 uppercase block leading-tight truncate">
                  Delay Intelligence
                </span>
              </div>
            </div>
          ) : (
            <div className="mx-auto">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#172744] text-[13px] font-heading font-bold text-[#0E9A9A]">
                DL
              </span>
            </div>
          )}

          {/* Sidebar Collapse Toggle */}
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="rounded p-1.5 text-slate-400 hover:text-white hover:bg-[#172744] transition shrink-0"
            title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isSidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Independently Scrollable Navigation Area (1366x768 compliant) */}
        <nav className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto custom-scrollbar-dark overflow-x-hidden">
          {PRIMARY_MODULES.map(module => {
            const Icon = module.icon;
            const isParentActive = activeModule.id === module.id;
            const isExpanded = isModuleExpanded(module.id);

            return (
              <div key={module.id} className="space-y-1">
                {/* Primary Module Header Item: Height 44px, Manrope 14px / 500 */}
                <button
                  onClick={() => handlePrimaryModuleClick(module)}
                  className={`flex w-full items-center justify-between h-11 px-3 rounded-xl text-[14px] font-heading font-medium transition-all duration-150 cursor-pointer ${
                    isParentActive
                      ? !module.isExpandable
                        ? 'bg-[#2563EB] text-white shadow-sm font-semibold'
                        : 'bg-[#131F38] text-white font-semibold'
                      : 'text-slate-300 hover:bg-[#131F38]/80 hover:text-white'
                  } ${isSidebarCollapsed ? 'justify-center px-0' : ''}`}
                  title={module.label}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-5 w-5 shrink-0 transition-colors ${
                        isParentActive
                          ? !module.isExpandable
                            ? 'text-white'
                            : 'text-[#3B82F6]'
                          : 'text-slate-400'
                      }`}
                    />

                    {!isSidebarCollapsed && (
                      <span className="truncate tracking-tight text-left">
                        {module.label}
                      </span>
                    )}
                  </div>

                  {/* Accordion Chevron Indicator */}
                  {!isSidebarCollapsed && module.isExpandable && (
                    <ChevronDown
                      className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-180 ${
                        isExpanded ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  )}
                </button>

                {/* Submenu Vertical Accordion: Inter 13.5px Regular, Clean Cobalt Active Pill */}
                {!isSidebarCollapsed && module.isExpandable && isExpanded && module.subTools && (
                  <div className="space-y-1 pl-3 pr-1 py-1 animate-in fade-in slide-in-from-top-1 duration-150">
                    {module.subTools.map(subItem => {
                      const isSubActive = currentView === subItem.id;

                      return (
                        <button
                          key={subItem.id + subItem.label}
                          onClick={() => setCurrentView(subItem.id)}
                          className={`flex w-full items-center justify-between h-[36px] px-3 rounded-xl text-[13.5px] font-sans transition-all duration-150 cursor-pointer ${
                            isSubActive
                              ? 'bg-[#2563EB] text-white font-semibold shadow-sm'
                              : 'text-slate-400 hover:text-white hover:bg-[#131F38]/70 font-normal'
                          }`}
                        >
                          <span className="truncate text-left">{subItem.label}</span>
                          {subItem.badge !== undefined && (
                            <span
                              className={`ml-1 text-[11px] font-sans font-semibold px-2 py-0.5 rounded-full tabular-nums ${
                                isSubActive
                                  ? 'bg-white/20 text-white'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {subItem.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Fixed Bottom User Account & Role Switcher */}
        <div className="p-3 border-t border-slate-800/80 bg-[#0B1324] shrink-0">
          <div className="relative">
            <button
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className="flex w-full items-center gap-2.5 p-2 rounded-lg hover:bg-[#172744] transition text-left"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#172744] text-[13px] font-heading font-semibold text-[#0E9A9A] shrink-0 border border-slate-700">
                {currentUser.name.slice(0, 2).toUpperCase()}
              </div>

              {!isSidebarCollapsed && (
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-heading font-semibold text-white truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[13px] font-sans text-slate-400 capitalize truncate flex items-center gap-1">
                    <span>{currentRole} Role</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                </div>
              )}
            </button>

            {/* Role switch & sign out dropdown */}
            {roleMenuOpen && (
              <div className="absolute bottom-12 left-0 w-64 rounded-xl border border-slate-700 bg-[#172744] shadow-soft-lg z-50 py-1.5 text-[13px] font-sans text-slate-200">
                <div className="px-3.5 py-2 border-b border-slate-700/80">
                  <div className="text-[12.5px] font-heading font-semibold text-white truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] font-sans text-slate-400 truncate">
                    {currentUser.organisation}
                  </div>
                </div>
                <div className="px-3.5 py-1.5 text-[11px] font-sans text-slate-400">
                  Switch Active Role
                </div>
                {(['reviewer', 'analyst', 'admin'] as const).map(role => (
                  <button
                    key={role}
                    onClick={() => {
                      switchRole(role);
                      setRoleMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between px-3.5 py-2 text-left capitalize hover:bg-[#101B30] transition cursor-pointer ${
                      currentRole === role ? 'text-[#0E9A9A] font-semibold' : ''
                    }`}
                  >
                    <span>{role}</span>
                    {currentRole === role && <CheckCircle2 className="h-3.5 w-3.5 text-[#0E9A9A]" />}
                  </button>
                ))}
                <div className="mt-1 pt-1 border-t border-slate-700/80">
                  <button
                    type="button"
                    onClick={() => {
                      setRoleMenuOpen(false);
                      signOutUser();
                    }}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-rose-300 hover:bg-[#101B30] hover:text-rose-200 transition cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out to Home</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* =========================================================================
          MAIN WORKSPACE CANVAS & CLEAN TOP APPLICATION HEADER
          Zero horizontal subnavigation strips! Content starts directly beneath header.
         ========================================================================= */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Compact Single-Row Application Header with Tactile Styleguide Search and Tokens */}
        <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 backdrop-blur-md px-6 shrink-0 z-20">
          {/* Breadcrumb Navigation Trail */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-2 text-[13px] font-sans">
              <span className="text-[#526179] font-medium truncate">
                {activeModule.label}
              </span>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span className="font-heading font-bold text-[#2563EB] truncate">
                {currentSubToolLabel}
              </span>
            </div>

            <span className="hidden xl:inline-block text-slate-300">·</span>

            {/* Active Project Context Indicator (Clean Unboxed Typography) */}
            <div className="hidden xl:flex items-center gap-2 text-slate-600 text-[13px] font-sans">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-[#172238] truncate max-w-[260px]">{activeProject.title}</span>
              <span className="text-slate-400 tabular-nums">{activeProject.reference}</span>
            </div>
          </div>

          {/* Top Bar Controls: Text Size (+/-) & Search Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            {/* User-Controlled Text Font Size (+/-) */}
            <div
              className="flex items-center rounded-xl border border-slate-200 bg-slate-50/90 p-0.5 shadow-2xs"
              role="group"
              aria-label="Text font size controls"
            >
              <button
                type="button"
                onClick={decreaseFontScale}
                disabled={fontScale <= 85}
                title="Decrease text size (A-)"
                className="flex items-center gap-0.5 h-7 px-2 rounded-lg text-[12px] font-heading font-semibold text-slate-600 hover:bg-white hover:text-[#172238] disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
              >
                <span className="text-[11px]">A</span>
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={resetFontScale}
                title="Reset text size to 100%"
                className="h-7 px-2 text-[11.5px] font-sans font-semibold text-slate-600 hover:text-[#2563EB] tabular-nums border-x border-slate-200/80 transition cursor-pointer flex items-center gap-1"
              >
                <Type className="h-3 w-3 text-slate-400 hidden sm:inline" />
                <span>{fontScale}%</span>
              </button>
              <button
                type="button"
                onClick={increaseFontScale}
                disabled={fontScale >= 125}
                title="Increase text size (A+)"
                className="flex items-center gap-0.5 h-7 px-2 rounded-lg text-[12px] font-heading font-semibold text-slate-600 hover:bg-white hover:text-[#172238] disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
              >
                <span className="text-[13px]">A</span>
                <Plus className="h-3 w-3" />
              </button>
            </div>

            {/* Search Trigger Pill */}
            <div
              onClick={() => setIsCommandBarOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-white hover:border-slate-300 px-3.5 py-2 cursor-pointer w-48 md:w-64 transition-all"
              title="Search delay events, rules, commands (Cmd+K)"
            >
              <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="text-[12.5px] font-sans text-slate-500 flex-1 truncate">
                Search projects, rules, events...
              </span>
              <kbd className="hidden sm:inline-flex text-[10px] font-mono font-semibold text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                ⌘K
              </kbd>
            </div>
          </div>
        </header>

        {/* WORKSPACE CONTENT VIEWPORT with User-Scaled Readability */}
        <main className="flex-1 overflow-y-auto atmosphere-canvas p-6 lg:p-8 custom-scrollbar-light">
          <div
            className="mx-auto max-w-[1600px] transition-[zoom] duration-150"
            style={{ zoom: fontScale / 100 }}
          >
            {children}
          </div>
        </main>
      </div>

      {/* GLOBAL COMMAND BAR MODAL */}
      <CommandBar isOpen={isCommandBarOpen} onClose={() => setIsCommandBarOpen(false)} />

      {/* PERSISTENT GUIDED DEMONSTRATION CONTROLLER */}
      <GuidedDemoController />
    </div>
  );
}

export default AppLayout;
