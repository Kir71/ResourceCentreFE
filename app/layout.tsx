import type { Metadata } from 'next';
import { DM_Sans, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { Suspense } from 'react';

const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Resource Centre',
  description: 'Centralized Knowledge Base Hub',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="!h-[100%]">
      <body
        className={`${dmSans.variable} ${geistMono.variable} font-sans antialiased h-full`}
      >
        <Suspense
          fallback={
            <div className="flex flex-col justify-center items-center h-64 gap-4">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
              <div>Loading..</div>
            </div>
          }
        >
          {children}
        </Suspense>
        <Toaster richColors />
      </body>
    </html>
  );
}
