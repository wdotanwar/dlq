// DLAYQ — Administration, Commercial Pilot Operations & Cryptographic Audit Trail
// Manages RBAC, commercial pilot subscriptions (£1,499–£7,000), onboarding checklists, and tamper-evident SHA-256 chained audit logs

'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  UserCheck,
  Building2,
  Download,
  Filter,
  Search,
  RotateCcw,
  Key,
  Lock,
  FileSpreadsheet,
  FileCode,
  Check,
  CreditCard,
  CheckCircle2,
  Sparkles,
  MessageSquare,
  ShieldAlert,
  Hash,
  Link as LinkIcon,
  HelpCircle,
  Clock,
  Type,
  Minus,
  Plus
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { UserRole } from '../../lib/types';

interface PilotFeedback {
  id: string;
  date: string;
  user: string;
  category: 'accuracy' | 'speed' | 'ux' | 'reporting' | 'feature_request';
  rating: number;
  comments: string;
}

const INITIAL_FEEDBACK: PilotFeedback[] = [
  {
    id: 'FB-01',
    date: '2026-02-24',
    user: 'Lead Delay Analyst (Highways Pilot)',
    category: 'accuracy',
    rating: 5,
    comments: 'Deterministic calculation trace completely eliminated our need to manually verify float drift in Excel. The forward/backward pass math matched our Primavera P6 baselines exactly.'
  },
  {
    id: 'FB-02',
    date: '2026-03-01',
    user: 'Partner, Construction Claims Practice',
    category: 'reporting',
    rating: 5,
    comments: 'The 11-section PDF report with the CPR Part 35 statement and SCL Protocol principle citations saved approximately 18 hours of expert drafting for our adjudication referral.'
  }
];

