// DLAYQ — Global Command Bar (Cmd/Ctrl + K)
// Rapid Navigation, Schedule Search, Forensic Rule Queries & Expert Workflows

'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  LayoutDashboard,
  FolderGit2,
  GitCompare,
  AlertTriangle,
  FileSearch,
  Scale,
  FileText,
  FlaskConical,
  UserCheck,
  Briefcase,
  Play,
  Download,
  Building,
  CheckCircle2,
  Clock,
  GitFork,
  BookOpen,
  PackageCheck,
  ShieldCheck,
  Cpu,
  Database,
  ArrowRight,
  Sparkles,
  Command
} from 'lucide-react';
import { useDLAYQ, NavigationView } from '../../lib/store/appStore';
import { UserRole } from '../../lib/types';

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Navigation' | 'Actions' | 'Projects' | 'Delay Events' | 'Roles';
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
  keywords?: string[];
}

export function CommandBar({ isOpen, onClose }: { isOpen: boolean; onClose: boolean | (() => void) }) {
  const {
    setCurrentView,
    projects,
    activeProject,
    switchProject,
    delayEvents,
    switchRole,
    currentRole,
    runCatTest,
    runAllCatTests
  } = useDLAYQ();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClose = () => {
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setQuery('');
        setSelectedIndex(0);
        inputRef.current?.focus();
      }, 10);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const commandItems: CommandItem[] = [
    // Fast Navigation
    {
      id: 'nav-overview',
      title: 'Open Executive Overview',
      subtitle: 'Master dashboard, KPI metrics, schedule movement and critical path summary',
      category: 'Navigation',
      icon: LayoutDashboard,
      action: () => { setCurrentView('overview'); handleClose(); },
      keywords: ['dashboard', 'home', 'kpi', 'summary']
    },
    {
      id: 'nav-programme',
      title: 'Inspect Programme Analysis',
      subtitle: 'Baseline vs Update precedence network, critical path movements and float consumption',
      category: 'Navigation',
      icon: GitCompare,
      action: () => { setCurrentView('programme_analysis'); handleClose(); },
      keywords: ['cpm', 'schedule', 'gantt', 'float', 'activities', 'precedence']
    },
    {
      id: 'nav-schedule-health',
      title: 'Schedule Health (DCMA 14-Point Audit)',
      subtitle: 'Automated missing predecessors, dangling logic, negative float and remediation',
      category: 'Navigation',
      icon: ShieldCheck,
      action: () => { setCurrentView('schedule_health'); handleClose(); },
      keywords: ['dcma', 'health', 'logic', 'float', 'audit', 'fix']
    },
    {
      id: 'nav-analytics-hub',
      title: 'Analytics Hub & Sector Benchmarking',
      subtitle: 'Delay trend bar chart, classification donut, critical path movement & slippage heatmap',
      category: 'Navigation',
      icon: Clock,
      action: () => { setCurrentView('analytics_hub'); handleClose(); },
      keywords: ['analytics', 'trends', 'benchmarking', 'heatmap', 'donut']
    },
    {
      id: 'nav-forensic-lab',
      title: 'Forensic Delay Lab (TIA & Discovery)',
      subtitle: 'Schedule logic integrity Gantt, quantum attribution and PDF Discovery Pack',
      category: 'Navigation',
      icon: FlaskConical,
      action: () => { setCurrentView('forensic_delay_lab'); handleClose(); },
      keywords: ['tia', 'lab', 'quantum', 'discovery', 'gantt', 'scan']
    },
    {
      id: 'nav-time-window',
      title: 'Time-Window Analysis (SCL Protocol)',
      subtitle: 'Period-by-period dynamic critical path slicing and contemporaneous drift tracking',
      category: 'Navigation',
      icon: Clock,
      action: () => { setCurrentView('time_window_analysis'); handleClose(); },
      keywords: ['windows', 'scl', 'periods', 'drift', 'monthly']
    },
    {
      id: 'nav-causation',
      title: 'Explore Causation Graph',
      subtitle: '8-stage forensic event pipeline, concurrent delay hypotheses and prevention doctrine',
      category: 'Navigation',
      icon: GitFork,
      action: () => { setCurrentView('causation_explorer'); handleClose(); },
      keywords: ['concurrency', 'causation', 'pipeline', 'hypotheses', 'prevention']
    },
    {
      id: 'nav-delays',
      title: 'Delay Events Register',
      subtitle: 'Categorized employer, contractor, and neutral compensable delay events',
      category: 'Navigation',
      icon: AlertTriangle,
      action: () => { setCurrentView('delay_events'); handleClose(); },
      keywords: ['claims', 'events', 'compensation', 'notices']
    },
    {
      id: 'nav-evidence',
      title: 'Evidence Review & Register',
      subtitle: 'Contemporaneous site records, daily diaries, SHA-256 cryptographically verified documents',
      category: 'Navigation',
      icon: FileSearch,
      action: () => { setCurrentView('evidence_intelligence'); handleClose(); },
      keywords: ['documents', 'diaries', 'photos', 'citations', 'hash']
    },
    {
      id: 'nav-claim-builder',
      title: 'Claim Builder (NEC4 / JCT EOT)',
      subtitle: 'Draft NEC4/NEC3/JCT2016/JCT2011 EOT & Loss/Expense narratives with Word & PDF export',
      category: 'Navigation',
      icon: FileText,
      action: () => { setCurrentView('claim_builder'); handleClose(); },
      keywords: ['claim', 'eot', 'nec4', 'jct', 'word', 'docx']
    },
    {
      id: 'nav-rules',
      title: 'Forensic Rules Library',
      subtitle: '10 SCL Protocol version-controlled rules (R01–R10) with deterministic calculation traces',
      category: 'Navigation',
      icon: Scale,
      action: () => { setCurrentView('forensic_rules'); handleClose(); },
      keywords: ['scl protocol', 'r01', 'r07', 'r10', 'logic', 'trace']
    },
    {
      id: 'nav-reviewer',
      title: 'Reviewer Workspace (CPR Part 35)',
      subtitle: 'Expert independent review, findings admissibility, and digital witness sign-off',
      category: 'Navigation',
      icon: UserCheck,
      action: () => { setCurrentView('reviewer_workspace'); handleClose(); },
      keywords: ['expert witness', 'cpr 35', 'sign-off', 'determination', 'audit']
    },
    {
      id: 'nav-reports',
      title: 'Reports & Export Packs',
      subtitle: 'Generate formal 11-section PDF delay report, CSV tables, and JSON evidence archives',
      category: 'Navigation',
      icon: FileText,
      action: () => { setCurrentView('reports'); handleClose(); },
      keywords: ['pdf', 'export', 'download', 'adjudication', 'expert report']
    },
    {
      id: 'nav-validation-lab',
      title: 'Validation Laboratory',
      subtitle: '15 Synthetic Golden Test Cases verifying CPM mathematics and circular loop rejection',
      category: 'Navigation',
      icon: FlaskConical,
      action: () => { setCurrentView('validation_lab'); handleClose(); },
      keywords: ['golden cases', 'test', 'assertions', 'regression']
    },
    {
      id: 'nav-benchmarking',
      title: 'Benchmarking & Independent Validation',
      subtitle: 'Empirical comparison vs manual expert findings, delta tracking, and endorsement pack',
      category: 'Navigation',
      icon: CheckCircle2,
      action: () => { setCurrentView('benchmarking'); handleClose(); },
      keywords: ['benchmark', 'p6 comparison', 'ground truth', 'endorsement']
    },
    {
      id: 'nav-pilots',
      title: 'Commercial Pilots & Delivery Operations',
      subtitle: 'Customer pilot agreements, onboarding milestones, deliverables, and ARR conversion',
      category: 'Navigation',
      icon: Briefcase,
      action: () => { setCurrentView('commercial_pilots'); handleClose(); },
      keywords: ['pilot', 'arr', 'contractor', 'onboarding', 'mssa']
    },
    {
      id: 'nav-subscriptions',
      title: 'Subscriptions & Licensing',
      subtitle: 'Enterprise SaaS subscriptions, seat allocation, annual ARR and SLA tiers',
      category: 'Navigation',
      icon: Building,
      action: () => { setCurrentView('subscriptions'); handleClose(); },
      keywords: ['subscriptions', 'licensing', 'arr', 'pricing']
    },
    {
      id: 'nav-roles-permissions',
      title: 'Roles & Permissions (RBAC)',
      subtitle: 'Configure role permissions matrix, Gatekeeper R10 separation, and team seats',
      category: 'Navigation',
      icon: ShieldCheck,
      action: () => { setCurrentView('roles_permissions'); handleClose(); },
      keywords: ['roles', 'permissions', 'rbac', 'access', 'users', 'seats']
    },

    // Actions
    {
      id: 'action-run-validation',
      title: 'Execute Full Validation Suite (18 Acceptance Tests)',
      subtitle: 'Run automated CAT assertions against active scheduling engine and cryptographically verify output',
      category: 'Actions',
      icon: Play,
      action: () => {
        setCurrentView('customer_acceptance');
        runAllCatTests();
        handleClose();
      },
      keywords: ['cat', 'test suite', 'execute', 'run']
    },
    {
      id: 'action-generate-pdf',
      title: 'Generate Formal Forensic Delay Analysis PDF',
      subtitle: 'Compile 11-section court-ready expert report with methodology and CPR Part 35 statement',
      category: 'Actions',
      icon: Download,
      action: () => {
        setCurrentView('reports');
        handleClose();
      },
      keywords: ['print', 'pdf', 'generate', 'court report']
    },

    // Role Switchers
    {
      id: 'role-analyst',
      title: 'Switch Role to Forensic Delay Analyst',
      subtitle: 'Operate CPM engine, import schedules, and ingest contemporaneous project records',
      category: 'Roles',
      icon: UserCheck,
      action: () => {
        switchRole('analyst');
        handleClose();
      },
      keywords: ['planner', 'analyst', 'role']
    },
    {
      id: 'role-reviewer',
      title: 'Switch Role to CPR Part 35 Independent Reviewer',
      subtitle: 'Conduct independent scrutiny, approve delay events, and execute legal declarations',
      category: 'Roles',
      icon: Scale,
      action: () => {
        switchRole('reviewer');
        handleClose();
      },
      keywords: ['expert', 'cpr35', 'reviewer', 'lead']
    },
    {
      id: 'role-admin',
      title: 'Switch Role to System Administrator',
      subtitle: 'Manage multi-tenant isolation, user permissions, and commercial subscription tiers',
      category: 'Roles',
      icon: ShieldCheck,
      action: () => {
        switchRole('admin');
        handleClose();
      },
      keywords: ['administrator', 'admin', 'tenant']
    },

    // Active Projects
    ...projects.map(p => ({
      id: `project-${p.id}`,
      title: `Switch Project: ${p.title}`,
      subtitle: `${p.reference} · ${p.contractForm.split('(')[0].trim()} · Planned: ${p.plannedCompletionDate}`,
      category: 'Projects' as const,
      icon: Building,
      action: () => {
        switchProject(p.id);
        handleClose();
      },
      keywords: [p.title.toLowerCase(), p.reference.toLowerCase(), p.contractForm.toLowerCase()]
    })),

    // Delay Events
    ...delayEvents.map(e => ({
      id: `delay-${e.id}`,
      title: `Delay Event: ${e.eventCode} — ${e.title}`,
      subtitle: `${e.criticalDelayDays}d Critical Impact · ${e.candidateResponsibleParty} · Status: ${e.reviewStatus}`,
      category: 'Delay Events' as const,
      icon: AlertTriangle,
      action: () => {
        setCurrentView('delay_events');
        handleClose();
      },
      keywords: [e.eventCode.toLowerCase(), e.title.toLowerCase(), e.candidateResponsibleParty.toLowerCase()]
    }))
  ];

  const filteredItems = commandItems.filter(item => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.keywords?.some(k => k.toLowerCase().includes(q))
    );
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < filteredItems.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : filteredItems.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-[#0B1630]/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl overflow-hidden flex flex-col text-[#172033]"
        onClick={e => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E2E8F0] bg-slate-50/50">
          <Search className="h-5 w-5 text-[#0F8B8D] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command, project, delay event, or route (e.g. 'cpm', 'pdf', 'R07', 'Mace')..."
            className="flex-1 bg-transparent text-sm text-[#172033] placeholder-[#94A3B8] focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-mono font-medium text-[#64748B] bg-slate-200/70 border border-slate-300">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-[380px] overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#64748B]">
              <Search className="h-8 w-8 text-[#94A3B8] mx-auto mb-2 opacity-50" />
              <p className="font-semibold text-[#172033]">No matching commands found</p>
              <p className="mt-1 text-[#94A3B8]">Try searching for &quot;Programme&quot;, &quot;Validation&quot;, &quot;Reviewer&quot; or &quot;Export&quot;.</p>
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const Icon = item.icon;
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={item.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between p-3 rounded-[10px] cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-slate-100/90 text-[#172033]'
                      : 'text-[#172033] hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 pr-3">
                    <div className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                      isSelected
                        ? 'bg-[#0F8B8D] text-white'
                        : 'bg-slate-100 text-[#64748B]'
                    }`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#172033] truncate">
                          {item.title}
                        </span>
                        <span className="text-[10px] font-medium text-[#64748B] px-1.5 py-0.2 rounded bg-slate-200/60 shrink-0">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#64748B] line-clamp-1 mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-[#94A3B8]">
                    <ArrowRight className={`h-4 w-4 transition-transform ${isSelected ? 'translate-x-0.5 text-[#0F8B8D]' : ''}`} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex items-center justify-between px-5 py-2.5 border-t border-[#E2E8F0] bg-slate-50/80 text-[11px] text-[#64748B]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200 text-[10px] font-mono">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200 text-[10px] font-mono">↓</kbd>
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200 text-[10px] font-mono">↵</kbd>
              Execute
            </span>
          </div>
          <span className="font-medium text-[#172033]">
            DLAYQ Forensic Intelligence v2.5
          </span>
        </div>
      </div>
    </div>
  );
}
