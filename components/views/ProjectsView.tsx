// DLAYQ — Portfolio Projects Directory
// Executive multi-project table with Search, Status Filtering, Health/SPI/Claim Readiness bars & Quick Switch

'use client';

import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  ArrowUpRight,
  CheckCircle2
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { NewProjectModal } from '../modals/NewProjectModal';
import { assessScheduleHealth } from '../../lib/engine/scheduleHealth';
import { ProjectsHealthMatrix } from '../charts/ForensicCharts';

type StatusFilter = 'all' | 'ON TRACK' | 'DELAYED' | 'CRITICAL' | 'DISPUTED';

export function ProjectsView() {
  const {
    projects,
    activeProjectId,
    switchProject,
    allProgrammes,
    allDelayEvents,
    setCurrentView
  } = useDLAYQ();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const rows = useMemo(() => {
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

      const contractShort = proj.contractForm.split('(')[0].trim();

      return {
        project: proj,
        health,
        statusLabel,
        contractShort
      };
    });
  }, [projects, allProgrammes, allDelayEvents]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter(r => {
      if (statusFilter !== 'all' && r.statusLabel !== statusFilter) return false;
      if (!q) return true;
      return (
        r.project.title.toLowerCase().includes(q) ||
        r.project.reference.toLowerCase().includes(q) ||
        r.project.contractor.toLowerCase().includes(q) ||
        r.contractShort.toLowerCase().includes(q)
      );
    });
  }, [rows, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-heading font-bold tracking-tight text-[#172238] leading-tight">
            Projects
          </h1>
          <p className="mt-1 text-[14.5px] font-sans text-[#526179] tabular-nums">
            {projects.length} active projects across the portfolio.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4.5 text-[13.5px] font-heading font-semibold text-white shadow-sm transition cursor-pointer self-start sm:self-center"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Search & Status Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            className="w-full h-10 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-[13.5px] font-sans text-[#172238] placeholder-slate-400 shadow-soft-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'ON TRACK', label: 'On track' },
              { id: 'DELAYED', label: 'Delayed' },
              { id: 'CRITICAL', label: 'Critical' },
              { id: 'DISPUTED', label: 'Disputed' }
            ] as { id: StatusFilter; label: string }[]
          ).map(pill => (
            <button
              key={pill.id}
              onClick={() => setStatusFilter(pill.id)}
              className={`h-9 px-3.5 rounded-xl text-[13px] font-heading font-semibold transition cursor-pointer ${
                statusFilter === pill.id
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-[#526179] hover:text-[#172238] hover:bg-slate-50'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Portfolio Health vs SPI Scatter Matrix */}
      <ProjectsHealthMatrix
        items={rows.map(r => ({
          id: r.project.id,
          title: r.project.title,
          reference: r.project.reference,
          delayDays: r.health.delayDays,
          healthScore: r.health.overallHealthScore,
          spi: r.health.spi,
          statusLabel: r.statusLabel
        }))}
        activeId={activeProjectId}
        onSelect={switchProject}
      />

      {/* Executive Directory Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left border-collapse font-sans">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-heading font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-3.5 pl-6 pr-4">Project</th>
                <th className="py-3.5 px-4">Contract</th>
                <th className="py-3.5 px-4">Contractor</th>
                <th className="py-3.5 px-4">Health</th>
                <th className="py-3.5 px-4 text-right">SPI</th>
                <th className="py-3.5 px-4 text-right">Days Late</th>
                <th className="py-3.5 px-4">Completion</th>
                <th className="py-3.5 px-4">Claim Ready</th>
                <th className="py-3.5 pl-2 pr-6 text-right">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13.5px]">
              {filteredRows.map(({ project: proj, health, statusLabel, contractShort }) => {
                const isActive = proj.id === activeProjectId;
                const badgeStyle =
                  statusLabel === 'CRITICAL'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : statusLabel === 'DISPUTED'
                    ? 'bg-orange-50 text-orange-700 border-orange-200'
                    : statusLabel === 'DELAYED'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200';

                const healthColor =
                  health.overallHealthScore >= 80
                    ? 'bg-emerald-500'
                    : health.overallHealthScore >= 65
                    ? 'bg-amber-500'
                    : 'bg-rose-500';

                return (
                  <tr
                    key={proj.id}
                    onClick={() => switchProject(proj.id)}
                    className={`cursor-pointer transition ${
                      isActive ? 'bg-blue-50/45' : 'hover:bg-slate-50/90'
                    }`}
                  >
                    <td className="py-4 pl-6 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-[#172238] text-[14.5px]">
                          {proj.title}
                        </span>
                        {isActive && (
                          <CheckCircle2 className="h-4 w-4 text-[#2563EB] shrink-0" />
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-[#64748B] tabular-nums">
                        <span>{proj.reference}</span>
                        <span>·</span>
                        <span
                          className={`inline-flex items-center rounded border px-1.5 py-0.2 text-[10px] font-heading font-bold uppercase tracking-wider ${badgeStyle}`}
                        >
                          {statusLabel}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-[#526179] max-w-[160px] truncate">
                      {contractShort}
                    </td>

                    <td className="py-4 px-4 text-[#526179]">
                      {proj.contractor}
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-12 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${healthColor}`}
                            style={{ width: `${health.overallHealthScore}%` }}
                          />
                        </div>
                        <span className="font-heading font-bold text-[#172238] text-[13px] tabular-nums">
                          {health.overallHealthScore}%
                        </span>
                      </div>
                    </td>

                    <td
                      className={`py-4 px-4 text-right font-heading font-bold tabular-nums ${
                        health.spi >= 1
                          ? 'text-emerald-600'
                          : health.spi >= 0.85
                          ? 'text-amber-600'
                          : 'text-rose-600'
                      }`}
                    >
                      {health.spi.toFixed(2)}
                    </td>

                    <td
                      className={`py-4 px-4 text-right font-heading font-bold tabular-nums ${
                        health.delayDays > 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {health.delayDays > 0 ? `+${health.delayDays}d` : '0d'}
                    </td>

                    <td className="py-4 px-4 text-[#172238] font-medium tabular-nums whitespace-nowrap">
                      {proj.forecastCompletionDate}
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-12 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#2563EB]"
                            style={{ width: `${health.claimReadinessPercent}%` }}
                          />
                        </div>
                        <span className="font-heading font-semibold text-[#172238] text-[13px] tabular-nums">
                          {health.claimReadinessPercent}%
                        </span>
                      </div>
                    </td>

                    <td className="py-4 pl-2 pr-6 text-right">
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          switchProject(proj.id);
                          setCurrentView('overview');
                        }}
                        title={`Open ${proj.title} workspace`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#2563EB] hover:bg-blue-50 transition cursor-pointer"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[13.5px] text-[#64748B]">
                    No projects matched your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <NewProjectModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}

export default ProjectsView;
