// DLAYQ — Forensic Rules Engine & Rule Test Runner
// Inspects and edits machine-readable decision rules R01 through R10 with version control & interactive test suite

'use client';

import React, { useState } from 'react';
import {
  Scale,
  Play,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  History,
  Info,
  Check,
  X,
  Code2,
  FileCode,
  Save,
  RotateCcw
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { ForensicRuleDefinition, RuleSeverity } from '../../lib/types';
import { runSingleRuleTest } from '../../lib/engine/rulesEngine';

export function ForensicRulesView() {
  const {
    forensicRules,
    updateForensicRule,
    ruleEvaluationResults,
    comparisonResult,
    delayEvents,
    evidenceDocuments,
    activeProject
  } = useDLAYQ();

  const [selectedRuleId, setSelectedRuleId] = useState<string>('R01');
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editSeverity, setEditSeverity] = useState<RuleSeverity>('major');
  const [editLogic, setEditLogic] = useState('');

  // Test Runner state
  const [testResult, setTestResult] = useState<{
    passed: boolean;
    actualResult: any;
    message: string;
  } | null>(null);

  const selectedRule = forensicRules.find(r => r.id === selectedRuleId) || forensicRules[0];
  const activeEval = ruleEvaluationResults.find(r => r.ruleId === selectedRule.id);

  const handleStartEdit = () => {
    setEditTitle(selectedRule.title);
    setEditDescription(selectedRule.description);
    setEditSeverity(selectedRule.severity);
    setEditLogic(selectedRule.logicDescription);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    updateForensicRule(selectedRule.id, {
      title: editTitle,
      description: editDescription,
      severity: editSeverity,
      logicDescription: editLogic
    });
    setIsEditing(false);
  };

  const handleRunRuleTest = () => {
    // Execute test runner against current active project context
    const res = runSingleRuleTest(
      selectedRule.id,
      {
        comparison: comparisonResult || undefined,
        delayEvents,
        evidenceDocuments,
        contractForm: activeProject.contractForm,
        rules: forensicRules
      },
      true // Expect triggered in demo
    );
    setTestResult(res);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Forensic Rules Engine</h1>
            <span className="font-mono text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded">
              Machine-Readable Decision System
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Deterministic decision rules (R01 to R10) stored separately from application code with version control.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              const exportData = {
                platform: 'DLAYQ Forensic Intelligence Platform',
                timestamp: new Date().toISOString(),
                projectReference: activeProject.reference,
                rulesetVersion: 'DLAYQ Rules Framework 2026.1',
                evaluations: ruleEvaluationResults
              };
              const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `dlayq_forensic_rules_trace_${activeProject.reference}.json`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
            title="Export all rule execution traces as structured JSON"
          >
            <FileCode className="h-3.5 w-3.5 text-slate-500" />
            <span>Export Rules Trace</span>
          </button>

          <button
            onClick={handleRunRuleTest}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0C1729] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#182338] transition shadow-xs"
          >
            <Play className="h-3.5 w-3.5 text-teal-400" />
            <span>Test Selected Rule</span>
          </button>
        </div>
      </div>

      {/* Rules Grid & Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): Rules Directory List */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider px-1">
            Rule Definitions Directory ({forensicRules.length} rules)
          </div>

          <div className="space-y-2">
            {forensicRules.map(rule => {
              const isSelected = rule.id === selectedRule.id;
              const evalRes = ruleEvaluationResults.find(r => r.ruleId === rule.id);

              return (
                <div
                  key={rule.id}
                  onClick={() => {
                    setSelectedRuleId(rule.id);
                    setIsEditing(false);
                    setTestResult(null);
                  }}
                  className={`cursor-pointer rounded-xl border p-3.5 transition shadow-2xs ${
                    isSelected
                      ? 'border-[#008C88] bg-white ring-2 ring-[#008C88]/15'
                      : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">{rule.id}</span>
                      <span className="text-[10px] font-mono text-slate-400">v{rule.version}</span>
                    </div>
                    <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.2 rounded ${
                      rule.severity === 'critical'
                        ? 'bg-red-100 text-red-800'
                        : rule.severity === 'major'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}>
                      {rule.severity}
                    </span>
                  </div>

                  <h3 className="mt-1 text-xs font-bold text-slate-900">
                    {rule.title}
                  </h3>

                  <p className="mt-1 text-[11px] text-slate-500 line-clamp-1">
                    {rule.description}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-100 pt-1.5">
                    <span>Approval Required: <strong>{rule.requiresApproval ? 'YES' : 'NO'}</strong></span>
                    {evalRes?.triggered && (
                      <span className="text-amber-700 font-semibold flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        Triggered
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (7 cols): Deep Rule Inspector, Editor & Test Runner */}
        <div className="lg:col-span-7 space-y-4">
          {/* Rule Detail Card */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                    {selectedRule.id}
                  </span>
                  <span className="font-mono text-xs text-teal-700 font-semibold bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                    Version {selectedRule.version}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Effective: {selectedRule.effectiveDate}
                  </span>
                </div>
                {isEditing ? (
                  <input
                    type="text"
                    value={editTitle}
                    onChange={e => setEditTitle(e.target.value)}
                    className="mt-2 w-full rounded border border-slate-300 p-1.5 text-sm font-bold text-slate-900 focus:outline-hidden"
                  />
                ) : (
                  <h2 className="mt-2 text-base font-bold text-slate-900">
                    {selectedRule.title}
                  </h2>
                )}
              </div>

              {!isEditing ? (
                <button
                  onClick={handleStartEdit}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900 border border-slate-300 rounded px-2.5 py-1 hover:bg-slate-50 transition"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit Rule</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="rounded border border-slate-300 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="inline-flex items-center gap-1 rounded bg-teal-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-800"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Version</span>
                  </button>
                </div>
              )}
            </div>

            {/* Description & Severity */}
            <div className="space-y-3">
              <div>
                <span className="text-slate-400 text-[11px] block uppercase font-semibold mb-1">
                  Rule Description
                </span>
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={editDescription}
                    onChange={e => setEditDescription(e.target.value)}
                    className="w-full rounded border border-slate-300 p-2 text-xs text-slate-900 focus:outline-hidden"
                  />
                ) : (
                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded border border-slate-200">
                    {selectedRule.description}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 text-[11px] block uppercase font-semibold mb-1">
                    Rule Severity
                  </span>
                  {isEditing ? (
                    <select
                      value={editSeverity}
                      onChange={e => setEditSeverity(e.target.value as RuleSeverity)}
                      className="w-full rounded border border-slate-300 p-1.5 text-xs text-slate-900 bg-white"
                    >
                      <option value="critical">Critical</option>
                      <option value="major">Major</option>
                      <option value="moderate">Moderate</option>
                      <option value="informational">Informational</option>
                    </select>
                  ) : (
                    <span className="font-semibold text-slate-800 uppercase">{selectedRule.severity}</span>
                  )}
                </div>

                <div>
                  <span className="text-slate-400 text-[11px] block uppercase font-semibold mb-1">
                    Expert Approval Gate
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedRule.requiresApproval ? 'Mandatory Peer Review' : 'Automated Diagnostic'}
                  </span>
                </div>
              </div>

              {/* Conditions & Input Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
                <div>
                  <span className="text-slate-400 text-[11px] block uppercase font-semibold mb-1">
                    Input Parameters Evaluated
                  </span>
                  <ul className="list-disc pl-4 space-y-0.5 text-[11px] font-mono text-slate-700">
                    {selectedRule.inputFields.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <span className="text-slate-400 text-[11px] block uppercase font-semibold mb-1">
                    Deterministic Evaluation Logic
                  </span>
                  {isEditing ? (
                    <textarea
                      rows={3}
                      value={editLogic}
                      onChange={e => setEditLogic(e.target.value)}
                      className="w-full rounded border border-slate-300 p-2 text-xs font-mono text-slate-900 focus:outline-hidden"
                    />
                  ) : (
                    <p className="text-[11px] font-mono text-slate-700 leading-snug">
                      {selectedRule.logicDescription}
                    </p>
                  )}
                </div>
              </div>

              {/* Forensic & Legal Explanation */}
              <div className="rounded border border-slate-200 bg-slate-50 p-3 space-y-1 text-xs">
                <span className="font-semibold text-slate-800 block">Forensic Context & Protocol Grounding:</span>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  {selectedRule.explanation}
                </p>
              </div>
            </div>

            {/* Version Revision History */}
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider">
                <History className="h-3.5 w-3.5 text-slate-500" />
                <span>Revision History ({selectedRule.revisionHistory?.length || 1})</span>
              </div>
              <div className="space-y-1 font-mono text-[11px]">
                {selectedRule.revisionHistory?.map((rev, i) => (
                  <div key={i} className="flex items-center justify-between text-slate-600 bg-slate-50 px-2 py-1 rounded">
                    <span>v{rev.version} · {rev.date} ({rev.author})</span>
                    <span className="text-[10px] text-slate-400 italic font-sans">{rev.summary}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Test Runner Output Box */}
          {testResult && (
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-teal-700" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Rule Test Runner Execution Trace
                  </h3>
                </div>
                <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded ${
                  testResult.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}>
                  {testResult.passed ? 'Test Passed' : 'Test Failed'}
                </span>
              </div>

              <p className="text-xs font-medium text-slate-800">
                {testResult.message}
              </p>

              <div className="rounded bg-slate-900 p-3 text-[11px] font-mono text-slate-200 space-y-1 overflow-x-auto">
                <div>{'// Rule Evaluation Output:'}</div>
                <div>Rule ID: {testResult.actualResult.ruleId} (v{testResult.actualResult.ruleVersion})</div>
                <div>Triggered: {String(testResult.actualResult.triggered)}</div>
                <div>Severity: {testResult.actualResult.severity}</div>
                <div>Evaluated At: {testResult.actualResult.evaluatedAt}</div>
                <div>Findings: {testResult.actualResult.findings[0]}</div>
                <div>Recommended Action: {testResult.actualResult.recommendedAction}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
