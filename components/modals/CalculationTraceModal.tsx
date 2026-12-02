// DLAYQ — Forensic Calculation Trace Modal
// Renders auditable mathematical and procedural derivation for every analytical finding
// In compliance with SCL Protocol Core Principle 4 & CPR Part 35

'use client';

import React, { useState } from 'react';
import {
  X,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  FileCode,
  Copy,
  Download,
  ShieldCheck,
  Calendar,
  Layers,
  ChevronRight
} from 'lucide-react';
import { CalculationTrace } from '../../lib/types';

interface Props {
  trace: CalculationTrace | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CalculationTraceModal({ trace, isOpen, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<'steps' | 'inputs' | 'rules' | 'raw'>('steps');
  const [copied, setCopied] = useState(false);

  if (!isOpen || !trace) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(trace, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(trace, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${trace.id.toLowerCase()}_calculation_trace.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col rounded-lg border border-slate-200 bg-white shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded bg-teal-600/30 text-teal-300 border border-teal-500/30 shrink-0">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-semibold text-teal-400 uppercase tracking-wider bg-teal-950/80 px-2 py-0.5 rounded border border-teal-800">
                  Audit Trace Ref: {trace.id}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {new Date(trace.calculatedAt).toLocaleString('en-GB', { timeZone: 'UTC' })} UTC
                </span>
              </div>
              <h2 className="text-base font-bold text-white tracking-tight mt-0.5">
                {trace.findingTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition"
              title="Copy JSON to clipboard"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition"
              title="Download Trace JSON"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
            </button>
            <button
              onClick={onClose}
              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Engine Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-6 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Analytical Engine:</span>
            <span className="font-mono text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded">
              {trace.engineVersion}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {trace.standardsCompliance.map((std, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded bg-teal-50 border border-teal-200 px-2 py-0.5 text-[10px] font-semibold text-teal-800"
              >
                <ShieldCheck className="h-3 w-3 text-teal-600" />
                <span>{std}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 px-6 bg-white text-xs">
          <button
            onClick={() => setActiveTab('steps')}
            className={`border-b-2 px-4 py-3 font-semibold transition ${
              activeTab === 'steps'
                ? 'border-teal-700 text-teal-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Mathematical Derivation ({trace.intermediateCalculations.length} Steps)
          </button>
          <button
            onClick={() => setActiveTab('inputs')}
            className={`border-b-2 px-4 py-3 font-semibold transition ${
              activeTab === 'inputs'
                ? 'border-teal-700 text-teal-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Verified Inputs & Calendars
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`border-b-2 px-4 py-3 font-semibold transition ${
              activeTab === 'rules'
                ? 'border-teal-700 text-teal-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Forensic Rules Applied ({trace.rulesEvaluated.length})
          </button>
          <button
            onClick={() => setActiveTab('raw')}
            className={`border-b-2 px-4 py-3 font-semibold transition ${
              activeTab === 'raw'
                ? 'border-teal-700 text-teal-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Audit JSON Schema
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'steps' && (
            <div className="space-y-6">
              {/* Final Result Card */}
              <div className="rounded-lg border border-teal-200 bg-teal-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 block">
                  Deterministic Analytical Conclusion
                </span>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {trace.finalResult.summary}
                </p>
                {trace.finalResult.entitlementClassification && (
                  <div className="mt-2 text-xs text-teal-900 font-medium border-t border-teal-200/60 pt-2">
                    Contractual Assessment: {trace.finalResult.entitlementClassification}
                  </div>
                )}
              </div>

              {/* Step by Step Breakdown */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Intermediate Precedence Calculations (Forward / Backward Pass)
                </h3>
                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
                  {trace.intermediateCalculations.map((step) => (
                    <div key={step.step} className="p-3.5 flex items-start gap-3 hover:bg-slate-50/60 transition">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-white text-[11px] font-mono font-bold shrink-0 mt-0.5">
                        {step.step}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">
                            {step.description}
                          </span>
                        </div>
                        {step.formula && (
                          <div className="mt-1 font-mono text-[11px] text-teal-800 bg-teal-50/70 border border-teal-100 px-2 py-0.5 rounded inline-block">
                            Formula: {step.formula}
                          </div>
                        )}
                        <div className="mt-1.5 font-mono text-xs font-semibold text-slate-800">
                          Result: {typeof step.value === 'object' ? JSON.stringify(step.value) : String(step.value)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Limitations */}
              {trace.limitations && trace.limitations.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-4 text-xs space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900">
                    <AlertTriangle className="h-4 w-4 text-amber-700" />
                    <span>Calculation Limitations & Caveats</span>
                  </div>
                  <ul className="list-disc pl-5 text-amber-950 space-y-1">
                    {trace.limitations.map((lim, idx) => (
                      <li key={idx}>{lim}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === 'inputs' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Input Parameters Provided to Network Solver
                </h3>
                <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                      <tr>
                        <th className="py-2.5 px-4">Parameter Name</th>
                        <th className="py-2.5 px-4">Provided Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                      {Object.entries(trace.inputs).map(([key, val]) => (
                        <tr key={key} className="hover:bg-slate-50/50">
                          <td className="py-2 px-4 font-semibold text-slate-700">{key}</td>
                          <td className="py-2 px-4 text-slate-900">
                            {Array.isArray(val) ? val.join(', ') : typeof val === 'object' ? JSON.stringify(val) : String(val)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Analytical Assumptions
                </h3>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1.5">
                  {trace.assumptions.map((ass, i) => (
                    <li key={i}>{ass}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Proprietary Forensic Rules Applied in Calculation
              </h3>
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
                {trace.rulesEvaluated.map((r) => (
                  <div key={r.ruleId} className="p-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded">
                          {r.ruleId} (v{r.version})
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          r.triggered ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {r.triggered ? 'Rule Triggered' : 'Not Triggered'}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-800">
                        {r.effect}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'raw' && (
            <div className="rounded border border-slate-300 bg-slate-900 p-4">
              <pre className="font-mono text-xs text-emerald-400 overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(trace, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3 text-xs text-slate-500">
          <span>DLAYQ Forensic Intelligence Platform · CPR Part 35 Compliant Trace</span>
          <button
            onClick={onClose}
            className="rounded bg-slate-800 px-4 py-1.5 font-semibold text-white hover:bg-slate-900 transition"
          >
            Close Trace
          </button>
        </div>
      </div>
    </div>
  );
}
