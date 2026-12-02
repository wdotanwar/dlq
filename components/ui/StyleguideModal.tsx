// DLAYQ — Interactive Product UI Styleguide Component
// Faithful live implementation of attached Product UI Styleguide (image_b7712da5.png)

'use client';

import React, { useState } from 'react';
import {
  X,
  Search,
  ChevronDown,
  ChevronUp,
  Check,
  Sparkles,
  Sliders,
  Layers,
  Palette,
  Eye,
  Copy,
  CheckCircle2
} from 'lucide-react';

interface StyleguideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StyleguideModal({ isOpen, onClose }: StyleguideModalProps) {
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(0);
  const [toggleActive, setToggleActive] = useState(true);
  const [tabCounter, setTabCounter] = useState(3);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [searchVal, setSearchVal] = useState('Search invoices');

  if (!isOpen) return null;

  const copyToClipboard = (token: string, val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 1800);
  };

  const segments = ['Surcing', 'Radius', 'Elevation', 'Buttons', 'Focus ring'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[28px] border border-white/80 bg-gradient-to-b from-[#FFF7ED]/40 via-white to-[#F8FAFC] p-6 sm:p-8 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.25)] custom-scrollbar-light"
        onClick={e => e.stopPropagation()}
      >
        {/* Subtle grid pattern background overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#E2E8F0_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none opacity-40 rounded-[28px]" />

        {/* Modal Top Bar */}
        <div className="relative flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-sans font-medium text-slate-400">Vertical Attitude</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-semibold">
              9:16
            </span>
          </div>
          <button
            onClick={onClose}
            className="tactile-circular-btn h-8 w-8 text-slate-500 hover:text-slate-900"
            title="Close styleguide"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Hero Title */}
        <div className="relative mt-5 mb-8">
          <h1 className="text-4xl sm:text-5xl font-heading font-extrabold text-[#111827] tracking-tight leading-[1.08]">
            Product UI<br />Styleguide
          </h1>
          <p className="text-xs text-slate-500 mt-2 font-sans">
            Universal tactile design system tokens, lighting elevations, and interactive components.
          </p>
        </div>

        {/* Section 1: Color tokens & Spacing */}
        <div className="relative space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Primary Color Token */}
            <div>
              <span className="text-[13px] font-heading font-semibold text-[#111827] block mb-2">
                Color tokens
              </span>
              <button
                onClick={() => copyToClipboard('primary-orange', '#FA5A1E')}
                className="w-full h-20 rounded-[18px] bg-gradient-to-br from-[#FF6F2B] via-[#FA5A1E] to-[#EE460D] p-4 text-left shadow-[0_12px_24px_-4px_rgba(245,90,30,0.42),inset_0_1px_1px_rgba(255,255,255,0.45)] border border-white/20 flex flex-col justify-end group transition-transform active:scale-98"
              >
                <div className="flex items-center justify-between text-white">
                  <span className="text-[13px] font-heading font-semibold">Primary</span>
                  <span className="text-[11px] opacity-80 group-hover:opacity-100">
                    {copiedToken === 'primary-orange' ? 'Copied!' : '#FA5A1E'}
                  </span>
                </div>
              </button>
            </div>

            {/* Typography Scale / Radius */}
            <div>
              <span className="text-[13px] font-heading font-semibold text-[#111827] block mb-2">
                Typography scale
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyToClipboard('dark-radius', '#121826')}
                  className="flex-1 h-20 rounded-[18px] bg-[#121826] p-4 text-left shadow-[0_8px_20px_-2px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.15)] border border-[#232F46] flex flex-col justify-end group transition-transform active:scale-98"
                >
                  <div className="flex items-center justify-between text-white">
                    <span className="text-[13px] font-heading font-semibold">Radius</span>
                    <span className="text-[11px] text-slate-400">18px</span>
                  </div>
                </button>
                <div className="w-12 h-20 rounded-[18px] bg-gradient-to-b from-white/90 to-slate-200/80 border border-white shadow-[0_6px_16px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,1)]" />
              </div>
            </div>

            {/* Spacing Card */}
            <div>
              <span className="text-[13px] font-heading font-semibold text-[#111827] block mb-2">
                Spacing
              </span>
              <div className="h-20 rounded-[18px] bg-white border border-slate-200/80 p-3 shadow-[0_8px_20px_-2px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,1)] flex flex-col items-center justify-between">
                <div className="w-6 h-1 rounded-full bg-slate-300" />
                <div className="w-16 h-5 rounded-full bg-gradient-to-r from-[#FF6F2B] to-[#FA5A1E] shadow-[0_3px_8px_rgba(245,90,30,0.35)] flex items-center justify-center">
                  <div className="w-2.5 h-1 rounded-full bg-white/70" />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Buttons & Connected Gradient Segmented Bar */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13px] font-heading font-semibold text-[#111827]">
                Buttons
              </span>
              <span className="text-[13px] font-heading font-semibold text-[#111827]">
                Elevation
              </span>
            </div>

            {/* The 5-stage continuous flowing gradient bar */}
            <div className="relative flex w-full rounded-[18px] overflow-hidden p-1 bg-gradient-to-r from-[#141B26] via-[#48576E] via-50% via-[#9EADC2] to-[#EDF2FA] shadow-[0_8px_24px_-4px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.25)] border border-slate-400/30">
              {segments.map((seg, idx) => {
                const isDark = idx < 3;
                const isSelected = activeSegmentIndex === idx;

                return (
                  <button
                    key={seg}
                    onClick={() => setActiveSegmentIndex(idx)}
                    className={`flex-1 py-3 px-2 text-center text-xs font-heading transition-all duration-150 rounded-xl relative ${
                      isDark ? 'text-white' : 'text-slate-800'
                    } ${isSelected ? 'font-bold scale-[1.03] shadow-md bg-white/15 backdrop-blur-xs' : 'font-medium opacity-90 hover:opacity-100'}`}
                  >
                    <span className="truncate block">{seg}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Inputs & Chips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Inputs 2x2 grid of pills */}
            <div>
              <span className="text-[13px] font-heading font-semibold text-[#111827] block mb-2">
                Inputs
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {['Primary', 'Surface', 'Border', 'Focus ring'].map((inp, i) => (
                  <div
                    key={inp}
                    className={`h-11 rounded-full flex items-center justify-center text-xs font-heading font-medium transition ${
                      i === 0
                        ? 'bg-white border border-slate-200/90 shadow-[0_4px_12px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,1)] text-slate-800'
                        : i === 3
                        ? 'bg-white border-2 border-[#FA5A1E] shadow-[0_0_0_3px_rgba(250,90,30,0.15)] text-[#FA5A1E]'
                        : 'bg-white/80 border border-slate-200/70 shadow-2xs text-slate-600'
                    }`}
                  >
                    {inp}
                  </div>
                ))}
              </div>
            </div>

            {/* Chips & 3D Toggle Switch */}
            <div>
              <span className="text-[13px] font-heading font-semibold text-[#111827] block mb-2">
                Chips
              </span>
              <div className="flex items-center gap-3">
                {/* Surface Chip with metallic bevel */}
                <div className="tactile-chip py-2 px-5 text-slate-800 font-semibold cursor-default">
                  Surface
                </div>

                {/* 3D Realistic Toggle Switch */}
                <button
                  onClick={() => setToggleActive(!toggleActive)}
                  className={`w-16 h-9 rounded-full p-1 transition-all duration-200 relative flex items-center shadow-[inset_0_2px_4px_rgba(0,0,0,0.5),0_2px_6px_rgba(0,0,0,0.15)] border ${
                    toggleActive ? 'bg-[#121826] border-[#222E44]' : 'bg-slate-300 border-slate-400'
                  }`}
                  title="Toggle 3D switch"
                >
                  <div
                    className={`h-7 w-7 rounded-full tactile-sphere-thumb transition-transform duration-200 flex items-center justify-center ${
                      toggleActive ? 'translate-x-7' : 'translate-x-0'
                    }`}
                  >
                    <div className="w-2 h-2 rounded-full bg-white/60 blur-[0.5px]" />
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Section 4: Tabs (Dark Segmented Pill & Light Search Pill) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Dark Tactile Tab Bar with chevron, counter, and switch */}
            <div>
              <span className="text-[13px] font-heading font-semibold text-[#111827] block mb-2">
                Tabs
              </span>
              <div className="tactile-dark-pill p-1.5 gap-2 w-fit">
                {/* Chevron selector */}
                <div className="h-8 w-10 rounded-full bg-[#1C2538] flex items-center justify-center text-slate-300 shadow-inner">
                  <div className="flex flex-col items-center leading-none">
                    <ChevronUp className="h-3 w-3 -mb-0.5 text-slate-400" />
                    <div className="w-2.5 h-[1.5px] bg-slate-400" />
                  </div>
                </div>

                {/* Counter Pill */}
                <button
                  onClick={() => setTabCounter(c => (c >= 9 ? 1 : c + 1))}
                  className="h-8 px-3.5 rounded-full bg-[#1C2538] text-white text-xs font-heading font-semibold flex items-center justify-center hover:bg-[#253149] transition"
                  title="Click to increment counter"
                >
                  {tabCounter}
                </button>

                {/* Tactile Neon-Lime Toggle */}
                <div
                  onClick={() => setToggleActive(!toggleActive)}
                  className={`w-12 h-8 rounded-full p-0.5 cursor-pointer flex items-center transition-colors ${
                    toggleActive ? 'bg-white' : 'bg-slate-600'
                  }`}
                >
                  <div
                    className={`h-7 w-7 rounded-full transition-transform duration-150 ${
                      toggleActive
                        ? 'translate-x-4 bg-gradient-to-tr from-[#65A30D] to-[#84CC16] shadow-[0_2px_8px_rgba(132,204,22,0.6)]'
                        : 'translate-x-0 bg-slate-400'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Light Search Pill with elevated circular button */}
            <div>
              <span className="text-[13px] font-heading font-semibold text-[#111827] block mb-2">
                Tabs
              </span>
              <div className="tactile-search-bar">
                <input
                  type="text"
                  value={searchVal}
                  onChange={e => setSearchVal(e.target.value)}
                  placeholder="Search invoices"
                  className="w-full bg-transparent text-xs font-sans text-slate-800 placeholder-slate-400 focus:outline-none"
                />
                <button className="tactile-circular-btn ml-1 shrink-0" title="Execute Search">
                  <Search className="h-3.5 w-3.5 text-slate-600" />
                </button>
              </div>
            </div>
          </div>

          {/* Section 5: Alerts & Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
            {/* Alerts pill card */}
            <div>
              <span className="text-[13px] font-heading font-semibold text-[#111827] block mb-2">
                Alerts
              </span>
              <div className="tactile-card p-3.5 px-5 flex items-center justify-between text-xs font-heading font-medium text-slate-800">
                <span>Overview, Billing, Team</span>
              </div>
            </div>

            {/* Cards container with recessed inner */}
            <div>
              <span className="text-[13px] font-heading font-semibold text-[#111827] block mb-2">
                Cards
              </span>
              <div className="tactile-card p-3 px-4 bg-gradient-to-b from-white to-[#F8FAFC]">
                <div className="tactile-card-recessed p-2 px-3 text-xs font-sans text-slate-500">
                  Search invoices
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Footnote / Calibration Bar */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>DLAYQ Product UI Styleguide · Calibrated System</span>
            <span>Elevation: 10–24px Soft Diffusion</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StyleguideModal;
