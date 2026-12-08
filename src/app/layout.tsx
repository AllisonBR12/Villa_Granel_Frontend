import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import './globals.css';
import { QueryProvider } from '@/shared/providers/query_provider.provider';

const dm_sans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const cormorant_garamond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant-garamond',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Villa Granel | Despensa y vida sana',
  description:
    'Tienda a granel de condimentos, especias, semillas, frutos secos e infusiones. Despensa y vida sana en Costa Rica.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es"
      className={`${dm_sans.variable} ${cormorant_garamond.variable} h-full antialiased`}
    >
      <body className="mx-auto min-h-dvh w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
