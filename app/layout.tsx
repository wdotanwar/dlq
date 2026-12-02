import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'DLAYQ — Forensic Delay Intelligence Platform',
  description: 'UK forensic construction delay-analysis and contractual evidence platform for planning specialists, delay experts, and claims consultants.',
  openGraph: {
    title: 'DLAYQ — Forensic Delay Intelligence Platform',
    description: 'UK forensic construction delay-analysis and contractual evidence platform for planning specialists, delay experts, and claims consultants.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DLAYQ — Forensic Delay Intelligence Platform',
    description: 'UK forensic construction delay-analysis and contractual evidence platform for planning specialists, delay experts, and claims consultants.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="bg-[#F1F5F9] text-[#172238] antialiased font-sans selection:bg-[#087F8C]/20 selection:text-[#087F8C] min-h-screen">
        {children}
      </body>
    </html>
  );
}
