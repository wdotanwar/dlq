import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F6FA] px-6 text-center">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-soft-sm space-y-4">
        <div className="text-[12px] font-heading font-bold uppercase tracking-wider text-[#2563EB]">
          404 · Route Not Found
        </div>
        <h1 className="text-[24px] font-heading font-bold text-[#172238]">
          Workspace Route Unavailable
        </h1>
        <p className="text-[14px] font-sans text-[#526179]">
          The requested forensic intelligence route could not be located. Return to the main DLAYQ dashboard.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-5 py-2.5 text-[13.5px] font-heading font-semibold text-white transition"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
