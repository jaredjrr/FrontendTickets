import type { Metadata } from 'next';
import { Syne, DM_Sans } from 'next/font/google';
import { AuthProvider } from '@/hooks/useAuth';
import { Toaster } from 'sonner';
import './globals.css';

const syne = Syne({ subsets: ['latin'], variable: '--font-syne', weight: ['400', '600', '700', '800'] });
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm', weight: ['400', '500', '600'] });

export const metadata: Metadata = {
  title: 'SLA-TCK — Panel Técnico',
  description: 'Sistema de gestión de tickets — vista técnico',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${syne.variable} ${dmSans.variable}`}>
      <body className="font-dm bg-slate-950 text-slate-100">
        <AuthProvider>
          {children}
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </body>
    </html>
  );
}