// DLAYQ — New Project Modal

'use client';

import React, { useState } from 'react';
import { X, FolderPlus } from 'lucide-react';
import { ContractFormType } from '../../lib/types';
import { useDLAYQ } from '../../lib/store/appStore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function NewProjectModal({ isOpen, onClose }: Props) {
  const { createProject } = useDLAYQ();

  const [title, setTitle] = useState('');
  const [reference, setReference] = useState('');
  const [client, setClient] = useState('');
  const [contractor, setContractor] = useState('');
  const [contractForm, setContractForm] = useState<ContractFormType>(
    'NEC4 ECC Option A (Priced Contract with Activity Schedule)'
  );
  const [plannedCompletion, setPlannedCompletion] = useState('2026-12-31');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    createProject({
      title,
      reference: reference || `REF-${Date.now().toString().slice(-4)}`,
      client: client || 'Client Organisation',
      contractor: contractor || 'Main Contractor',
      contractForm,
      plannedCompletionDate: plannedCompletion,
      forecastCompletionDate: plannedCompletion
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col rounded-lg border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <FolderPlus className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-bold text-slate-900">Create New Project</h2>
          </div>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Project Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. A14 Cambridge to Huntingdon Viaduct Widening"
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Project Reference
              </label>
              <input
                type="text"
                value={reference}
                onChange={e => setReference(e.target.value)}
                placeholder="e.g. DLAYQ-PRJ-2026-02"
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Planned Completion Date
              </label>
              <input
                type="date"
                value={plannedCompletion}
                onChange={e => setPlannedCompletion(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client / Employer
              </label>
              <input
                type="text"
                value={client}
                onChange={e => setClient(e.target.value)}
                placeholder="e.g. National Highways"
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Main Contractor
              </label>
              <input
                type="text"
                value={contractor}
                onChange={e => setContractor(e.target.value)}
                placeholder="e.g. Skanska Costain JV"
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Standard Contract Form
            </label>
            <select
              value={contractForm}
              onChange={e => setContractForm(e.target.value as ContractFormType)}
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 bg-white focus:border-teal-500 focus:outline-hidden"
            >
              <option value="NEC4 ECC Option A (Priced Contract with Activity Schedule)">
                NEC4 ECC Option A (Priced Contract with Activity Schedule)
              </option>
              <option value="NEC4 ECC Option C (Target Contract with Activity Schedule)">
                NEC4 ECC Option C (Target Contract with Activity Schedule)
              </option>
              <option value="JCT Design and Build 2016/2024">
                JCT Design and Build 2016/2024
              </option>
              <option value="JCT Standard Building Contract">
                JCT Standard Building Contract
              </option>
              <option value="FIDIC Yellow Book (Plant & Design-Build)">
                FIDIC Yellow Book (Plant & Design-Build)
              </option>
              <option value="Bespoke UK Infrastructure Agreement">
                Bespoke UK Infrastructure Agreement
              </option>
            </select>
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
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
