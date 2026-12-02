// DLAYQ — Construction Programme Import Modal
// Real parsing of CSV and JSON schedules with deterministic validation & error feedback

'use client';

import React, { useState } from 'react';
import { X, Upload, FileText, CheckCircle2, AlertOctagon, Info, ChevronDown } from 'lucide-react';
import { ProgrammeType } from '../../lib/types';
import { parseCSVSchedule, parseJSONSchedule, parseXLSXSchedule, REGISTERED_ADAPTERS } from '../../lib/services/scheduleImporter';
import { useDLAYQ } from '../../lib/store/appStore';
import { CASE_A_BASELINE_ACTIVITIES, CASE_A_UPDATE_ACTIVITIES, generateCSVActivitySchedule } from '../../lib/data/syntheticData';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function ImportProgrammeModal({ isOpen, onClose }: Props) {
  const { importProgramme } = useDLAYQ();

  const [programmeName, setProgrammeName] = useState('Rev 02 — Construction Progress Update');
  const [programmeType, setProgrammeType] = useState<ProgrammeType>('update');
  const [dataDate, setDataDate] = useState('2026-04-15');
  const [format, setFormat] = useState<'csv' | 'xlsx' | 'json' | 'xer'>('csv');
  const [inputText, setInputText] = useState('');
  const [fileName, setFileName] = useState('programme_update.csv');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [successInfo, setSuccessInfo] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLoadSample = (type: 'baseline' | 'update' | 'invalid_cycle') => {
    if (type === 'baseline') {
      setProgrammeName('Rev 00 — Baseline Accepted Programme');
      setProgrammeType('baseline');
      setDataDate('2026-01-05');
      setFormat('csv');
      setFileName('baseline_accepted_rev00.csv');
      setInputText(generateCSVActivitySchedule(CASE_A_BASELINE_ACTIVITIES));
      setValidationErrors([]);
    } else if (type === 'update') {
      setProgrammeName('Rev 01 — As-Planned vs Forecast Update');
      setProgrammeType('update');
      setDataDate('2026-03-31');
      setFormat('csv');
      setFileName('forecast_update_rev01.csv');
      setInputText(generateCSVActivitySchedule(CASE_A_UPDATE_ACTIVITIES));
      setValidationErrors([]);
    } else if (type === 'invalid_cycle') {
      // Deliberate circular logic to test validation engine!
      setProgrammeName('Test Invalid Schedule with Circular Logic');
      setProgrammeType('update');
      setDataDate('2026-03-01');
      setFormat('csv');
      setFileName('test_circular_logic.csv');
      const circularCSV = `Activity ID,Activity Name,WBS,Original Duration (d),Remaining Duration (d),Planned Start,Planned Finish,Forecast Start,Forecast Finish,Total Float (d),Progress (%),Critical,Predecessors,Responsible Party
"T101","Earthworks Site Cut","1.0 Earthworks",10,10,2026-03-01,2026-03-12,2026-03-01,2026-03-12,0,0,YES,"T103:FS","Main Contractor"
"T102","Drainage Pipe Bedding","1.0 Earthworks",15,15,2026-03-13,2026-03-31,2026-03-13,2026-03-31,0,0,YES,"T101:FS","Main Contractor"
"T103","Retaining Wall Base","1.0 Earthworks",10,10,2026-04-01,2026-04-12,2026-04-01,2026-04-12,0,0,YES,"T102:FS","Main Contractor"`;
      setInputText(circularCSV);
      setValidationErrors([]);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      setFormat('xlsx');
      const reader = new FileReader();
      reader.onload = (event) => {
        const buffer = event.target?.result as ArrayBuffer;
        const res = parseXLSXSchedule(buffer, programmeName, programmeType, dataDate, file.name);
        if (res.programme) {
          const previewCsv = generateCSVActivitySchedule(res.programme.activities);
          setInputText(previewCsv);
          setSuccessInfo(`Loaded Excel schedule "${file.name}" (${res.programme.activityCount} tasks parsed).`);
        } else if (res.parseErrors?.length) {
          setValidationErrors(res.parseErrors);
        }
      };
      reader.readAsArrayBuffer(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setInputText(content);
      if (file.name.endsWith('.json')) {
        setFormat('json');
      } else {
        setFormat('csv');
      }
    };
    reader.readAsText(file);
  };

  const handleProcessImport = () => {
    setValidationErrors([]);
    setWarnings([]);
    setSuccessInfo(null);

    if (!inputText.trim()) {
      setValidationErrors(['Schedule content is empty. Please paste schedule data or upload a CSV/JSON file.']);
      return;
    }

    let result;
    if (format === 'json') {
      result = parseJSONSchedule(inputText, programmeName, programmeType, dataDate, fileName);
    } else {
      result = parseCSVSchedule(inputText, programmeName, programmeType, dataDate, fileName);
    }

    if (!result.success || (result.validationReport && !result.validationReport.isValid)) {
      const errMsgs: string[] = [];
      if (result.parseErrors.length > 0) {
        errMsgs.push(...result.parseErrors);
      }
      if (result.validationReport?.errors) {
        result.validationReport.errors.forEach(err => {
          errMsgs.push(`[${err.code}] ${err.message} -> Action: ${err.suggestedAction}`);
        });
      }
      setValidationErrors(errMsgs);

      if (result.validationReport?.warnings) {
        setWarnings(result.validationReport.warnings.map(w => `[${w.code}] ${w.message}`));
      }
      return;
    }

    if (result.programme) {
      importProgramme(result.programme);
      setSuccessInfo(`Successfully imported "${result.programme.name}" with ${result.programme.activityCount} activities.`);
      setTimeout(() => {
        onClose();
      }, 1000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col rounded-lg border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Import Construction Programme Schedule
            </h2>
            <p className="text-xs text-slate-500">
              Deterministic validation of precedence networks, durations, and critical paths.
            </p>
          </div>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Quick Sample Loader Strip */}
          <div className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 p-3 text-xs">
            <span className="font-medium text-slate-700">Quick Test Datasets:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleLoadSample('baseline')}
                className="rounded border border-slate-300 bg-white px-2.5 py-1 text-slate-700 hover:bg-slate-100 transition"
              >
                Sample Rev 00 Baseline
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('update')}
                className="rounded border border-slate-300 bg-white px-2.5 py-1 text-slate-700 hover:bg-slate-100 transition"
              >
                Sample Rev 01 Forecast Update
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('invalid_cycle')}
                className="rounded border border-amber-300 bg-amber-50 px-2.5 py-1 text-amber-800 hover:bg-amber-100 transition"
                title="Tests circular precedence logic error detection"
              >
                Test Circular Logic Validation
              </button>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Programme Title
              </label>
              <input
                type="text"
                value={programmeName}
                onChange={e => setProgrammeName(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Programme Designation
              </label>
              <select
                value={programmeType}
                onChange={e => setProgrammeType(e.target.value as ProgrammeType)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden bg-white"
              >
                <option value="baseline">Baseline Programme (Clause 31)</option>
                <option value="revised">Revised Programme (Clause 32)</option>
                <option value="update">Progress Update Programme</option>
                <option value="as_built">As-Built Programme</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Schedule Data Date
              </label>
              <input
                type="date"
                value={dataDate}
                onChange={e => setDataDate(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Format & File Upload */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-semibold text-slate-700">Format:</span>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importFormat"
                  checked={format === 'csv'}
                  onChange={() => setFormat('csv')}
                  className="text-teal-600"
                />
                <span>CSV Schedule</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importFormat"
                  checked={format === 'xlsx'}
                  onChange={() => setFormat('xlsx')}
                  className="text-teal-600"
                />
                <span>Excel (.xlsx/.xls)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importFormat"
                  checked={format === 'json'}
                  onChange={() => setFormat('json')}
                  className="text-teal-600"
                />
                <span>Structured JSON</span>
              </label>
            </div>

            <div>
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition">
                <Upload className="h-3.5 w-3.5 text-slate-500" />
                <span>Upload Schedule File</span>
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls,.txt,.json,.xer"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Text Area */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Schedule Content ({fileName})</span>
              <span className="font-mono text-[11px]">{inputText.split('\n').filter(Boolean).length} lines</span>
            </div>
            <textarea
              rows={8}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Paste CSV rows (Activity ID, Activity Name, WBS, Original Duration, Planned Start, Planned Finish, Predecessors, etc.)"
              className="w-full rounded border border-slate-300 p-2.5 font-mono text-[11px] leading-relaxed text-slate-800 focus:border-teal-500 focus:outline-hidden bg-slate-50"
            />
          </div>

          {/* Validation Feedback */}
          {validationErrors.length > 0 && (
            <div className="rounded border border-red-200 bg-red-50 p-3 space-y-1 text-xs text-red-800">
              <div className="flex items-center gap-1.5 font-bold text-red-900">
                <AlertOctagon className="h-4 w-4 shrink-0 text-red-600" />
                <span>Schedule Import Rejected — Validation Errors Found:</span>
              </div>
              <ul className="list-disc pl-5 space-y-1">
                {validationErrors.map((err, idx) => (
                  <li key={idx} className="font-mono text-[11px]">{err}</li>
                ))}
              </ul>
            </div>
          )}

          {warnings.length > 0 && (
            <div className="rounded border border-amber-200 bg-amber-50 p-3 space-y-1 text-xs text-amber-800">
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <Info className="h-4 w-4 shrink-0 text-amber-600" />
                <span>Schedule Warnings (Source Values Retained):</span>
              </div>
              <ul className="list-disc pl-5 space-y-0.5">
                {warnings.map((w, idx) => (
                  <li key={idx} className="font-mono text-[11px]">{w}</li>
                ))}
              </ul>
            </div>
          )}

          {successInfo && (
            <div className="rounded border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>{successInfo}</span>
            </div>
          )}

          {/* Extensible Adapter Architecture Status Matrix */}
          <div className="rounded border border-slate-200 p-3 text-xs bg-slate-50">
            <span className="font-semibold text-slate-700 block mb-1">
              Extensible Format Adapters Status
            </span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px]">
              {REGISTERED_ADAPTERS.map(ad => (
                <div key={ad.formatName} className="border border-slate-200 rounded p-1.5 bg-white">
                  <span className="font-semibold text-slate-800 block truncate" title={ad.formatName}>
                    {ad.formatName}
                  </span>
                  <span className={`text-[10px] uppercase font-mono font-medium block ${
                    ad.status === 'production_ready' ? 'text-emerald-600' : ad.status === 'beta_preview' ? 'text-teal-600' : 'text-slate-500'
                  }`}>
                    {ad.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-3 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleProcessImport}
            className="rounded bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 shadow-sm transition"
          >
            Validate & Ingest Programme
          </button>
        </div>
      </div>
    </div>
  );
}
