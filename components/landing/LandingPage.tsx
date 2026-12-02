// DLAYQ — Forensic Delay Intelligence Platform
// Editorial Home & Landing Page with Workspace Sign-Up & Sign-In Gate

'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileCheck2,
  GitCompare,
  Lock,
  Scale,
  ShieldCheck
} from 'lucide-react';
import { useDLAYQ } from '../../lib/store/appStore';
import { UserRole } from '../../lib/types';

import viaductImg from '../../src/assets/images/viaduct_bridge_site_1795367621665.jpg';
import hospitalImg from '../../src/assets/images/hospital_wing_construction_1795367622105.jpg';
import industrialImg from '../../src/assets/images/industrial_factory_site_1795367622338.jpg';
import datacentreImg from '../../src/assets/images/datacentre_infrastructure_hub_1795367621287.jpg';

type LandingScreenMode = 'home' | 'auth';
type AuthTab = 'signup' | 'signin';

const ROLE_OPTIONS: {
  id: UserRole;
  label: string;
  scope: string;
}[] = [
  {
    id: 'analyst',
    label: 'Delay Analyst',
    scope: 'CPM schedules, evidence fact review & claim drafting'
  },
  {
    id: 'reviewer',
    label: 'CPR 35 Reviewer',
    scope: 'Independent causation audit & Gatekeeper R10 sign-off'
  },
  {
    id: 'admin',
    label: 'Workspace Admin',
    scope: 'Team governance, RBAC matrix & audit archive'
  }
];

