// src/app/layout.tsx
import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import './globals.css';
import { Toaster } from 'sonner';
import AuthInitializer from '@/components/shared/AuthInitializer';


export const metadata: Metadata = {
  title:       'FinVault',
  description: 'Finance Dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={GeistSans.className}>
        <AuthInitializer />
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}