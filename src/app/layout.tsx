import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { GeistSans } from 'geist/font/sans';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import './globals.css';

const fraunces = localFont({
  src: '../fonts/Fraunces.woff2',
  variable: '--font-fraunces',
  weight: '300 800',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'Verdant — Plants & things for green homes', template: '%s · Verdant' },
  description: 'Healthy, hand-picked houseplants, planters and care essentials, delivered to your door.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${fraunces.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-3">
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
