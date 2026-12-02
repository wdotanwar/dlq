// DLAYQ — Commercial Pilots & Annual Subscriptions Workspace
// Enterprise pilot governance, customer deliverable sign-offs, and subscription lifecycle

'use client';

import React, { useState, useMemo } from 'react';
import { useDLAYQ } from '../../lib/store/appStore';
import { CommercialPilotAgreement, AnnualSubscriptionRecord } from '../../lib/types';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileCheck,
  Plus,
  Star,
  Users,
  HardDrive,
  Shield,
  Layers,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  FileText
} from 'lucide-react';
import {
  generatePilotEvaluationPDF,
  generateSubscriptionsReportPDF
} from '../../lib/reports/pdfGenerator';

export default function CommercialPilotsView({
  initialTab = 'pilots'
}: {
  initialTab?: 'pilots' | 'subscriptions' | 'pricing';
}) {
  const {
    commercialPilots,
    annualSubscriptions,
    updatePilotDeliverable,
    updatePilotFinalEvaluation,
    addPilotFeedback,
    activeProject,
    currentUser,
    recordReportHistory,
    setCurrentView,
    logAudit
  } = useDLAYQ();

  const [activeTab, setActiveTab] = useState<'pilots' | 'subscriptions' | 'pricing'>(initialTab);
  const [selectedPilotId, setSelectedPilotId] = useState<string>(commercialPilots[0]?.id || '');
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackRole, setFeedbackRole] = useState('Planning Director');
  const [feedbackComments, setFeedbackComments] = useState('');
  const [reportNotice, setReportNotice] = useState<string | null>(null);

  const selectedPilot = useMemo(() => {
    return commercialPilots.find(p => p.id === selectedPilotId) || commercialPilots[0];
  }, [commercialPilots, selectedPilotId]);

  const totalARR = useMemo(() => {
    return annualSubscriptions.reduce((acc, sub) => acc + sub.annualFeeGBP, 0);
  }, [annualSubscriptions]);

  const totalSeats = useMemo(() => {
    return annualSubscriptions.reduce((acc, sub) => acc + sub.activeUsers, 0);
  }, [annualSubscriptions]);

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackComments.trim() || !selectedPilot) return;

    addPilotFeedback(selectedPilot.id, {
      rating: feedbackRating,
      userRole: feedbackRole,
      comments: feedbackComments.trim()
    });

    setFeedbackComments('');
    setShowFeedbackModal(false);
  };

  const handleExportEvaluationReport = (pilot: CommercialPilotAgreement) => {
    const filename = generatePilotEvaluationPDF(pilot, annualSubscriptions);
    recordReportHistory({
      reportType: `Report D: Pilot Evaluation (${pilot.customerOrg})`,
      projectId: activeProject.id,
      projectTitle: pilot.customerOrg,
      generatedBy: currentUser.name,
      format: 'PDF'
    });
    logAudit(
      'REPORT_GENERATED',
      'organisation',
      pilot.id,
      `Report D (Customer Pilot Evaluation PDF) generated & exported for ${pilot.customerOrg}: ${filename}`
    );
    setReportNotice(`Generated & downloaded PDF report: ${filename}`);
  };

  const handleExportSubscriptionsPdf = () => {
    const filename = generateSubscriptionsReportPDF(annualSubscriptions);
    recordReportHistory({
      reportType: 'Annual Subscriptions & ARR Report',
      projectId: activeProject.id,
      projectTitle: 'UK Enterprise Portfolio',
      generatedBy: currentUser.name,
      format: 'PDF'
    });
    logAudit(
      'REPORT_GENERATED',
      'organisation',
      'SUBSCRIPTIONS_ARR_PDF',
      `Annual Subscriptions & ARR Report generated as PDF: ${filename}`
    );
    setReportNotice(`Generated & downloaded PDF report: ${filename}`);
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#64748B] mb-1.5">
            <span>Commercial Operations</span>
            <span aria-hidden="true">·</span>
            <span>UK Enterprise Pilots</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#008C88] font-semibold">Live Pipeline</span>
          </div>
          <h1 className="text-2xl font-bold text-[#182338] tracking-tight">
            {activeTab === 'subscriptions'
              ? 'Enterprise Subscriptions & Contracted ARR'
              : 'Customer Pilot & Subscription Workspace'}
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Paid evaluation agreements, technical deliverable milestones, feedback registries, and annual SaaS licence conversions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCurrentView('reports')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-[#172238] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#2563EB]" />
            Reports Center
          </button>

          <button
            type="button"
            onClick={handleExportSubscriptionsPdf}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-[#172238] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#087F8C]" />
            ARR Report (PDF)
          </button>

          {selectedPilot && (
            <button
              type="button"
              onClick={() => handleExportEvaluationReport(selectedPilot)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors shadow-xs cursor-pointer"
            >
              <Download className="w-4 h-4 text-white" />
              Export Report D (PDF)
            </button>
          )}
        </div>
      </div>

      {reportNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs font-sans text-emerald-950 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{reportNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setReportNotice(null)}
            className="font-semibold text-emerald-800 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Commercial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
          <div className="text-[11px] font-heading font-semibold uppercase text-[#64748B] tracking-wide">Contracted Annual ARR</div>
          <div className="text-[32px] font-bold font-heading text-[#182338] mt-1.5 tracking-tight leading-none tabular-nums">
            £{totalARR.toLocaleString('en-GB')}
          </div>
          <div className="text-xs text-[#059669] font-medium mt-2 flex items-center gap-1.5 font-sans">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>4 Contracted Enterprise Accounts</span>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
          <div className="text-[11px] font-heading font-semibold uppercase text-[#64748B] tracking-wide">Active Paid Pilots</div>
          <div className="text-[32px] font-bold font-heading text-[#182338] mt-1.5 tracking-tight leading-none">
            3 Accounts
          </div>
          <div className="text-xs text-[#64748B] mt-2 font-sans">
            Balfour Beatty · Mace · Kier (£17,000)
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
          <div className="text-[11px] font-heading font-semibold uppercase text-[#64748B] tracking-wide">Active Enterprise Seats</div>
          <div className="text-[32px] font-bold font-heading text-[#008C88] mt-1.5 tracking-tight leading-none">
            {totalSeats} Users
          </div>
          <div className="text-xs text-[#64748B] mt-2 font-sans tabular-nums">
            Across 110 Allocated Licences
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
          <div className="text-[11px] font-heading font-semibold uppercase text-[#64748B] tracking-wide">Pilot Conversion Rate</div>
          <div className="text-[32px] font-bold font-heading text-[#182338] mt-1.5 tracking-tight leading-none">
            100%
          </div>
          <div className="text-xs text-[#059669] font-medium mt-2 flex items-center gap-1.5 font-sans">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>2 of 2 Converted to Full ARR</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-[#E2E8F0] pb-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveTab('pilots')}
          className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
            activeTab === 'pilots'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          Commercial Pilots ({commercialPilots.length})
        </button>
        <button
          onClick={() => setActiveTab('subscriptions')}
          className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
            activeTab === 'subscriptions'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          Annual Subscriptions ({annualSubscriptions.length})
        </button>
        <button
          onClick={() => setActiveTab('pricing')}
          className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
            activeTab === 'pricing'
              ? 'bg-[#0C1729] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#182338] hover:bg-slate-100'
          }`}
        >
          Pricing & Packaging Matrix
        </button>
      </div>

      {/* Tab 1: Commercial Pilots */}
      {activeTab === 'pilots' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pilot Selector Sidebar */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
              Active Evaluation Agreements
            </div>

            {commercialPilots.map(pilot => (
              <button
                key={pilot.id}
                onClick={() => setSelectedPilotId(pilot.id)}
                className={`w-full text-left p-4 rounded-lg border transition-all ${
                  selectedPilotId === pilot.id
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-mono font-bold ${selectedPilotId === pilot.id ? 'text-teal-300' : 'text-slate-500'}`}>
                    {pilot.agreementRef}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                    pilot.paymentStatus === 'Paid'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {pilot.paymentStatus}
                  </span>
                </div>

                <div className="font-bold text-sm mt-1">{pilot.customerOrg}</div>
                <div className={`text-xs mt-1 ${selectedPilotId === pilot.id ? 'text-slate-300' : 'text-slate-500'}`}>
                  {pilot.tier} · £{pilot.feeGBP.toLocaleString('en-GB')} ex VAT
                </div>

                <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-slate-700/40">
                  <span className={selectedPilotId === pilot.id ? 'text-slate-400' : 'text-slate-400'}>
                    {pilot.deliverables.filter(d => d.status === 'Completed').length} of {pilot.deliverables.length} Deliverables
                  </span>
                  <span className={`font-semibold ${selectedPilotId === pilot.id ? 'text-teal-300' : 'text-teal-700'}`}>
                    {pilot.finalEvaluation.recommendation === 'Convert to Annual Licence' ? 'Converting' : 'In Review'}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Pilot Detail Panel */}
          {selectedPilot && (
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{selectedPilot.customerOrg}</h2>
                    <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                      <span>Contact: {selectedPilot.contactName} ({selectedPilot.contactEmail})</span>
                      <span aria-hidden="true">·</span>
                      <span>Period: {selectedPilot.startDate} to {selectedPilot.endDate}</span>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded border border-slate-200 shrink-0">
                    {selectedPilot.agreementRef}
                  </span>
                </div>

                {/* Pilot Deliverable Checklist */}
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    Contractual Deliverables Schedule
                  </h3>

                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden text-xs">
                    {selectedPilot.deliverables.map(del => (
                      <div key={del.id} className="p-3 bg-white flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => updatePilotDeliverable(
                              selectedPilot.id,
                              del.id,
                              del.status === 'Completed' ? 'In Progress' : 'Completed'
                            )}
                            className="shrink-0"
                            title="Click to toggle status"
                          >
                            <CheckCircle2 className={`w-4 h-4 ${del.status === 'Completed' ? 'text-emerald-600' : 'text-slate-300'}`} />
                          </button>
                          <span className={del.status === 'Completed' ? 'font-medium text-slate-800' : 'text-slate-600'}>
                            {del.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {del.completionDate && (
                            <span className="text-slate-400 font-mono text-xs">{del.completionDate}</span>
                          )}
                          <span className={`px-2 py-0.5 rounded font-semibold text-xs ${
                            del.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : del.status === 'In Progress'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {del.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Acceptance Criteria */}
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    Technical Acceptance Criteria
                  </h3>
                  <div className="space-y-2">
                    {selectedPilot.acceptanceCriteria.map(crit => (
                      <div key={crit.id} className="p-3 bg-slate-50 rounded border border-slate-200 text-xs">
                        <div className="flex items-center justify-between font-semibold text-slate-900">
                          <span>{crit.criterion}</span>
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Met
                          </span>
                        </div>
                        <div className="text-slate-600 mt-1 italic">
                          Evidence: {crit.evidenceNotes}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Conversion Recommendation Box */}
                <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-teal-900 uppercase tracking-wider flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-teal-700" />
                      Annual Licence Conversion Status
                    </span>
                    <span className="font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded">
                      {selectedPilot.finalEvaluation.recommendation}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-teal-900">
                    <div>
                      <span className="text-teal-700 block">Proposed Annual Tier:</span>
                      <strong>{selectedPilot.finalEvaluation.annualTierProposed} Licence</strong>
                    </div>
                    <div>
                      <span className="text-teal-700 block">Proposed Annual Fee:</span>
                      <strong className="font-mono">£{selectedPilot.finalEvaluation.annualFeeProposedGBP.toLocaleString('en-GB')} ex VAT</strong>
                    </div>
                  </div>

                  <p className="text-teal-800 text-xs pt-1 border-t border-teal-200/60">
                    <strong>Lead Evaluator Notes:</strong> {selectedPilot.finalEvaluation.notes}
                  </p>
                </div>

                {/* Customer Feedback Log */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Stakeholder Feedback Log ({selectedPilot.feedbackRecords.length})
                    </h3>
                    <button
                      onClick={() => setShowFeedbackModal(true)}
                      className="inline-flex items-center gap-1 text-xs text-teal-700 hover:text-teal-900 font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Log Stakeholder Feedback
                    </button>
                  </div>

                  <div className="space-y-2">
                    {selectedPilot.feedbackRecords.map(fb => (
                      <div key={fb.id} className="p-3 bg-white border border-slate-200 rounded text-xs space-y-1">
                        <div className="flex items-center justify-between text-slate-500">
                          <span className="font-semibold text-slate-900">{fb.userRole}</span>
                          <div className="flex items-center gap-1 text-amber-500">
                            {Array.from({ length: fb.rating }).map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-current" />
                            ))}
                          </div>
                        </div>
                        <p className="text-slate-700 italic">&quot;{fb.comments}&quot;</p>
                        <div className="text-slate-400 font-mono text-xs">{fb.date}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Annual Subscriptions */}
      {activeTab === 'subscriptions' && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Contracted Annual Subscription Accounts</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Active enterprise licences operating under Master Software Services Agreements (MSSA).
              </p>
            </div>
            <div className="text-xs font-mono font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded border border-slate-200">
              Total Contracted ARR: £{totalARR.toLocaleString('en-GB')}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Account Organisation</th>
                  <th className="px-4 py-3">Tier</th>
                  <th className="px-4 py-3">Seats (Used / Limit)</th>
                  <th className="px-4 py-3">Programmes</th>
                  <th className="px-4 py-3">Annual ARR</th>
                  <th className="px-4 py-3">Anniversary</th>
                  <th className="px-4 py-3">SLA Commitment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {annualSubscriptions.map(sub => (
                  <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {sub.orgName}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded font-bold text-xs ${
                        sub.tier === 'Enterprise'
                          ? 'bg-slate-900 text-white'
                          : sub.tier === 'Professional'
                          ? 'bg-teal-50 text-teal-800 border border-teal-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {sub.tier}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {sub.activeUsers} / {sub.userSeatLimit}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {sub.activeProgrammes} / {sub.programmeLimit}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">
                      £{sub.annualFeeGBP.toLocaleString('en-GB')}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500">
                      {sub.anniversaryDate}
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-xs truncate" title={sub.dedicatedSLA}>
                      {sub.dedicatedSLA}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Pricing & Packaging Matrix */}
      {activeTab === 'pricing' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Essential Tier */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                For Small Practices & Claims Boutiques
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-1">Essential</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-[32px] font-bold font-heading text-slate-900 tracking-tight leading-none">£1,499</span>
                <span className="text-xs text-slate-500 font-sans">/ month ex VAT</span>
              </div>
              <p className="text-xs text-slate-600 mt-2">
                Billed annually at £17,988. Core forensic schedule analytics and SCL rules engine.
              </p>

              <div className="mt-6 space-y-3 text-xs text-slate-700 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Up to 3 active projects</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>5 named user seats</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Standard UK Rules (R01–R10)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Report A & B PDF exports</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Standard Business Hours SLA</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <span className="block text-center text-xs font-semibold text-slate-700 py-2 bg-slate-50 rounded">
                Standard Commercial Terms
              </span>
            </div>
          </div>

          {/* Professional Tier (Recommended) */}
          <div className="bg-white border-2 border-teal-700 rounded-lg p-6 shadow-md flex flex-col justify-between relative">
            <div className="absolute -top-3 right-4 bg-teal-700 text-white text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              Most Popular
            </div>

            <div>
              <div className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                For Regional Contractors & Surveying Firms
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-1">Professional</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-[32px] font-bold font-heading text-slate-900 tracking-tight leading-none">£2,499</span>
                <span className="text-xs text-slate-500 font-sans">/ month ex VAT</span>
              </div>
              <p className="text-xs text-slate-600 mt-2">
                Billed annually at £29,988. Advanced time-window analysis and Document-to-Finding matrix.
              </p>

              <div className="mt-6 space-y-3 text-xs text-slate-700 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Up to 10 active projects</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>15 named user seats</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Time-Window Analysis Workspace</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Causation Explorer interactive graphs</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Full Document Traceability Matrix</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>4-Hour Business Response SLA</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <span className="block text-center text-xs font-semibold text-teal-800 py-2 bg-teal-50 rounded">
                Includes Evaluation Migration Credit
              </span>
            </div>
          </div>

          {/* Enterprise Tier */}
          <div className="bg-slate-900 text-white rounded-lg p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                For Tier 1 Contractors & Infrastructure Clients
              </div>
              <h3 className="text-xl font-bold text-white mt-1">Enterprise</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-[32px] font-bold font-heading text-white tracking-tight leading-none">£4,500</span>
                <span className="text-xs text-slate-400 font-sans">/ month ex VAT</span>
              </div>
              <p className="text-xs text-slate-300 mt-2">
                Billed annually at £54,000. Custom bespoke rules, unlimited programmes, dedicated lead engineer.
              </p>

              <div className="mt-6 space-y-3 text-xs text-slate-300 border-t border-slate-800 pt-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>Unlimited projects & programmes</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>50+ enterprise user seats</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>Bespoke Forensic Rule Authoring (JSON)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>15 Golden Cases Independent Lab Sign-off</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>Dedicated Forensic Delay Engineer</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>99.9% Uptime · 2-Hour Response SLA</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800">
              <span className="block text-center text-xs font-semibold text-slate-300 py-2 bg-slate-800 rounded">
                Master Service Agreement (MSSA)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleFeedbackSubmit} className="bg-white rounded-lg p-5 max-w-md w-full shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Record Stakeholder Pilot Feedback</h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Satisfaction Rating (1–5 Stars)
              </label>
              <select
                value={feedbackRating}
                onChange={e => setFeedbackRating(Number(e.target.value))}
                className="w-full text-xs p-2 border border-slate-300 rounded bg-white"
              >
                <option value={5}>5 Stars — Exceptional Mathematical Defensibility</option>
                <option value={4}>4 Stars — Strongly Satisfied with Outputs</option>
                <option value={3}>3 Stars — Meets Pilot Requirements</option>
                <option value={2}>2 Stars — Minor Reconciliation Required</option>
                <option value={1}>1 Star — Significant Discrepancies</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Stakeholder User Role
              </label>
              <input
                type="text"
                value={feedbackRole}
                onChange={e => setFeedbackRole(e.target.value)}
                placeholder="e.g. Senior Delay Analyst or Commercial Director"
                className="w-full text-xs p-2 border border-slate-300 rounded"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Substantive Comments
              </label>
              <textarea
                value={feedbackComments}
                onChange={e => setFeedbackComments(e.target.value)}
                rows={3}
                placeholder="Record comments on schedule calculation accuracy, audit trails, and readiness for dispute proceedings..."
                className="w-full text-xs p-2 border border-slate-300 rounded"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowFeedbackModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold rounded bg-teal-800 text-white hover:bg-teal-900"
              >
                Save Feedback Record
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
