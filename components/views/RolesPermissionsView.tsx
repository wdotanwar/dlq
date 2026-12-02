// DLAYQ — Roles, Permissions & Team Access Governance Workspace
// Enforces CPR Part 35 separation of duties, interactive permission matrix, team seat assignments, and PDF Policy export.

'use client';

import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  UserCheck,
  Lock,
  Check,
  X,
  Plus,
  Download,
  RotateCcw,
  Users,
  KeyRound,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { RolePermissionItem, UserRole } from '../../lib/types';
import { generateRbacPolicyPDF } from '../../lib/reports/pdfGenerator';

const ROLE_META: Record<
  UserRole,
  { label: string; badge: string; summary: string; accent: string }
> = {
  admin: {
    label: 'Administrator',
    badge: 'ADMIN',
    summary: 'Governs tenant configuration, team seats, rule parameters, commercial pilots, and SHA-256 audit verification.',
    accent: 'text-[#2563EB] bg-blue-50 border-blue-200'
  },
  analyst: {
    label: 'Forensic Analyst',
    badge: 'ANALYST',
    summary: 'Imports schedules, executes deterministic CPM recalculations, verifies evidence facts, and maps delay events.',
    accent: 'text-[#087F8C] bg-teal-50 border-teal-200'
  },
  reviewer: {
    label: 'Independent Reviewer',
    badge: 'CPR PART 35',
    summary: 'Exercises Gatekeeper Rule R10 authority to audit calculations, approve/reject findings, and certify expert reports.',
    accent: 'text-emerald-700 bg-emerald-50 border-emerald-200'
  }
};