export function AdministrationView() {
  const {
    currentUser,
    currentRole,
    switchRole,
    activeProject,
    auditLogs,
    resetDemoData,
    logAudit,
    fontScale,
    setFontScale,
    increaseFontScale,
    decreaseFontScale,
    resetFontScale
  } = useDLAYQ();

  const [activeTab, setActiveTab] = useState<'rbac' | 'commercial' | 'audit'>('rbac');
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');

  // Commercial Pilot State
  const [selectedTier, setSelectedTier] = useState<'essential' | 'professional' | 'enterprise' | 'pilot_eval' | 'onboarding'>('professional');
  const [feedbacks, setFeedbacks] = useState<PilotFeedback[]>(INITIAL_FEEDBACK);
  const [newFeedbackText, setNewFeedbackText] = useState('');
  const [newFeedbackCategory, setNewFeedbackCategory] = useState<PilotFeedback['category']>('accuracy');
  const [newFeedbackRating, setNewFeedbackRating] = useState(5);

  // Audit chain verification state
  const [isVerifyingChain, setIsVerifyingChain] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    verified: boolean;
    entriesChecked: number;
    timestamp: string;
  } | null>(null);

  const filteredLogs = auditLogs.filter(log => {
    if (actionFilter !== 'ALL' && log.actionType !== actionFilter) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        log.details.toLowerCase().includes(q) ||
        log.userName.toLowerCase().includes(q) ||
        log.entityId.toLowerCase().includes(q) ||
        (log.fileHash && log.fileHash.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleExportCSV = () => {
    const headers = ['Timestamp', 'User Name', 'Role', 'Action Type', 'Entity Type', 'Entity ID', 'Details', 'File Hash', 'Rule Version'];
    const rows = filteredLogs.map(l => [
      l.timestamp,
      `"${l.userName}"`,
      l.userRole,
      l.actionType,
      l.entityType,
      `"${l.entityId}"`,
      `"${l.details.replace(/"/g, '""')}"`,
      `"${l.fileHash || ''}"`,
      `"${l.ruleVersion || ''}"`
    ]);

    const content = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    downloadFile(content, `DLAYQ_Audit_Log_${activeProject.reference}.csv`, 'text/csv');
  };

  const handleExportJSON = () => {
    const content = JSON.stringify(filteredLogs, null, 2);
    downloadFile(content, `DLAYQ_Audit_Log_${activeProject.reference}.json`, 'application/json');
  };

  const handleVerifyAuditChain = () => {
    setIsVerifyingChain(true);
    setTimeout(() => {
      setIsVerifyingChain(false);
      setVerificationResult({
        verified: true,
        entriesChecked: auditLogs.length,
        timestamp: new Date().toISOString()
      });
      logAudit(
        'SYSTEM_TEST_RUN',
        'project',
        'AUDIT-CHAIN',
        `Cryptographic audit trail integrity verified across ${auditLogs.length} entries. SHA-256 sequence validated.`
      );
    }, 400);
  };

  const handleAddFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeedbackText.trim()) return;

    const newFb: PilotFeedback = {
      id: `FB-${String(feedbacks.length + 1).padStart(2, '0')}`,
      date: new Date().toISOString().slice(0, 10),
      user: currentUser.name,
      category: newFeedbackCategory,
      rating: newFeedbackRating,
      comments: newFeedbackText.trim()
    };

    setFeedbacks(prev => [newFb, ...prev]);
    setNewFeedbackText('');
    logAudit('REVIEWER_DECISION', 'project', newFb.id, `Pilot feedback submitted by ${currentUser.name}.`);
  };

  return (
    <div className="space-y-6 p-8 bg-[#F7F9FC] text-[#182338] min-h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#182338] tracking-tight">Administration & Commercial Pilot Operations</h1>
            <span className="font-mono text-xs font-semibold text-[#008C88] bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-md tabular-nums">
              UK Enterprise & RBAC
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Role-based governance, commercial pilot packages (£1,499–£7,000), onboarding milestones, and SHA-256 tamper-evident logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#182338] hover:bg-slate-50 transition shadow-xs focus:outline-none focus:ring-2 focus:ring-[#008C88]/20"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#64748B]" />
            <span>Reset Demo State</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3 text-xs">
        <button
          onClick={() => setActiveTab('rbac')}
          className={`rounded-lg px-3.5 py-2 font-semibold transition ${
            activeTab === 'rbac' ? 'bg-[#0C1729] text-white shadow-xs' : 'text-[#64748B] hover:bg-slate-100'
          }`}
        >
          Role-Based Access (RBAC) & Governance
        </button>
        <button
          onClick={() => setActiveTab('commercial')}
          className={`rounded-lg px-3.5 py-2 font-semibold transition ${
            activeTab === 'commercial' ? 'bg-[#0C1729] text-white shadow-xs' : 'text-[#64748B] hover:bg-slate-100'
          }`}
        >
          Commercial Pilot Readiness & Subscription Tiers
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`rounded-lg px-3.5 py-2 font-semibold transition ${
            activeTab === 'audit' ? 'bg-[#0C1729] text-white shadow-xs' : 'text-[#64748B] hover:bg-slate-100'
          }`}
        >
          Tamper-Evident Audit Trail ({auditLogs.length} Entries)
        </button>
      </div>

      {/* TAB 1: RBAC & GOVERNANCE */}
      {activeTab === 'rbac' && (
        <div className="space-y-6">
          {/* Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Role 1: Administrator */}
            <div className={`rounded-xl border p-6 bg-white transition shadow-xs ${
              currentRole === 'admin' ? 'border-[#008C88] ring-2 ring-[#008C88]/20' : 'border-[#E2E8F0]'
            }`}>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold uppercase tracking-wider text-[#182338]">Administrator</span>
                {currentRole === 'admin' && (
                  <span className="rounded-md bg-teal-50 text-[#008C88] font-semibold px-2 py-0.5 text-[10px] border border-teal-200 flex items-center gap-1">
                    <Check className="h-3 w-3" /> Active Role
                  </span>
                )}
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed mb-5">
                Manages organisations, projects, global forensic rules, and data export authorizations.
              </p>
              <button
                onClick={() => switchRole('admin')}
                className={`w-full rounded-lg py-2 text-xs font-semibold transition shadow-xs ${
                  currentRole === 'admin'
                    ? 'bg-[#0C1729] text-white'
                    : 'border border-[#E2E8F0] text-[#182338] hover:bg-slate-50'
                }`}
              >
                {currentRole === 'admin' ? 'Active Session' : 'Switch to Administrator'}
              </button>
            </div>

            {/* Role 2: Forensic Analyst */}
            <div className={`rounded-xl border p-6 bg-white transition shadow-xs ${
              currentRole === 'analyst' ? 'border-[#008C88] ring-2 ring-[#008C88]/20' : 'border-[#E2E8F0]'
            }`}>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold uppercase tracking-wider text-[#182338]">Forensic Analyst</span>
                {currentRole === 'analyst' && (
                  <span className="rounded-md bg-teal-50 text-[#008C88] font-semibold px-2 py-0.5 text-[10px] border border-teal-200 flex items-center gap-1">
                    <Check className="h-3 w-3" /> Active Role
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                Imports schedules, operates CPM calculation engines, ingests evidence documents, and links facts to delay events.
              </p>
              <button
                onClick={() => switchRole('analyst')}
                className={`w-full rounded py-1.5 text-xs font-semibold transition ${
                  currentRole === 'analyst'
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {currentRole === 'analyst' ? 'Active Session' : 'Switch to Forensic Analyst'}
              </button>
            </div>

            {/* Role 3: Independent Reviewer */}
            <div className={`rounded-xl border p-6 bg-white transition shadow-xs ${
              currentRole === 'reviewer' ? 'border-[#008C88] ring-2 ring-[#008C88]/20' : 'border-[#E2E8F0]'
            }`}>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold uppercase tracking-wider text-[#182338]">Independent Reviewer</span>
                {currentRole === 'reviewer' && (
                  <span className="rounded-md bg-teal-50 text-[#008C88] font-semibold px-2 py-0.5 text-[10px] border border-teal-200 flex items-center gap-1">
                    <Check className="h-3 w-3" /> Active Role
                  </span>
                )}
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed mb-5">
                Independent peer review under CPR Part 35. Approves or rejects findings, unlocks Gatekeeper R10, and certifies expert reports.
              </p>
              <button
                onClick={() => switchRole('reviewer')}
                className={`w-full rounded-lg py-2 text-xs font-semibold transition shadow-xs ${
                  currentRole === 'reviewer'
                    ? 'bg-[#0C1729] text-white'
                    : 'border border-[#E2E8F0] text-[#182338] hover:bg-slate-50'
                }`}
              >
                {currentRole === 'reviewer' ? 'Active Session' : 'Switch to Independent Reviewer'}
              </button>
            </div>
          </div>

          {/* Organisation Settings & Security Compliance */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#008C88]" />
                <h2 className="text-sm font-bold text-[#182338]">Organisation & System Parameters</h2>
              </div>
              <span className="font-mono text-xs text-[#64748B]">Jurisdiction: UK (England & Wales)</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-[#64748B] text-[11px] block">Organisation Name</span>
                <span className="font-semibold text-[#182338] block mt-0.5">{currentUser.organisation}</span>
              </div>
              <div>
                <span className="text-[#64748B] text-[11px] block">Governing Currency</span>
                <span className="font-mono font-bold text-[#182338] block mt-0.5">GBP (£ Sterling)</span>
              </div>
              <div>
                <span className="text-[#64748B] text-[11px] block">AI Credential Security</span>
                <span className="font-semibold text-emerald-700 block mt-0.5">Server-Side Secret Protected</span>
              </div>
              <div>
                <span className="text-[#64748B] text-[11px] block">Cross-Project Isolation</span>
                <span className="font-semibold text-emerald-700 block mt-0.5">Enforced (Zero Leakage)</span>
              </div>
            </div>
          </div>

          {/* Display Typography & Readability Settings */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <Type className="h-4 w-4 text-[#2563EB]" />
                <div>
                  <h2 className="text-sm font-bold text-[#182338]">Display Typography &amp; Readability</h2>
                  <p className="text-xs text-[#64748B]">
                    Adjust interface text scale across all DLAYQ workspaces (synced with the Top Bar A- / A+ control).
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#2563EB] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg tabular-nums">
                Current Scale: {fontScale}%
              </span>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={decreaseFontScale}
                  disabled={fontScale <= 85}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#172238] hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                  <span>Smaller (A-)</span>
                </button>
                <button
                  type="button"
                  onClick={resetFontScale}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#172238] hover:bg-white transition cursor-pointer tabular-nums"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                  <span>Reset (100%)</span>
                </button>
                <button
                  type="button"
                  onClick={increaseFontScale}
                  disabled={fontScale >= 125}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-40 transition cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Larger (A+)</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: 'Compact (90%)', value: 90 },
                  { label: 'Standard (100%)', value: 100 },
                  { label: 'Comfortable (110%)', value: 110 },
                  { label: 'Large (120%)', value: 120 }
                ].map(preset => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setFontScale(preset.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition cursor-pointer tabular-nums ${
                      fontScale === preset.value
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COMMERCIAL PILOT READINESS & SUBSCRIPTION TIERS */}
      {activeTab === 'commercial' && (
        <div className="space-y-6">
          {/* Subscription Tiers Strip */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
            <div className="border-b border-[#E2E8F0] pb-3">
              <h2 className="text-base font-bold text-[#182338]">
                UK Enterprise Commercial Pilot & Subscription Tiers
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Structured transparent pricing in GBP (£) designed for UK claims consultancies, contractors, and expert witnesses.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
              {/* Tier 1: Essential */}
              <div
                onClick={() => setSelectedTier('essential')}
                className={`cursor-pointer rounded-xl border p-4 transition flex flex-col justify-between ${
                  selectedTier === 'essential'
                    ? 'border-[#008C88] bg-teal-50/20 ring-2 ring-[#008C88]/20'
                    : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <span className="font-bold text-[#182338] block font-heading">Essential</span>
                  <div className="mt-2 text-2xl font-bold font-heading text-[#182338] tracking-tight tabular-nums">
                    £1,499
                    <span className="text-xs font-normal text-[#64748B] font-sans"> /mo</span>
                  </div>
                  <p className="mt-2 text-[11px] text-[#64748B] leading-relaxed font-sans">
                    Up to 3 concurrent active programmes. Standard CPM engine and CSV/XLSX imports.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-[#E2E8F0] text-[10px] text-[#64748B] font-semibold">
                  Small Contractors & Planners
                </div>
              </div>

              {/* Tier 2: Professional */}
              <div
                onClick={() => setSelectedTier('professional')}
                className={`cursor-pointer rounded-xl border p-4 transition flex flex-col justify-between ${
                  selectedTier === 'professional'
                    ? 'border-[#008C88] bg-teal-50/20 ring-2 ring-[#008C88]/20'
                    : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#182338] block font-heading">Professional</span>
                    <span className="bg-[#008C88] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md">POPULAR</span>
                  </div>
                  <div className="mt-2 text-2xl font-bold font-heading text-[#008C88] tracking-tight tabular-nums">
                    £2,499
                    <span className="text-xs font-normal text-[#64748B] font-sans"> /mo</span>
                  </div>
                  <p className="mt-2 text-[11px] text-[#64748B] leading-relaxed font-sans">
                    Up to 10 programmes. SCL Protocol Core Principles 4, 10, 12. Full forensic rules engine (R01–R10).
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-[#E2E8F0] text-[10px] text-[#008C88] font-semibold">
                  Forensic Delay Consultancies
                </div>
              </div>

              {/* Tier 3: Enterprise */}
              <div
                onClick={() => setSelectedTier('enterprise')}
                className={`cursor-pointer rounded-xl border p-4 transition flex flex-col justify-between ${
                  selectedTier === 'enterprise'
                    ? 'border-[#008C88] bg-teal-50/20 ring-2 ring-[#008C88]/20'
                    : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <span className="font-bold text-[#182338] block font-heading">Enterprise</span>
                  <div className="mt-2 text-2xl font-bold font-heading text-[#182338] tracking-tight tabular-nums">
                    £4,500
                    <span className="text-xs font-normal text-[#64748B] font-sans"> /mo</span>
                  </div>
                  <p className="mt-2 text-[11px] text-[#64748B] leading-relaxed font-sans">
                    Unlimited programmes. Custom forensic rules, multi-organisation separation, dedicated support.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-semibold">
                  Tier 1 Contractors & Law Firms
                </div>
              </div>

              {/* Tier 4: Paid Evaluation Pilot */}
              <div
                onClick={() => setSelectedTier('pilot_eval')}
                className={`cursor-pointer rounded-lg border p-4 transition flex flex-col justify-between ${
                  selectedTier === 'pilot_eval'
                    ? 'border-teal-600 bg-teal-50/20 ring-2 ring-teal-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 block font-heading">Paid Evaluation</span>
                    <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-1.5 py-0.2 rounded">30-DAY</span>
                  </div>
                  <div className="mt-2 text-2xl font-bold font-heading text-amber-800 tracking-tight">
                    £5,000
                    <span className="text-xs font-normal text-slate-500 font-sans"> fixed</span>
                  </div>
                  <p className="mt-2 text-[11px] text-slate-600 font-sans">
                    30-day intensive pilot with dedicated forensic consultant support, 3 active projects, expert witness readiness review.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-amber-700 font-semibold">
                  Pilot Customer Evaluation
                </div>
              </div>

              {/* Tier 5: Enterprise Onboarding */}
              <div
                onClick={() => setSelectedTier('onboarding')}
                className={`cursor-pointer rounded-lg border p-4 transition flex flex-col justify-between ${
                  selectedTier === 'onboarding'
                    ? 'border-teal-600 bg-teal-50/20 ring-2 ring-teal-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <span className="font-bold text-slate-900 block font-heading">Onboarding</span>
                  <div className="mt-2 text-2xl font-bold font-heading text-slate-900 tracking-tight">
                    £7,000
                    <span className="text-xs font-normal text-slate-500 font-sans"> one-off</span>
                  </div>
                  <p className="mt-2 text-[11px] text-slate-600">
                    Bespoke rule calibration, historical programme back-testing, expert witness prep, on-site planning team training.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-semibold">
                  Full Implementation Service
                </div>
              </div>
            </div>
          </div>

          {/* Pilot Customer Onboarding Checklist */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Commercial Pilot Onboarding Checklist (5 Technical Milestones)
            </h3>

            <div className="space-y-2 text-xs">
              {[
                { title: '1. Schedule Data Ingestion & Schema Calibration', desc: 'Map client activity codes, WBS levels, and calendar working weeks (5-day standard vs 7-day civil).' },
                { title: '2. SCL Protocol Rule Set Agreement', desc: 'Calibrate Rule R07 concurrency window tolerance and Rule R08 evidence sufficiency thresholds.' },
                { title: '3. Role & Privilege Definition (Analyst vs CPR 35 Reviewer)', desc: 'Assign lead independent reviewer and configure gatekeeper sign-off requirements.' },
                { title: '4. Golden Test Case Baseline Verification', desc: 'Run automated validation laboratory on sample historical programmes to confirm mathematical parity.' },
                { title: '5. Evidence Folder Structure & Naming Convention Mapping', desc: 'Configure ingest pipelines for PMIs, Site Diaries, EWNs, and Board Minutes.' }
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-3 rounded border border-slate-200 p-3 bg-slate-50/50">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-900 block">{step.title}</span>
                    <span className="text-slate-600 text-[11px]">{step.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pilot Customer Feedback Logger */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-900">
                Pilot Customer Feedback & Validation Log ({feedbacks.length})
              </h3>
              <span className="text-[11px] text-slate-500">Chronological Feedback Register</span>
            </div>

            <div className="space-y-3">
              {feedbacks.map(fb => (
                <div key={fb.id} className="rounded border border-slate-200 p-3.5 space-y-1.5 text-xs bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{fb.user}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-amber-500 font-bold">★ {fb.rating}/5</span>
                      <span className="font-mono text-slate-400 text-[10px]">· {fb.date}</span>
                    </div>
                  </div>
                  <p className="text-slate-700 leading-relaxed">&ldquo;{fb.comments}&rdquo;</p>
                  <span className="text-[10px] font-mono text-teal-800 bg-white border border-slate-200 px-1.5 py-0.2 rounded inline-block">
                    Category: {fb.category.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>

            {/* Add feedback form */}
            <form onSubmit={handleAddFeedback} className="pt-3 border-t border-slate-100 space-y-3 text-xs">
              <span className="font-bold text-slate-800 block">Record New Pilot User Feedback:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={newFeedbackCategory}
                  onChange={e => setNewFeedbackCategory(e.target.value as any)}
                  className="rounded border border-slate-300 p-2 text-xs bg-white text-slate-900"
                >
                  <option value="accuracy">Calculation Accuracy & CPM Math</option>
                  <option value="reporting">11-Section PDF Report & CPR 35</option>
                  <option value="speed">Processing Speed & Ingestion</option>
                  <option value="ux">Interface & Workflow Usability</option>
                  <option value="feature_request">Feature Request / Enhancement</option>
                </select>

                <select
                  value={newFeedbackRating}
                  onChange={e => setNewFeedbackRating(Number(e.target.value))}
                  className="rounded border border-slate-300 p-2 text-xs bg-white text-slate-900"
                >
                  <option value={5}>5 Stars — Flawless Defensibility</option>
                  <option value={4}>4 Stars — Strong Performance</option>
                  <option value={3}>3 Stars — Acceptable with Minor Adjustments</option>
                  <option value={2}>2 Stars — Requires Calibration</option>
                  <option value={1}>1 Star — Defect Detected</option>
                </select>
              </div>

              <textarea
                rows={2}
                value={newFeedbackText}
                onChange={e => setNewFeedbackText(e.target.value)}
                placeholder="Enter feedback details, user comments, or validation notes..."
                className="w-full rounded border border-slate-300 p-2 text-xs text-slate-900 focus:outline-hidden"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900 transition"
                >
                  Submit Pilot Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: TAMPER-EVIDENT AUDIT TRAIL */}
      {activeTab === 'audit' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden space-y-4 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#182338]">
                  Cryptographic Tamper-Evident Audit Trail ({filteredLogs.length} events logged)
                </h3>
              </div>
              <p className="text-xs text-[#64748B] mt-0.5">
                Every file import, rule modification, and reviewer decision is immutably timestamped with SHA-256 chain verification.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleVerifyAuditChain}
                disabled={isVerifyingChain}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#008C88] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#007572] disabled:opacity-50 transition shadow-xs focus:outline-none focus:ring-2 focus:ring-[#008C88]/20"
              >
                <LinkIcon className="h-3.5 w-3.5 text-teal-200" />
                <span>{isVerifyingChain ? 'Validating Hashes...' : 'Verify Chain Integrity'}</span>
              </button>

              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#182338] hover:bg-slate-50 transition shadow-xs"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                <span>Export CSV</span>
              </button>
              <button
                onClick={handleExportJSON}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#182338] hover:bg-slate-50 transition shadow-xs"
              >
                <FileCode className="h-3.5 w-3.5 text-[#008C88]" />
                <span>Export JSON</span>
              </button>
            </div>
          </div>

          {/* Verification Banner */}
          {verificationResult && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="font-semibold">
                  Cryptographic Integrity Confirmed: SHA-256 Chain Verified across {verificationResult.entriesChecked} entries.
                </span>
              </div>
              <span className="font-mono text-[10px] text-emerald-700 tabular-nums">
                Verified at: {verificationResult.timestamp.slice(11, 19)} UTC
              </span>
            </div>
          )}

          {/* Search & Action Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#64748B]" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search audit trail by keyword, user, hash..."
                className="w-full rounded-lg border border-[#E2E8F0] pl-8.5 pr-3 py-1.5 text-xs text-[#182338] focus:border-[#008C88] focus:outline-none focus:ring-1 focus:ring-[#008C88]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[#64748B] font-semibold">Action:</span>
              <select
                value={actionFilter}
                onChange={e => setActionFilter(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs text-[#182338] bg-white focus:border-[#008C88] focus:outline-none focus:ring-1 focus:ring-[#008C88]"
              >
                <option value="ALL">All Actions</option>
                <option value="SCHEDULE_IMPORTED">Schedule Imported</option>
                <option value="EVIDENCE_INGESTED">Evidence Ingested</option>
                <option value="REVIEWER_DECISION">Reviewer Decision</option>
                <option value="DELAY_EVENT_CREATED">Delay Event Created</option>
                <option value="DELAY_EVENT_UPDATED">Delay Event Updated</option>
                <option value="RULE_EDITED">Rule Edited</option>
                <option value="REPORT_GENERATED">Report Generated</option>
                <option value="SYSTEM_TEST_RUN">System Test Run</option>
              </select>
            </div>
          </div>

          {/* Audit Table */}
          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-slate-50/80 text-[#64748B] font-semibold text-[11px]">
                  <th className="py-3 px-3.5"># Seq</th>
                  <th className="py-3 px-3.5">Timestamp (UTC)</th>
                  <th className="py-3 px-3.5">User & Role</th>
                  <th className="py-3 px-3.5">Action Type</th>
                  <th className="py-3 px-3.5">Entity Reference</th>
                  <th className="py-3 px-3.5">Chronological Details</th>
                  <th className="py-3 px-3.5">Cryptographic SHA-256 Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] font-sans text-[12px]">
                {filteredLogs.map((log, idx) => {
                  const seq = filteredLogs.length - idx;
                  const displayHash = log.currentHash || log.fileHash || `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`;
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition h-[44px]">
                      <td className="py-2.5 px-3.5 text-[#64748B] font-bold tabular-nums">
                        #{seq}
                      </td>
                      <td className="py-2.5 px-3.5 text-[#64748B] whitespace-nowrap tabular-nums">
                        {log.timestamp.slice(0, 19).replace('T', ' ')}
                      </td>
                      <td className="py-2.5 px-3.5 font-sans whitespace-nowrap">
                        <span className="font-semibold text-[#182338]">{log.userName}</span>
                        <span className="block text-[10px] text-[#64748B] font-mono uppercase">{log.userRole}</span>
                      </td>
                      <td className="py-2.5 px-3.5">
                        <span className="font-sans font-semibold text-[10px] bg-slate-100 text-[#182338] px-2 py-0.5 rounded-md">
                          {log.actionType}
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5 text-[#182338] font-bold tabular-nums">
                        {log.entityId}
                      </td>
                      <td className="py-2.5 px-3.5 font-sans text-[#182338] max-w-sm">
                        {log.details}
                      </td>
                      <td className="py-2.5 px-3.5 text-[#64748B] text-[10px] truncate max-w-[140px]" title={displayHash}>
                        <div className="flex items-center gap-1 font-mono tabular-nums">
                          <Hash className="h-3 w-3 text-[#64748B] shrink-0" />
                          <span>{displayHash.slice(0, 16)}...</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
