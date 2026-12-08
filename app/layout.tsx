import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ToastContainer } from '@/components/ToastContainer';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'ShopEase — Modern E-Commerce & Fulfillment Platform',
  description:
    'ShopEase is a modern e-commerce platform with curated electronics, fashion, home living, real-time order tracking, and staff operations.',
  openGraph: {
    title: 'ShopEase — Modern E-Commerce & Fulfillment Platform',
    description:
      'Curated shopping storefront with live order tracking, returns, and integrated staff management.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ShopEase — Modern E-Commerce & Fulfillment Platform',
    description:
      'Curated shopping storefront with live order tracking, returns, and integrated staff management.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="bg-[#F8FAFC] text-slate-900 dark:bg-[#0B1120] dark:text-slate-100 antialiased selection:bg-blue-600 selection:text-white"
        suppressHydrationWarning
      >
        <ErrorBoundary>
          <StoreProvider>
            {children}
            <ToastContainer />
          </StoreProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