export function LandingPage() {
  const { signUpUser, signInUser, signInWithDemoRole } = useDLAYQ();

  const [screenMode, setScreenMode] = useState<LandingScreenMode>('home');
  const [authTab, setAuthTab] = useState<AuthTab>('signup');

  // Sign-Up Form State
  const [fullName, setFullName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('analyst');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [showSignUpPwd, setShowSignUpPwd] = useState(false);

  // Sign-In Form State
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPwd, setShowSignInPwd] = useState(false);

  const [authError, setAuthError] = useState<string | null>(null);

  const openAuthScreen = (tab: AuthTab) => {
    setAuthTab(tab);
    setAuthError(null);
    setScreenMode('auth');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const result = signUpUser({
      name: fullName,
      email: signUpEmail,
      password: signUpPassword,
      organisation,
      role: selectedRole
    });
    if (!result.ok && result.error) {
      setAuthError(result.error);
    }
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const result = signInUser(signInEmail, signInPassword);
    if (!result.ok && result.error) {
      setAuthError(result.error);
    }
  };

  const renderAuthPanel = (compactHeading: boolean) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-soft">
      {/* Segmented Auth Mode Switcher */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className={`${compactHeading ? 'text-[22px]' : 'text-[26px]'} font-heading font-bold tracking-tight text-[#172238]`}>
            {authTab === 'signup' ? 'Create Your DLAYQ Workspace' : 'Sign In to Workspace'}
          </h2>
          <p className="mt-1 text-[13.5px] font-sans text-[#526179]">
            {authTab === 'signup'
              ? 'Register your practitioner profile to enter the forensic cockpit.'
              : 'Access your active matters, CPM schedules, and audit ledger.'}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setAuthTab('signup');
              setAuthError(null);
            }}
            className={`px-3.5 py-1.5 text-[12.5px] font-heading font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              authTab === 'signup'
                ? 'bg-white text-[#172238] shadow-soft-sm'
                : 'text-[#526179] hover:text-[#172238]'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab('signin');
              setAuthError(null);
            }}
            className={`px-3.5 py-1.5 text-[12.5px] font-heading font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              authTab === 'signin'
                ? 'bg-white text-[#172238] shadow-soft-sm'
                : 'text-[#526179] hover:text-[#172238]'
            }`}
          >
            Sign In
          </button>
        </div>
      </div>

      {authError && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-sans text-rose-800"
        >
          {authError}
        </div>
      )}

      {authTab === 'signup' ? (
        <form onSubmit={handleSignUpSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="signup-name" className="block text-[12.5px] font-sans font-medium text-[#172238]">
                Full Name &amp; Credentials
              </label>
              <input
                id="signup-name"
                type="text"
                required
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="e.g. David Mercer MRICS"
                className="w-full h-10 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 text-[14px] font-sans text-[#172238] placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-org" className="block text-[12.5px] font-sans font-medium text-[#172238]">
                Organisation / Chambers
              </label>
              <input
                id="signup-org"
                type="text"
                required
                value={organisation}
                onChange={e => setOrganisation(e.target.value)}
                placeholder="e.g. Mercer Infrastructure Advisory"
                className="w-full h-10 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 text-[14px] font-sans text-[#172238] placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="signup-email" className="block text-[12.5px] font-sans font-medium text-[#172238]">
                Work Email
              </label>
              <input
                id="signup-email"
                type="email"
                required
                value={signUpEmail}
                onChange={e => setSignUpEmail(e.target.value)}
                placeholder="name@firm.co.uk"
                className="w-full h-10 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 text-[14px] font-sans text-[#172238] placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-password" className="block text-[12.5px] font-sans font-medium text-[#172238]">
                Password (min 6 characters)
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showSignUpPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={signUpPassword}
                  onChange={e => setSignUpPassword(e.target.value)}
                  placeholder="Create a secure password"
                  className="w-full h-10 rounded-lg border border-slate-200 bg-slate-50/70 pl-3.5 pr-10 text-[14px] font-sans text-[#172238] placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => setShowSignUpPwd(prev => !prev)}
                  aria-label={showSignUpPwd ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#172238] cursor-pointer"
                >
                  {showSignUpPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <span className="block text-[12.5px] font-sans font-medium text-[#172238]">
              Workspace Role &amp; Governance Track
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {ROLE_OPTIONS.map(role => {
                const active = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role.id)}
                    className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#2563EB] bg-blue-50/60 text-[#172238]'
                        : 'border-slate-200 bg-white hover:border-slate-300 text-[#526179]'
                    }`}
                  >
                    <div className="text-[13px] font-heading font-bold text-[#172238]">
                      {role.label}
                    </div>
                    <div className="mt-0.5 text-[11.5px] font-sans text-[#526179] leading-snug">
                      {role.scope}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-6 text-[14px] font-heading font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Create Account &amp; Enter Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthTab('signin');
                setAuthError(null);
              }}
              className="text-[13px] font-sans text-[#526179] hover:text-[#172238] hover:underline underline-offset-4 cursor-pointer text-left sm:text-right"
            >
              Already registered? Sign in
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-6 space-y-6">
          <form onSubmit={handleSignInSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="signin-email" className="block text-[12.5px] font-sans font-medium text-[#172238]">
                Work Email
              </label>
              <input
                id="signin-email"
                type="email"
                required
                value={signInEmail}
                onChange={e => setSignInEmail(e.target.value)}
                placeholder="s.jenkins@dlayq-forensics.co.uk"
                className="w-full h-10 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 text-[14px] font-sans text-[#172238] placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signin-password" className="block text-[12.5px] font-sans font-medium text-[#172238]">
                Password
              </label>
              <div className="relative">
                <input
                  id="signin-password"
                  type={showSignInPwd ? 'text' : 'password'}
                  required
                  value={signInPassword}
                  onChange={e => setSignInPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-10 rounded-lg border border-slate-200 bg-slate-50/70 pl-3.5 pr-10 text-[14px] font-sans text-[#172238] placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => setShowSignInPwd(prev => !prev)}
                  aria-label={showSignInPwd ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#172238] cursor-pointer"
                >
                  {showSignInPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-6 text-[14px] font-heading font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Sign In to Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthTab('signup');
                  setAuthError(null);
                }}
                className="text-[13px] font-sans text-[#526179] hover:text-[#172238] hover:underline underline-offset-4 cursor-pointer text-left sm:text-right"
              >
                New to DLAYQ? Create account
              </button>
            </div>
          </form>

          {/* Direct Demo Workspace Seat Entry */}
          <div className="pt-5 border-t border-slate-100 space-y-2.5">
            <div className="text-[12px] font-sans text-[#64748B]">
              Or enter immediately using a pre-provisioned UK forensic seat:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => signInWithDemoRole('analyst')}
                className="h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300 text-[12px] font-heading font-semibold text-[#172238] transition-colors cursor-pointer whitespace-nowrap truncate"
              >
                Sarah Jenkins (Analyst)
              </button>
              <button
                type="button"
                onClick={() => signInWithDemoRole('reviewer')}
                className="h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300 text-[12px] font-heading font-semibold text-[#172238] transition-colors cursor-pointer whitespace-nowrap truncate"
              >
                Alistair Sterling (CPR 35)
              </button>
              <button
                type="button"
                onClick={() => signInWithDemoRole('admin')}
                className="h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300 text-[12px] font-heading font-semibold text-[#172238] transition-colors cursor-pointer whitespace-nowrap truncate"
              >
                Eleanor Campbell (Admin)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172238] font-sans flex flex-col">
      {/* =====================================================================
          TOP NAVIGATION BAR (3-Zone Contract: Brand · Nav Links · 1 CTA)
         ===================================================================== */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1280px] h-full px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single Clean Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setScreenMode('home');
              if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2"
            aria-label="DLAYQ Home"
          >
            <Image
              src="/assets/aistudio/dlayq_74888117.png"
              alt="DLAYQ"
              width={116}
              height={28}
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain"
              priority
            />
          </button>

          {/* Zone 2: Concise Single-Line Text Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-[14px] font-heading font-medium text-[#526179]">
            <a
              href="#platform"
              onClick={() => setScreenMode('home')}
              className="hover:text-[#172238] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Platform
            </a>
            <a
              href="#methodology"
              onClick={() => setScreenMode('home')}
              className="hover:text-[#172238] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Methodology
            </a>
            <a
              href="#outcomes"
              onClick={() => setScreenMode('home')}
              className="hover:text-[#172238] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Outcomes
            </a>
            <a
              href="#governance"
              onClick={() => setScreenMode('home')}
              className="hover:text-[#172238] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Governance
            </a>
            <button
              type="button"
              onClick={() => openAuthScreen('signin')}
              className="hover:text-[#172238] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => openAuthScreen('signup')}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-4 text-[13px] font-heading font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          FOCUSED SIGN-UP / SIGN-IN SCREEN
         ===================================================================== */}
      {screenMode === 'auth' ? (
        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="flex-1 mx-auto w-full max-w-[1280px] px-6 py-10 lg:py-14"
        >
          <div className="mb-6">
            <button
              type="button"
              onClick={() => setScreenMode('home')}
              className="inline-flex items-center gap-2 text-[13.5px] font-heading font-semibold text-[#526179] hover:text-[#172238] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left 5 cols: Architectural Brief */}
            <div className="lg:col-span-5 rounded-2xl bg-[#0B1324] text-white overflow-hidden flex flex-col justify-between">
              <div className="relative h-52 w-full bg-slate-900">
                <Image
                  src={viaductImg}
                  alt="M1 Junction 14 Viaduct infrastructure construction site"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1324] via-[#0B1324]/45 to-transparent" />
                <div className="absolute bottom-4 left-6 right-6">
                  <div className="text-[12px] font-sans text-slate-300">
                    United Kingdom Forensic Delay Workspace
                  </div>
                  <h1 className="mt-1 text-[22px] font-heading font-bold leading-snug text-white">
                    Deterministic CPM &amp; Evidence Intelligence
                  </h1>
                </div>
              </div>

              <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <GitCompare className="h-4 w-4 text-[#38BDF8] mt-1 shrink-0" />
                    <div>
                      <div className="text-[14px] font-heading font-semibold text-white">
                        Baseline vs. As-Built Schedule Engine
                      </div>
                      <p className="text-[13px] font-sans text-slate-300 mt-0.5 leading-relaxed">
                        Parse Primavera P6 XER and MS Project XML schedules across full time windows.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Scale className="h-4 w-4 text-[#38BDF8] mt-1 shrink-0" />
                    <div>
                      <div className="text-[14px] font-heading font-semibold text-white">
                        SCL Protocol &amp; NEC4 Rule Evaluation
                      </div>
                      <p className="text-[13px] font-sans text-slate-300 mt-0.5 leading-relaxed">
                        Quantify concurrent delay windows and contractor vs. employer prolongation shares.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <ShieldCheck className="h-4 w-4 text-teal-400 mt-1 shrink-0" />
                    <div>
                      <div className="text-[14px] font-heading font-semibold text-white">
                        CPR Part 35 Independent Review
                      </div>
                      <p className="text-[13px] font-sans text-slate-300 mt-0.5 leading-relaxed">
                        Maintain cryptographic audit logs and role-separated expert certification.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 text-[12px] font-sans text-slate-400 tabular-nums">
                  6 UK Infrastructure Matters · 14-Point DCMA Audit · PDF Dossiers
                </div>
              </div>
            </div>

            {/* Right 7 cols: Sign Up / Sign In Form */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              {renderAuthPanel(false)}
            </div>
          </div>
        </motion.main>
      ) : (
        /* ===================================================================
           EDITORIAL LANDING / HOME PAGE
           Flow: Proposition -> Mechanism -> Proof -> Conversion / Sign Up
           =================================================================== */
        <main className="flex-1">
          {/* SECTION 1: HERO PROPOSITION */}
          <section id="platform" className="mx-auto max-w-[1280px] px-6 pt-12 pb-14 lg:pt-16 lg:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Left 6 cols: Value Proposition & Primary Action */}
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <div className="text-[13px] font-sans font-medium text-[#526179] flex flex-wrap items-center gap-2">
                  <span className="font-heading font-bold text-[#2563EB]">Forensic Delay Intelligence</span>
                  <span aria-hidden="true">·</span>
                  <span>SCL Protocol 2nd Edition</span>
                  <span aria-hidden="true">·</span>
                  <span>NEC4, JCT &amp; FIDIC</span>
                </div>

                <h1
                  className="font-heading font-bold tracking-tight text-[#172238] leading-[1.08] text-balance max-w-2xl"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
                >
                  Forensic delay analysis built for UK construction disputes.
                </h1>

                <p className="text-[16px] font-sans text-[#475569] leading-[1.65] max-w-xl">
                  Reconcile Primavera P6 and MS Project baselines against contemporaneous site evidence, calculate critical path variance, and compile tribunal-ready dossiers in one structured workspace.
                </p>

                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <button
                    type="button"
                    onClick={() => openAuthScreen('signup')}
                    className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-6 text-[14.5px] font-heading font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Create Workspace Account</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openAuthScreen('signin')}
                    className="text-[14px] font-heading font-semibold text-[#172238] hover:text-[#2563EB] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Sign in to existing account &rarr;
                  </button>
                </div>

                <div className="pt-2 text-[13px] font-sans text-[#64748B]">
                  Supports Primavera P6 XER, MS Project XML, DCMA 14-point audits, and CPR Part 35 review workflows.
                </div>
              </div>

              {/* Right 6 cols: Dominant Architectural Visual Carrier */}
              <div className="lg:col-span-6">
                <div className="relative h-[380px] lg:h-full min-h-[400px] w-full rounded-2xl overflow-hidden bg-gradient-to-br from-[#0B1324] to-[#1E293B] border border-slate-200/80">
                  <Image
                    src={viaductImg}
                    alt="Viaduct civil engineering construction programme under forensic review"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                    referrerPolicy="no-referrer"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1324]/92 via-[#0B1324]/30 to-transparent" />

                  <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-[#0B1324]/88 backdrop-blur-md border border-slate-700/70 p-4 text-white">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-sans text-slate-300 tabular-nums">
                      <span>DLAYQ-INF-2026-01 · M1 Junction 14 Viaduct Widening</span>
                      <span className="text-amber-300 font-semibold">NEC4 ECC Option A</span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-4 pt-3 border-t border-slate-700/70 tabular-nums">
                      <div>
                        <span className="block text-[11px] text-slate-400">Critical Slippage</span>
                        <strong className="text-[18px] font-heading text-white">+28 days</strong>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-400">DCMA Logic Score</span>
                        <strong className="text-[18px] font-heading text-teal-400">94%</strong>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-400">Prolongation Model</span>
                        <strong className="text-[18px] font-heading text-white">£238,000</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Quantified Proof Strip directly below Hero */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <div className="p-5">
                <div className="text-[22px] font-heading font-bold text-[#172238] tabular-nums">14-Point</div>
                <div className="mt-1 text-[13px] font-sans text-[#526179]">
                  DCMA schedule integrity check &amp; logic remediation
                </div>
              </div>
              <div className="p-5">
                <div className="text-[22px] font-heading font-bold text-[#172238] tabular-nums">10 Forensic Rules</div>
                <div className="mt-1 text-[13px] font-sans text-[#526179]">
                  Deterministic SCL Protocol &amp; NEC4 causation tests
                </div>
              </div>
              <div className="p-5">
                <div className="text-[22px] font-heading font-bold text-[#172238] tabular-nums">SHA-256</div>
                <div className="mt-1 text-[13px] font-sans text-[#526179]">
                  Tamper-evident hash chain across site records &amp; exports
                </div>
              </div>
              <div className="p-5">
                <div className="text-[22px] font-heading font-bold text-[#172238] tabular-nums">CPR Part 35</div>
                <div className="mt-1 text-[13px] font-sans text-[#526179]">
                  Role-separated Independent Expert sign-off gatekeeper
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: MECHANISM & CAPABILITIES (Asymmetric Bento Grid) */}
          <section id="methodology" className="border-t border-slate-200/80 bg-white py-16 lg:py-20">
            <div className="mx-auto max-w-[1280px] px-6 space-y-10">
              <div className="max-w-2xl space-y-2">
                <div className="text-[13px] font-heading font-bold text-[#2563EB]">
                  Forensic Methodology
                </div>
                <h2 className="text-[28px] lg:text-[34px] font-heading font-bold tracking-tight text-[#172238] text-balance leading-tight">
                  How DLAYQ establishes defensible delay causation
                </h2>
                <p className="text-[15px] font-sans text-[#526179] leading-relaxed">
                  Every calculation step links critical-path schedule movement to verified contemporaneous records—eliminating black-box assumptions.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Card 01 (7 cols): CPM & Window Analysis + Visual Timeline Preview */}
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 lg:p-7 flex flex-col justify-between space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-[19px] font-heading font-bold text-[#172238]">
                      01. Deterministic CPM &amp; Time-Window Engine
                    </h3>
                    <p className="text-[14px] font-sans text-[#526179] leading-relaxed max-w-xl">
                      Compare Baseline Rev 00 against monthly progress updates to isolate float erosion, logic changes, and critical-path migration across defined time slices.
                    </p>
                  </div>

                  {/* Clean Graphic Bar Timeline Illustration */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 tabular-nums">
                    <div className="flex items-center justify-between text-[12px] font-sans text-[#64748B]">
                      <span>Sample Critical Activity Variance · A1020 Pier 2 Substructure</span>
                      <span className="font-heading font-bold text-rose-600">+28d Critical Slippage</span>
                    </div>
                    <div className="space-y-2.5">
                      <div>
                        <div className="flex justify-between text-[12px] font-sans mb-1">
                          <span className="font-medium text-[#172238]">Baseline Plan (Rev 00)</span>
                          <span className="text-[#526179]">Finish 2026-10-30</span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full rounded-full bg-[#0F172A]" style={{ width: '72%' }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[12px] font-sans mb-1">
                          <span className="font-medium text-[#172238]">Impacted Update (PMI-024 Piling Variation)</span>
                          <span className="text-rose-600 font-semibold">Finish 2026-11-27 (+28d)</span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full rounded-full bg-[#2563EB]" style={{ width: '94%' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card 02 (5 cols): Evidence Ledger */}
                <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 lg:p-7 flex flex-col justify-between space-y-5">
                  <div className="space-y-2">
                    <h3 className="text-[19px] font-heading font-bold text-[#172238]">
                      02. Contemporaneous Evidence Ledger
                    </h3>
                    <p className="text-[14px] font-sans text-[#526179] leading-relaxed">
                      Ingest Project Manager Instructions, Early Warning Notices, and site diaries. Analysts review, edit, or reject extracted factual statements prior to causation binding.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 text-[12.5px] font-sans tabular-nums">
                    <div className="px-4 py-2.5 flex items-center justify-between">
                      <span className="font-medium text-[#172238]">PMI-024 Ground Remediation</span>
                      <span className="text-emerald-700 font-semibold">Verified · 3 Facts</span>
                    </div>
                    <div className="px-4 py-2.5 flex items-center justify-between">
                      <span className="font-medium text-[#172238]">EWN-018 Steel Delivery Notice</span>
                      <span className="text-[#2563EB] font-semibold">Linked · DE-02</span>
                    </div>
                    <div className="px-4 py-2.5 flex items-center justify-between">
                      <span className="font-medium text-[#172238]">Site Diary Ledger Q1-2026</span>
                      <span className="font-mono text-[11.5px] text-[#64748B]">sha256:9f4a…2c81</span>
                    </div>
                  </div>
                </div>

                {/* Card 03 (5 cols): Concurrency & Quantum */}
                <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 lg:p-7 flex flex-col justify-between space-y-5">
                  <div className="space-y-2">
                    <h3 className="text-[19px] font-heading font-bold text-[#172238]">
                      03. Concurrency &amp; Prolongation Simulation
                    </h3>
                    <p className="text-[14px] font-sans text-[#526179] leading-relaxed">
                      Model Employer Risk, Contractor slippage, and Shared Concurrency windows interactively against daily prolongation rates in GBP.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-white p-4 text-center tabular-nums">
                    <div>
                      <div className="text-[11px] text-[#64748B]">Employer Share</div>
                      <div className="mt-0.5 text-[18px] font-heading font-bold text-[#2563EB]">62%</div>
                    </div>
                    <div className="border-x border-slate-100">
                      <div className="text-[11px] text-[#64748B]">Concurrent</div>
                      <div className="mt-0.5 text-[18px] font-heading font-bold text-amber-700">22%</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#64748B]">Contractor</div>
                      <div className="mt-0.5 text-[18px] font-heading font-bold text-rose-600">16%</div>
                    </div>
                  </div>
                </div>

                {/* Card 04 (7 cols): Tribunal PDF Dossiers + Visual Preview */}
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 lg:p-7 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <div className="md:col-span-7 space-y-2.5">
                    <h3 className="text-[19px] font-heading font-bold text-[#172238]">
                      04. Tribunal-Ready PDF Dossiers
                    </h3>
                    <p className="text-[14px] font-sans text-[#526179] leading-relaxed">
                      Compile downloadable PDF Forensic Discovery Packs, Schedule Health Audits, and Claim Narratives complete with full calculation traces and expert sign-off.
                    </p>
                    <div className="pt-1 flex items-center gap-2 text-[12.5px] font-heading font-semibold text-[#2563EB]">
                      <FileCheck2 className="h-4 w-4" />
                      <span>Exports to PDF, DOCX &amp; CSV Registers</span>
                    </div>
                  </div>
                  <div className="md:col-span-5 relative h-44 w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                    <Image
                      src={datacentreImg}
                      alt="Tier-3 Data Centre infrastructure commissioning programme"
                      fill
                      sizes="(max-width: 768px) 100vw, 24vw"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: PROOF OF IMPACT & CASE OUTCOMES */}
          <section id="outcomes" className="py-16 lg:py-20 mx-auto max-w-[1280px] px-6 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <div className="text-[13px] font-heading font-bold text-[#2563EB]">
                  Portfolio Outcomes
                </div>
                <h2 className="text-[28px] lg:text-[34px] font-heading font-bold tracking-tight text-[#172238] text-balance leading-tight">
                  Pre-loaded UK infrastructure matters ready on sign-up
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openAuthScreen('signup')}
                className="inline-flex items-center gap-1.5 text-[14px] font-heading font-semibold text-[#2563EB] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Open live portfolio inside workspace</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  img: viaductImg,
                  meta: 'DLAYQ-INF-2026-01 · NEC4 ECC Option A',
                  title: 'M1 Junction 14 Viaduct Widening',
                  delay: '+28 days',
                  health: '94%',
                  exposure: '£238,000'
                },
                {
                  img: hospitalImg,
                  meta: 'DLAYQ-HLT-2025-04 · JCT Design & Build',
                  title: 'Hartfield Academic Clinical Wing',
                  delay: '+14 days',
                  health: '88%',
                  exposure: '£161,000'
                },
                {
                  img: industrialImg,
                  meta: 'DLAYQ-IND-2026-02 · FIDIC Yellow Book',
                  title: 'Redbourne Automated Assembly Plant',
                  delay: '+42 days',
                  health: '79%',
                  exposure: '£483,000'
                }
              ].map(item => (
                <article
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-48 w-full bg-slate-900">
                      <Image
                        src={item.img}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <div className="text-[12px] font-sans text-[#64748B] tabular-nums">
                        {item.meta}
                      </div>
                      <h3 className="text-[17px] font-heading font-bold text-[#172238] leading-snug">
                        {item.title}
                      </h3>
                    </div>
                  </div>

                  <div className="px-5 py-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-[12.5px] tabular-nums">
                    <div>
                      <span className="block text-[11px] text-[#64748B]">Critical Delay</span>
                      <strong className="font-heading text-rose-600">{item.delay}</strong>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#64748B]">DCMA Health</span>
                      <strong className="font-heading text-[#172238]">{item.health}</strong>
                    </div>
                    <div className="text-right">
                      <span className="block text-[11px] text-[#64748B]">Exposure</span>
                      <strong className="font-heading text-[#172238]">{item.exposure}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* SECTION 4: GOVERNANCE & ROLE SEPARATION */}
          <section id="governance" className="border-t border-slate-200/80 bg-white py-16 lg:py-20">
            <div className="mx-auto max-w-[1280px] px-6 space-y-10">
              <div className="max-w-2xl space-y-2">
                <div className="text-[13px] font-heading font-bold text-[#2563EB]">
                  Governance &amp; Compliance
                </div>
                <h2 className="text-[28px] lg:text-[34px] font-heading font-bold tracking-tight text-[#172238] text-balance leading-tight">
                  Strict role separation for independent expert review
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="rounded-2xl border border-slate-200 p-6 space-y-3">
                  <div className="text-[13px] font-heading font-bold text-[#2563EB]">01 · Delay Analyst</div>
                  <h3 className="text-[17px] font-heading font-bold text-[#172238]">
                    Schedule &amp; Evidence Preparation
                  </h3>
                  <p className="text-[14px] font-sans text-[#526179] leading-relaxed">
                    Imports XER/XML schedules, runs forward/backward CPM passes, verifies extracted evidence statements, and drafts delay events.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-6 space-y-3">
                  <div className="text-[13px] font-heading font-bold text-[#087F8C]">02 · Independent Reviewer</div>
                  <h3 className="text-[17px] font-heading font-bold text-[#172238]">
                    CPR Part 35 Certification Gatekeeper
                  </h3>
                  <p className="text-[14px] font-sans text-[#526179] leading-relaxed">
                    Audits calculation traces, issues independent review observations, and holds exclusive Gatekeeper R10 authority to certify causation.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-6 space-y-3">
                  <div className="text-[13px] font-heading font-bold text-[#172238]">03 · Workspace Admin</div>
                  <h3 className="text-[17px] font-heading font-bold text-[#172238]">
                    RBAC &amp; Immutable Audit Control
                  </h3>
                  <p className="text-[14px] font-sans text-[#526179] leading-relaxed">
                    Configures team permissions, monitors customer acceptance benchmarks, and preserves AES-256 backup snapshots across tenants.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 5: INLINE WORKSPACE SIGN-UP CONVERSION */}
          <section id="signup" className="py-16 lg:py-20 mx-auto max-w-[1280px] px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 rounded-2xl bg-[#0B1324] text-white p-7 lg:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="text-[13px] font-heading font-bold text-[#38BDF8]">
                    Start Your Forensic Session
                  </div>
                  <h2 className="text-[28px] font-heading font-bold tracking-tight text-white leading-tight text-balance">
                    Sign up to access the DLAYQ Cockpit.
                  </h2>
                  <p className="text-[14.5px] font-sans text-slate-300 leading-relaxed">
                    Create your practitioner seat to launch directly into the multi-column forensic dashboard, run What-If delay simulations, and export PDF dossiers.
                  </p>
                </div>

                <div className="space-y-3 text-[13.5px] font-sans text-slate-200">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0" />
                    <span>6 UK infrastructure projects pre-configured</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0" />
                    <span>Full Cockpit, Executive Brief &amp; Simulator views</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Lock className="h-4 w-4 text-[#38BDF8] shrink-0" />
                    <span>Dedicated RBAC separation &amp; audit trail</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                {renderAuthPanel(true)}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =====================================================================
          QUIET FOOTER
         ===================================================================== */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-[1280px] px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] font-sans text-[#64748B]">
          <div className="flex items-center gap-3">
            <span className="font-heading font-bold text-[#172238]">DLAYQ</span>
            <span aria-hidden="true">·</span>
            <span>&copy; 2026 DLAYQ Forensic Advisory LLP · England &amp; Wales Jurisdiction</span>
          </div>
          <div className="flex items-center gap-5 font-heading font-medium text-[#526179]">
            <button
              type="button"
              onClick={() => openAuthScreen('signup')}
              className="hover:text-[#172238] cursor-pointer"
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => openAuthScreen('signin')}
              className="hover:text-[#172238] cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
