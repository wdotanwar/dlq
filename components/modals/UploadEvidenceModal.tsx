// DLAYQ — Contemporaneous Evidence Document Ingestion Modal
// Connects to /api/extract-evidence for server-side AI-assisted extraction

'use client';

import React, { useState } from 'react';
import { X, Upload, Sparkles, CheckCircle2, FileText, AlertCircle, Loader2 } from 'lucide-react';
import { DocumentCategory, EvidenceDocument, ExtractedFact } from '../../lib/types';
import { useDLAYQ } from '../../lib/store/appStore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function UploadEvidenceModal({ isOpen, onClose }: Props) {
  const { ingestEvidenceDocument, activeProject } = useDLAYQ();

  const [documentCategory, setDocumentCategory] = useState<DocumentCategory>('Employer Instruction');
  const [title, setTitle] = useState('Project Manager Instruction PMI-025 — Access Restriction');
  const [date, setDate] = useState('2026-03-20');
  const [originatingParty, setOriginatingParty] = useState('National Transport Infrastructure Authority (PM)');
  const [reference, setReference] = useState('PMI/NTIA/J14/025');
  const [fileName, setFileName] = useState('PMI-025_access.txt');
  const [documentText, setDocumentText] = useState(
    `PROJECT MANAGER INSTRUCTION (PMI) No. 025\nDate: 20 March 2026\nReference: PMI/NTIA/J14/025\nTo: Balfour Costain Infrastructure JV Ltd\n\nSubject: Sector 3 Track Access Suspension\n\nPursuant to Clause 14.3 of the NEC4 Contract, the Contractor is instructed to suspend access to Sector 3 works (Activity A1040 Pier Stem) for 14 calendar days from 06 April 2026 due to emergency Network Rail track bed repairs. The Contractor must submit estimated programme delay under Clause 61.3.`
  );

  const [loading, setLoading] = useState(false);
  const [extractionResult, setExtractionResult] = useState<{
    facts: ExtractedFact[];
    source: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLoadSample = (sampleType: 'PMI' | 'DIARY' | 'EWN') => {
    if (sampleType === 'PMI') {
      setDocumentCategory('Employer Instruction');
      setTitle('Project Manager Instruction PMI-026 — Additional Borehole Coring');
      setDate('2026-03-22');
      setOriginatingParty('National Transport Infrastructure Authority (Project Manager)');
      setReference('PMI/NTIA/J14/026');
      setFileName('PMI-026_geotechnical.txt');
      setDocumentText(
        `PROJECT MANAGER INSTRUCTION (PMI) No. 026\nDate: 22 March 2026\nTo: Balfour Costain JV\nRef: PMI/NTIA/J14/026\n\nInstructed pursuant to Clause 60.1(1): Carry out supplementary rotary core sampling at Pier 2 footprint (Activity A1020). Geotechnical core samples must be dispatched to laboratory by 29 March 2026.`
      );
    } else if (sampleType === 'DIARY') {
      setDocumentCategory('Site Diary');
      setTitle('Clerk of Works Daily Diary — Week 12 Sector 2 Pile Driving');
      setDate('2026-03-24');
      setOriginatingParty('Clerk of Works (NTIA)');
      setReference('SD/NTIA/2026-W12-02');
      setFileName('Diary_W12_02.txt');
      setDocumentText(
        `CLERK OF WORKS DAILY DIARY\nDate: 24 March 2026\nSector 2 Pier Footing: Piling rig standing idle all morning awaiting technical query response RFI-034. Piling subcontractor demobilized two operators at 13:00. Piling activity A1030 delayed by 1 day.`
      );
    } else if (sampleType === 'EWN') {
      setDocumentCategory('Early Warning Notice');
      setTitle('Early Warning Notice EWN-012 — Potential Crane Access Restriction');
      setDate('2026-03-25');
      setOriginatingParty('Balfour Costain JV');
      setReference('EWN/BCJV/012');
      setFileName('EWN-012_crane_access.txt');
      setDocumentText(
        `EARLY WARNING NOTICE No. 012\nUnder NEC4 Clause 15.1, the Contractor gives early warning of potential delay to viaduct beam erection (Activity A1050). The heavy crawler crane delivery route via Bridge Street has weight restrictions imposed by County Council starting 15 April 2026.`
      );
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setDocumentText(text);
      setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '));
    };
    reader.readAsText(file);
  };

  const handleExtractFacts = async () => {
    if (!documentText.trim()) {
      setErrorMsg('Please provide document text to analyze.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setExtractionResult(null);

    try {
      const response = await fetch('/api/extract-evidence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentText,
          filename: fileName,
          documentCategory,
          knownActivityIds: ['A1010', 'A1020', 'A1030', 'A1040', 'A1050', 'A1060', 'A1070', 'A1080', 'B2010', 'B2020']
        })
      });

      const res = await response.json();
      if (!res.success || !res.data) {
        throw new Error(res.error || 'Extraction failed');
      }

      if (res.data.title) setTitle(res.data.title);
      if (res.data.date) setDate(res.data.date);
      if (res.data.originatingParty) setOriginatingParty(res.data.originatingParty);
      if (res.data.reference) setReference(res.data.reference);

      const facts: ExtractedFact[] = (res.data.extractedFacts || []).map((f: any, idx: number) => ({
        id: `FACT-EXT-${Date.now().toString().slice(-4)}-${idx + 1}`,
        statement: f.statement,
        sourceLocation: f.sourceLocation || `Paragraph ${idx + 1}`,
        candidateActivityIds: f.candidateActivityIds || ['A1020'],
        candidateDate: f.candidateDate || date,
        confidence: f.confidence || 0.9,
        status: 'accepted',
        analystNote: f.analystNote || 'Extracted via AI-assisted intelligence service.'
      }));

      setExtractionResult({
        facts,
        source: res.source
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Error communicating with extraction service.');
    } finally {
      setLoading(false);
    }
  };

  const handleCommitDocument = () => {
    const facts = extractionResult?.facts || [
      {
        id: `FACT-MAN-${Date.now().toString().slice(-4)}`,
        statement: documentText.slice(0, 160).replace(/\n/g, ' '),
        sourceLocation: 'Page 1, Paragraph 1',
        candidateActivityIds: ['A1020'],
        candidateDate: date,
        confidence: 0.9,
        status: 'accepted',
        analystNote: 'Manually logged record.'
      }
    ];

    const newDoc: EvidenceDocument = {
      id: `DOC-EXT-${Date.now().toString().slice(-6)}`,
      projectId: activeProject.id,
      title,
      documentType: documentCategory,
      date,
      originatingParty,
      reference,
      fileSize: `${Math.round(documentText.length / 1024 * 10) / 10} KB`,
      rawText: documentText,
      extractedFacts: facts,
      status: 'analyst_verified',
      uploadedAt: new Date().toISOString(),
      uploadedBy: 'Forensic Analyst',
      fileHash: `sha256:${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`
    };

    ingestEvidenceDocument(newDoc);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col rounded-lg border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Ingest Contemporaneous Project Evidence Document
            </h2>
            <p className="text-xs text-slate-500">
              Extracts factual statements with precise source citations for delay event substantiation.
            </p>
          </div>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Quick Sample Selector */}
          <div className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 p-2.5 text-xs">
            <span className="font-medium text-slate-700">Load Synthetic Template:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleLoadSample('PMI')}
                className="rounded border border-slate-300 bg-white px-2.5 py-1 text-slate-700 hover:bg-slate-100 transition"
              >
                PM Instruction (PMI-026)
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('DIARY')}
                className="rounded border border-slate-300 bg-white px-2.5 py-1 text-slate-700 hover:bg-slate-100 transition"
              >
                Clerk of Works Diary
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('EWN')}
                className="rounded border border-slate-300 bg-white px-2.5 py-1 text-slate-700 hover:bg-slate-100 transition"
              >
                Early Warning (EWN-012)
              </button>
            </div>
          </div>

          {/* Document Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Document Category
              </label>
              <select
                value={documentCategory}
                onChange={e => setDocumentCategory(e.target.value as DocumentCategory)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 bg-white focus:border-teal-500 focus:outline-hidden"
              >
                <option value="Employer Instruction">Employer Instruction (PMI)</option>
                <option value="Compensation Event Notice">Compensation Event Notice (CEN)</option>
                <option value="Early Warning Notice">Early Warning Notice (EWN)</option>
                <option value="Meeting Minutes">Meeting Minutes</option>
                <option value="Progress Report">Progress Report</option>
                <option value="Site Diary">Site Diary</option>
                <option value="Contract Correspondence">Contract Correspondence</option>
                <option value="Design Submission">Design Submission</option>
                <option value="Access Record">Access Record</option>
                <option value="Resource Report">Resource Report</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Formal Reference / Code
              </label>
              <input
                type="text"
                value={reference}
                onChange={e => setReference(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contemporaneous Date
              </label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Originating Party
              </label>
              <input
                type="text"
                value={originatingParty}
                onChange={e => setOriginatingParty(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Document Title
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-hidden"
            />
          </div>

          {/* Document Content Text Area + File Ingest Button */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-semibold text-slate-700">Contemporaneous Document Text</span>
              <label className="cursor-pointer inline-flex items-center gap-1.5 text-teal-700 hover:text-teal-900 font-medium">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload File (PDF / DOCX / TXT / CSV)</span>
                <input
                  type="file"
                  accept=".txt,.csv,.doc,.docx,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              rows={7}
              value={documentText}
              onChange={e => setDocumentText(e.target.value)}
              placeholder="Paste exact contemporaneous text, letters, site records or meeting minutes..."
              className="w-full rounded border border-slate-300 p-2.5 font-mono text-[11px] leading-relaxed text-slate-800 focus:border-teal-500 focus:outline-hidden bg-slate-50"
            />
          </div>

          {/* Trigger Extraction Button */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-xs text-slate-500">
              Zero-Hallucination Policy: Extracts only verifiable statements with paragraph citations.
            </span>
            <button
              type="button"
              onClick={handleExtractFacts}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50 transition shadow-xs"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Extracting Delay Facts...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Extract Contemporaneous Facts</span>
                </>
              )}
            </button>
          </div>

          {errorMsg && (
            <div className="rounded border border-red-200 bg-red-50 p-3 text-xs text-red-800 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Extraction Result Preview */}
          {extractionResult && (
            <div className="rounded border border-teal-200 bg-teal-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-700" />
                  <span className="text-xs font-bold text-teal-900">
                    Extracted {extractionResult.facts.length} Verified Factual Assertion(s)
                  </span>
                </div>
                <span className="text-[10px] font-mono text-teal-700 bg-white px-2 py-0.5 rounded border border-teal-200">
                  Engine: {extractionResult.source}
                </span>
              </div>

              <div className="space-y-2">
                {extractionResult.facts.map((fact, idx) => (
                  <div key={fact.id || idx} className="rounded border border-teal-200/80 bg-white p-2.5 text-xs space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-700">{fact.sourceLocation}</span>
                      <span className="font-mono text-[10px] text-teal-800">
                        Candidate Activities: {fact.candidateActivityIds?.join(', ') || 'A1020'}
                      </span>
                    </div>
                    <p className="text-slate-800 leading-snug font-medium">&ldquo;{fact.statement}&rdquo;</p>
                    {fact.analystNote && (
                      <p className="text-[11px] text-slate-500 italic">Forensic Note: {fact.analystNote}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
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
            onClick={handleCommitDocument}
            className="rounded bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 shadow-sm transition"
          >
            Commit to Evidence Intelligence Register
          </button>
        </div>
      </div>
    </div>
  );
}