export function RolesPermissionsView() {
  const {
    currentUser,
    currentRole,
    switchRole,
    activeProject,
    rolePermissions,
    teamMembers,
    toggleRolePermission,
    resetRolePermissions,
    updateTeamMemberRole,
    toggleTeamMemberStatus,
    inviteTeamMember,
    recordReportHistory,
    logAudit
  } = useDLAYQ();

  const [categoryFilter, setCategoryFilter] = useState<'ALL' | RolePermissionItem['category']>('ALL');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteTitle, setInviteTitle] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('analyst');
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);

  const categories = useMemo(() => {
    return Array.from(new Set(rolePermissions.map(p => p.category)));
  }, [rolePermissions]);

  const filteredPermissions = useMemo(() => {
    if (categoryFilter === 'ALL') return rolePermissions;
    return rolePermissions.filter(p => p.category === categoryFilter);
  }, [rolePermissions, categoryFilter]);

  const permissionCounts = useMemo(() => {
    return {
      admin: rolePermissions.filter(p => p.admin).length,
      analyst: rolePermissions.filter(p => p.analyst).length,
      reviewer: rolePermissions.filter(p => p.reviewer).length
    };
  }, [rolePermissions]);

  const handleExportRbacPdf = () => {
    const filename = generateRbacPolicyPDF(teamMembers, rolePermissions);
    recordReportHistory({
      reportType: 'RBAC Roles & Permissions Policy',
      projectId: activeProject.id,
      projectTitle: activeProject.title,
      generatedBy: currentUser.name,
      format: 'PDF'
    });
    logAudit('REPORT_GENERATED', 'organisation', 'RBAC_POLICY_PDF', `Exported RBAC Roles & Permissions Policy PDF: ${filename}`);
    setPdfFeedback(`Generated and downloaded ${filename}`);
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) return;
    inviteTeamMember({
      name: inviteName.trim(),
      email: inviteEmail.trim(),
      title: inviteTitle.trim() || 'Forensic Specialist',
      role: inviteRole,
      organisation: currentUser.organisation,
      status: 'Active'
    });
    setInviteName('');
    setInviteEmail('');
    setInviteTitle('');
    setShowInviteModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#64748B] mb-1">
            <span>Business Operations</span>
            <span aria-hidden="true">·</span>
            <span>Access Governance</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#2563EB] font-semibold">CPR Part 35 RBAC</span>
          </div>
          <h1 className="text-[26px] font-heading font-bold text-[#172238] tracking-tight leading-tight">
            Roles &amp; Permissions Matrix
          </h1>
          <p className="mt-1 text-[14px] font-sans text-[#526179]">
            Configure granular capabilities per role, enforce Gatekeeper R10 expert separation, and manage team seat assignments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={resetRolePermissions}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 text-[12.5px] font-heading font-semibold text-[#172238] transition cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={() => setShowInviteModal(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 text-[12.5px] font-heading font-semibold text-[#172238] transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-[#2563EB]" />
            <span>Assign Team Seat</span>
          </button>

          <button
            type="button"
            onClick={handleExportRbacPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4 text-[12.5px] font-heading font-semibold text-white shadow-xs transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export RBAC Policy PDF</span>
          </button>
        </div>
      </div>

      {pdfFeedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-[13px] font-sans text-emerald-950 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{pdfFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setPdfFeedback(null)}
            className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Role Cards & Instant Session Switcher */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {(['admin', 'analyst', 'reviewer'] as UserRole[]).map(roleKey => {
          const meta = ROLE_META[roleKey];
          const isActive = currentRole === roleKey;
          const seatCount = teamMembers.filter(m => m.role === roleKey).length;
          return (
            <div
              key={roleKey}
              className={`rounded-2xl border p-5 bg-white transition shadow-soft-sm flex flex-col justify-between space-y-4 ${
                isActive ? 'border-[#2563EB] ring-2 ring-[#2563EB]/15' : 'border-slate-200/80'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-heading font-bold text-[#172238]">{meta.label}</span>
                  <span className={`text-[10.5px] font-heading font-bold px-2.5 py-0.5 rounded-md border ${meta.accent}`}>
                    {meta.badge}
                  </span>
                </div>
                <p className="text-[13px] font-sans text-[#526179] leading-relaxed">
                  {meta.summary}
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-[12px] font-sans text-[#64748B] tabular-nums">
                  <span>{permissionCounts[roleKey]} / {rolePermissions.length} Capabilities</span>
                  <span>{seatCount} Assigned Seat{seatCount === 1 ? '' : 's'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => switchRole(roleKey)}
                  className={`w-full h-9 rounded-xl text-[12.5px] font-heading font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#0B1324] text-white'
                      : 'border border-slate-200 bg-slate-50/80 text-[#172238] hover:bg-white hover:border-slate-300'
                  }`}
                >
                  {isActive ? 'Active Session Role' : `Switch Session to ${meta.label}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Granular Permission Matrix */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-4.5 w-4.5 text-[#2563EB]" />
            <div>
              <h2 className="text-[15.5px] font-heading font-bold text-[#172238]">
                Granular Capability &amp; Permission Matrix
              </h2>
              <p className="text-[12.5px] font-sans text-[#64748B]">
                Toggle operational permissions by role. Locked cells enforce CPR Part 35 non-delegation rules.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('ALL')}
              className={`rounded-lg px-2.5 py-1 text-[11.5px] font-heading font-semibold transition cursor-pointer ${
                categoryFilter === 'ALL' ? 'bg-[#0B1324] text-white' : 'bg-slate-100 text-[#526179] hover:bg-slate-200'
              }`}
            >
              All ({rolePermissions.length})
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-lg px-2.5 py-1 text-[11.5px] font-heading font-semibold transition cursor-pointer ${
                  categoryFilter === cat ? 'bg-[#0B1324] text-white' : 'bg-slate-100 text-[#526179] hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 pl-6 pr-4">Domain</th>
                <th className="py-3 px-4">Permission &amp; Scope</th>
                <th className="py-3 px-4 text-center">Administrator</th>
                <th className="py-3 px-4 text-center">Forensic Analyst</th>
                <th className="py-3 pr-6 pl-4 text-center">Independent Reviewer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px] font-sans">
              {filteredPermissions.map(perm => (
                <tr key={perm.id} className="hover:bg-slate-50/60 transition">
                  <td className="py-3.5 pl-6 pr-4 whitespace-nowrap">
                    <span className="rounded-md bg-slate-100 border border-slate-200/80 px-2 py-0.5 text-[11px] font-heading font-semibold text-[#475569]">
                      {perm.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 max-w-md">
                    <div className="font-semibold text-[#172238] flex items-center gap-1.5">
                      <span>{perm.name}</span>
                      {perm.lockReason && (
                        <span title={perm.lockReason} className="inline-flex items-center text-amber-600">
                          <Lock className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="text-[12px] text-[#64748B] mt-0.5">{perm.description}</div>
                  </td>

                  {(['admin', 'analyst', 'reviewer'] as UserRole[]).map(roleKey => {
                    const allowed = perm[roleKey];
                    const isLocked = perm.lockedRoles?.includes(roleKey);
                    return (
                      <td key={roleKey} className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          disabled={isLocked}
                          onClick={() => toggleRolePermission(perm.id, roleKey)}
                          title={isLocked ? perm.lockReason : `Toggle ${perm.name} for ${roleKey}`}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[11.5px] font-heading font-bold border transition ${
                            allowed
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-50 text-slate-400 border-slate-200'
                          } ${isLocked ? 'opacity-75 cursor-not-allowed' : 'hover:scale-[1.02] cursor-pointer'}`}
                        >
                          {isLocked && <Lock className="h-3 w-3 shrink-0" />}
                          {allowed ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                          <span>{allowed ? 'Allowed' : 'Denied'}</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Team Members & Seat Assignments */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Users className="h-4.5 w-4.5 text-[#087F8C]" />
            <div>
              <h2 className="text-[15.5px] font-heading font-bold text-[#172238]">
                Named User Seats &amp; Role Assignments ({teamMembers.length})
              </h2>
              <p className="text-[12.5px] font-sans text-[#64748B]">
                Reassign forensic roles or suspend seat access with full audit trail logging.
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 pl-6 pr-4">User &amp; Credentials</th>
                <th className="py-3 px-4">Organisation &amp; Title</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Last Activity</th>
                <th className="py-3 pr-6 pl-4 text-right">Access Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px] font-sans">
              {teamMembers.map(member => (
                <tr key={member.id} className="hover:bg-slate-50/60 transition">
                  <td className="py-3.5 pl-6 pr-4">
                    <div className="font-semibold text-[#172238]">{member.name}</div>
                    <div className="text-[12px] text-[#64748B]">{member.email}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="text-[#172238] font-medium">{member.title}</div>
                    <div className="text-[12px] text-[#64748B]">{member.organisation}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={member.role}
                      onChange={e => updateTeamMemberRole(member.id, e.target.value as UserRole)}
                      aria-label={`Assign role for ${member.name}`}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-heading font-semibold text-[#172238] focus:border-[#2563EB] focus:outline-none"
                    >
                      <option value="admin">Administrator</option>
                      <option value="analyst">Forensic Analyst</option>
                      <option value="reviewer">Independent Reviewer (CPR 35)</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-[11px] font-heading font-bold border ${
                        member.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : member.status === 'Pending'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {member.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[12px] text-[#64748B] tabular-nums">
                    {member.lastActive}
                  </td>
                  <td className="py-3.5 pr-6 pl-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleTeamMemberStatus(member.id)}
                      className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1 text-[12px] font-heading font-semibold text-[#172238] transition cursor-pointer"
                    >
                      {member.status === 'Active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Seat Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <form
            onSubmit={handleInviteSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4.5 w-4.5 text-[#2563EB]" />
                <h3 className="text-[16px] font-heading font-bold text-[#172238]">
                  Assign New Team Seat
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-[13px] font-sans">
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Full Name &amp; Credentials</label>
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={e => setInviteName(e.target.value)}
                  placeholder="e.g. Oliver Grant BSc MRICS"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] text-[#172238] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Work Email</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  placeholder="o.grant@dlayq-forensics.co.uk"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] text-[#172238] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Role Title</label>
                <input
                  type="text"
                  value={inviteTitle}
                  onChange={e => setInviteTitle(e.target.value)}
                  placeholder="e.g. Senior Forensic Planner"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px] text-[#172238] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">RBAC Access Role</label>
                <select
                  value={inviteRole}
                  onChange={e => setInviteRole(e.target.value as UserRole)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] text-[#172238] focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="analyst">Forensic Analyst</option>
                  <option value="reviewer">Independent Reviewer (CPR Part 35)</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-heading font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 text-xs font-heading font-semibold text-white cursor-pointer"
              >
                Provision Seat
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default RolesPermissionsView;
