// DLAYQ — New Delay Event Modal
// Creates structured forensic delay event entry with affected activities & responsible party

'use client';

import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { CandidateResponsibleParty, DelayEvent } from '../../lib/types';
import { useDLAYQ } from '../../lib/store/appStore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function NewDelayEventModal({ isOpen, onClose }: Props) {
  const { createDelayEvent, comparisonResult } = useDLAYQ();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<DelayEvent['category']>('Late Design Information');
  const [startDate, setStartDate] = useState('2026-03-01');
  const [endDate, setEndDate] = useState('2026-03-28');
  const [affectedActivitiesStr, setAffectedActivitiesStr] = useState('A1020, A1030');
  const [candidateParty, setCandidateParty] = useState<CandidateResponsibleParty>('Employer');
  const [affectedMilestone, setAffectedMilestone] = useState('Project Completion (A1080)');
  const [delayImpactDays, setDelayImpactDays] = useState(28);
  const [criticalDelayDays, setCriticalDelayDays] = useState(28);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const activityIds = affectedActivitiesStr
      .split(/[;,]/)
      .map(s => s.trim())
      .filter(Boolean);

    createDelayEvent({
      title,
      description,
      category,
      startDate,
      endDate,
      affectedActivityIds: activityIds,
      candidateResponsibleParty: candidateParty,
      affectedMilestone,
      delayImpactDays: Number(delayImpactDays) || 0,
      criticalDelayDays: Number(criticalDelayDays) || 0,
      reviewStatus: 'draft',
      causationEstablished: false
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col rounded-lg border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">Log New Delay Event</h2>
          </div>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Event Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Pier 2 Substructure Drawing Revision Delay"
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Event Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as any)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 bg-white focus:border-teal-500 focus:outline-hidden"
              >
                <option value="Late Design Information">Late Design Information</option>
                <option value="Restricted Site Access">Restricted Site Access</option>
                <option value="Employer Variation / Instruction">Employer Variation / Instruction</option>
                <option value="Contaminated Ground / Physical Obstruction">Contaminated Ground / Physical Obstruction</option>
                <option value="Adverse Weather Event">Adverse Weather Event</option>
                <option value="Contractor Resource Deficiency">Contractor Resource Deficiency</option>
                <option value="Contractor Sequencing Re-alignment">Contractor Sequencing Re-alignment</option>
                <option value="Third-party Statutory Undertaker">Third-party Statutory Undertaker</option>
                <option value="Competing Delay Event">Competing Delay Event</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Candidate Responsible Party
              </label>
              <select
                value={candidateParty}
                onChange={e => setCandidateParty(e.target.value as CandidateResponsibleParty)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 bg-white focus:border-teal-500 focus:outline-hidden"
              >
                <option value="Employer">Employer</option>
                <option value="Contractor">Contractor</option>
                <option value="Subcontractor">Subcontractor</option>
                <option value="Neutral / Force Majeure">Neutral / Force Majeure</option>
                <option value="Shared / Concurrent">Shared / Concurrent</option>
                <option value="Undetermined">Undetermined</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Event Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Event End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Affected Activity IDs (comma separated)
              </label>
              <input
                type="text"
                value={affectedActivitiesStr}
                onChange={e => setAffectedActivitiesStr(e.target.value)}
                placeholder="A1020, A1030"
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gross Schedule Variance (days)
              </label>
              <input
                type="number"
                value={delayImpactDays}
                onChange={e => setDelayImpactDays(Number(e.target.value))}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Critical Path Delay (days)
              </label>
              <input
                type="number"
                value={criticalDelayDays}
                onChange={e => setCriticalDelayDays(Number(e.target.value))}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden font-mono text-amber-700 font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Affected Completion Milestone
            </label>
            <input
              type="text"
              value={affectedMilestone}
              onChange={e => setAffectedMilestone(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Factual Event Description & Forensic Context
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="State chronological cause, Project Manager instructions, physical impact on works, and mitigating actions..."
              className="w-full rounded border border-slate-300 p-2.5 text-xs leading-relaxed text-slate-800 focus:border-teal-500 focus:outline-hidden"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 shadow-sm transition"
            >
              Log Delay Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
