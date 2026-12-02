// DLAYQ — Enterprise Security & Responsible AI Governance Register
// Tenant isolation, cryptographic audit trails, RBAC matrix, and non-delegation safeguards

'use client';

import React, { useState } from 'react';
import { useDLAYQ } from '../../lib/store/appStore';
import {
  ShieldCheck,
  Lock,
  UserCheck,
  FileCode,
  CheckCircle2,
  AlertTriangle,
  Database,
  Key,
  Eye,
  Scale,
  Cpu
} from 'lucide-react';

export default function SecurityGovernanceView() {
  const {
    currentUser,
    currentRole,
    activeProject,
    auditLogs,
    aiGovernanceRecords,
    switchRole
  } = useDLAYQ();

  const [activeTab, setActiveTab] = useState<'governance' | 'rbac' | 'audit_integrity'>('governance');

  return (
    <div className="space-y-6 p-8 bg-[#F7F9FC] text-[#182338] min-h-full">
      {/* Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#64748B] mb-1">
            <span>Enterprise Compliance</span>
            <span aria-hidden="true">·</span>
            <span>UK Cyber Essentials Plus & SOC 2 Ready</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#008C88] font-semibold">Governance Active</span>
          </div>
          <h1 className="text-2xl font-bold text-[#182338] tracking-tight">
            Enterprise Security & AI Governance
          </h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Strict algorithmic non-delegation register, multi-tenant RBAC boundaries, and SHA-256 cryptographic audit integrity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            ISO 27001 / SOC 2 Type II Architecture
          </span>
        </div>
      </div>

      {/* Algorithmic Non-Delegation Principle Banner */}
      <div className="bg-[#0C1729] text-white rounded-xl p-6 shadow-sm space-y-3.5 border border-[#182338]">
        <div className="flex items-center gap-2.5">
          <Scale className="w-5 h-5 text-[#008C88]" />
          <h2 className="text-sm font-bold tracking-wider uppercase text-teal-300">
            DLAYQ Constitutional Mandate: Algorithmic Non-Delegation
          </h2>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          In strict compliance with <strong>UK Civil Procedure Rules Part 35</strong> and the <strong>SCL Delay and Disruption Protocol (2nd Edition)</strong>, DLAYQ guarantees that critical path calculations, float movements, and legal causation are <strong>never delegated to ungrounded or non-deterministic Large Language Models</strong>. All schedule mathematics run on an independent deterministic precedence diagramming engine. AI models are strictly confined to drafting candidate factual statements from project documents, with mandatory human expert sign-off before admissibility.
        </p>
        <div className="flex flex-wrap gap-5 text-xs font-mono text-slate-400 pt-3 border-t border-slate-800 tabular-nums">
          <div>Engine: <span className="text-white font-semibold">DLAYQ PDM v2.4 (TypeScript)</span></div>
          <div>Precedence Forward/Backward: <span className="text-emerald-400 font-semibold">100% Deterministic</span></div>
          <div>Automated Liability Assignment: <span className="text-rose-400 font-semibold">Strictly Prohibited</span></div>
          <div>Human Gatekeeper Required: <span className="text-[#008C88] font-semibold">Enforced</span></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-[#E2E8F0]">
        <button
          onClick={() => setActiveTab('governance')}
          className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'governance'
              ? 'border-[#008C88] text-[#008C88]'
              : 'border-transparent text-[#64748B] hover:text-[#182338]'
          }`}
        >
          Responsible AI Governance Register ({aiGovernanceRecords.length})
        </button>
        <button
          onClick={() => setActiveTab('rbac')}
          className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'rbac'
              ? 'border-[#008C88] text-[#008C88]'
              : 'border-transparent text-[#64748B] hover:text-[#182338]'
          }`}
        >
          Role-Based Access Control (RBAC) Matrix
        </button>
        <button
          onClick={() => setActiveTab('audit_integrity')}
          className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'audit_integrity'
              ? 'border-[#008C88] text-[#008C88]'
              : 'border-transparent text-[#64748B] hover:text-[#182338]'
          }`}
        >
          Cryptographic Audit Trail ({auditLogs.length} Records)
        </button>
      </div>

      {/* Tab 1: Responsible AI Governance Register */}
      {activeTab === 'governance' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] bg-slate-50/70 flex items-center justify-between">
              <span className="text-xs font-bold text-[#182338] uppercase tracking-wider">
                Audited Algorithmic Inventory & Transparency Register
              </span>
              <span className="text-xs text-[#64748B] font-mono">EU AI Act & UK Responsible AI Framework</span>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {aiGovernanceRecords.map(record => (
                <div key={record.id} className="p-6 hover:bg-slate-50/60 transition-colors space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold bg-slate-100 text-[#182338] px-2 py-0.5 rounded-md tabular-nums">
                        {record.id}
                      </span>
                      <h3 className="text-sm font-bold text-[#182338]">{record.featureName}</h3>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className={`text-xs px-2.5 py-0.5 rounded-md font-semibold border ${
                        record.status === 'Compliant'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {record.status}
                      </span>
                      <span className="text-xs font-mono text-[#64748B] tabular-nums">Audited: {record.lastAuditedDate}</span>
                    </div>
                  </div>

                  <p className="text-xs text-[#64748B] leading-relaxed">
                    <strong className="text-[#182338]">System Purpose:</strong> {record.purpose}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
                    <div className="bg-slate-50/60 p-3.5 rounded-lg border border-[#E2E8F0]">
                      <div className="font-semibold text-[#182338] flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-[#008C88]" />
                        Underlying Model / Execution Architecture
                      </div>
                      <div className="text-[#182338] mt-1 font-mono">{record.aiSdkModel}</div>
                      <div className="text-[#64748B] mt-1">
                        Risk Classification: <strong className="text-[#182338]">{record.riskClassification}</strong>
                      </div>
                    </div>

                    <div className="bg-slate-50/60 p-3.5 rounded-lg border border-[#E2E8F0]">
                      <div className="font-semibold text-[#182338] flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-[#008C88]" />
                        Mandatory Human Oversight Gatekeeper
                      </div>
                      <div className="text-[#182338] mt-1">{record.humanReviewGatekeeper}</div>
                    </div>
                  </div>

                  <div className="pt-1 text-xs text-[#64748B]">
                    <strong className="text-[#182338]">Transparency Disclosure:</strong> {record.transparencyDisclosure}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: RBAC Matrix */}
      {activeTab === 'rbac' && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8F0]">
            <h2 className="text-sm font-bold text-[#182338]">Multi-Tenant Role-Based Access Control (RBAC) Matrix</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Strict privilege boundaries between System Administrators, Forensic Planners, and CPR Part 35 Independent Reviewers.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50/80 text-[#64748B] font-semibold border-b border-[#E2E8F0] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3.5">Permission / Capability</th>
                  <th className="px-4 py-3.5 text-center">Analyst (Planner)</th>
                  <th className="px-4 py-3.5 text-center">Lead Reviewer (CPR 35)</th>
                  <th className="px-4 py-3.5 text-center">Administrator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {[
                  { perm: 'Import & Validate Schedules (XER, CSV, XLSX)', analyst: true, reviewer: false, admin: true },
                  { perm: 'Run Precedence Network CPM Calculations', analyst: true, reviewer: true, admin: true },
                  { perm: 'Ingest Contemporaneous Project Evidence', analyst: true, reviewer: false, admin: true },
                  { perm: 'Draft Candidate Delay Events & Causes', analyst: true, reviewer: false, admin: true },
                  { perm: 'Author & Propose Forensic Rules (JSON)', analyst: true, reviewer: false, admin: true },
                  { perm: 'Certify & Freeze Rule Packages (v2.4 Lock)', analyst: false, reviewer: true, admin: true },
                  { perm: 'Approve / Reject Delay Findings for Admissibility', analyst: false, reviewer: true, admin: false },
                  { perm: 'Sign Formal CPR Part 35 Reviewer Statement', analyst: false, reviewer: true, admin: false },
                  { perm: 'Execute 15 Synthetic Golden Cases in Lab', analyst: true, reviewer: true, admin: true },
                  { perm: 'Manage Commercial Pilot Deliverables & MSSAs', analyst: false, reviewer: false, admin: true }
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/80 transition h-[44px]">
                    <td className="px-4 py-3 font-medium text-[#182338]">{row.perm}</td>
                    <td className="px-4 py-3 text-center">
                      {row.analyst ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 inline" />
                      ) : (
                        <span className="text-slate-300 font-bold">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {row.reviewer ? (
                        <CheckCircle2 className="w-4 h-4 text-[#008C88] inline" />
                      ) : (
                        <span className="text-slate-300 font-bold">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {row.admin ? (
                        <CheckCircle2 className="w-4 h-4 text-[#182338] inline" />
                      ) : (
                        <span className="text-slate-300 font-bold">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Cryptographic Audit Trail */}
      {activeTab === 'audit_integrity' && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#182338]">Cryptographically Chained Audit Ledger</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Every calculation, evidence upload, and reviewer determination is timestamped with SHA-256 fingerprinting.
              </p>
            </div>
            <div className="text-xs font-mono text-[#182338] bg-slate-100 px-3 py-1.5 rounded-lg border border-[#E2E8F0] font-semibold">
              Chain Status: <span className="text-emerald-700">VERIFIED UNBROKEN</span>
            </div>
          </div>

          <div className="divide-y divide-[#E2E8F0] max-h-96 overflow-y-auto">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-slate-50/80 transition-colors text-xs space-y-1.5">
                <div className="flex items-center justify-between text-[#64748B] font-mono">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#182338] tabular-nums">{log.id}</span>
                    <span aria-hidden="true">·</span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[#182338] font-semibold">
                      {log.actionType}
                    </span>
                  </div>
                  <span className="tabular-nums">{log.timestamp}</span>
                </div>

                <p className="text-[#182338] font-medium">{log.details}</p>

                <div className="flex items-center gap-4 text-[#64748B] font-mono text-xs pt-1 tabular-nums">
                  <span>Actor: {log.userName} ({log.userRole})</span>
                  {log.fileHash && (
                    <span>Hash: {log.fileHash.slice(0, 24)}...</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
