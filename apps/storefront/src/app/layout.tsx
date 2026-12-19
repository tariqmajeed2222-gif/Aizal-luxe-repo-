import type { Metadata } from 'next';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { CartDrawer } from '@/components/cart-drawer';
import { Toaster } from '@/components/toaster';
import { WhatsAppButton } from '@/components/whatsapp-button';

const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-display', display: 'swap' });
const sans = Jost({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-sans', display: 'swap' });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Aizal Luxe — Bridal Couture, Formals & Luxury Pret', template: '%s | Aizal Luxe' },
  description: 'Aizal Luxe is a modern South Asian atelier crafting hand-embroidered bridal couture, sculpted formals and elevated luxury pret. Complimentary shipping on orders over PKR 15,000.',
  keywords: ['bridal couture', 'pakistani designer dresses', 'luxury pret', 'formal dresses', 'hand embroidered lehenga', 'Aizal Luxe'],
  openGraph: { type: 'website', siteName: 'Aizal Luxe', title: 'Aizal Luxe — Modern South Asian Atelier', description: 'Hand-embroidered bridal couture, sculpted formals and elevated luxury pret, made by hand in Lahore.', images: ['/images/1509631179647-0177331693ae.jpg'] },
  twitter: { card: 'summary_large_image', title: 'Aizal Luxe', description: 'Bridal couture, formals and luxury pret — made by hand.' },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <Providers>
          <Header />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
          <CartDrawer />
          <Toaster />
          <WhatsAppButton />
        </Providers>
      </body>
    </html>
  );
}
