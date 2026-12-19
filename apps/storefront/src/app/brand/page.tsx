import type { Metadata } from 'next';
import Link from 'next/link';
import { Download, Palette, Type, Sparkles } from 'lucide-react';
import { AizalMark, AizalLogo, AizalLogoStacked } from '@/components/brand';

export const metadata: Metadata = {
  title: 'Brand Kit — Aizal Luxe',
  description: 'The Aizal Luxe identity system: logo marks, colour palette, typography and guidelines.',
};

const COLORS = [
  { name: 'Wine', hex: '#6B1F32', role: 'Primary', swatch: 'bg-wine', text: 'text-cream' },
  { name: 'Wine Deep', hex: '#4A1422', role: 'Primary dark', swatch: 'bg-wine-dark', text: 'text-cream' },
  { name: 'Wine Light', hex: '#8A3348', role: 'Accent', swatch: 'bg-wine-light', text: 'text-cream' },
  { name: 'Gold', hex: '#B8975A', role: 'Metallic accent', swatch: 'bg-gold', text: 'text-ink' },
  { name: 'Ink', hex: '#1A1614', role: 'Text / dark', swatch: 'bg-ink', text: 'text-cream' },
  { name: 'Stone', hex: '#7A716A', role: 'Muted text', swatch: 'bg-stone', text: 'text-cream' },
  { name: 'Cream', hex: '#FAF7F2', role: 'Canvas', swatch: 'bg-cream', text: 'text-ink' },
  { name: 'Ivory', hex: '#F3EEE6', role: 'Surface', swatch: 'bg-ivory', text: 'text-ink' },
];

export default function BrandKitPage() {
  return (
    <div>
      <section className="bg-ink text-cream">
        <div className="container py-16 text-center sm:py-20">
          <span className="eyebrow justify-center text-gold">Identity System</span>
          <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">The Aizal Luxe Brand Kit</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-cream/70">A couture mark woven from the letters A and L — set in a seal, paired with a wine, cream and gold palette.</p>
        </div>
      </section>

      <section className="container py-12 sm:py-16">
        <div className="mx-auto max-w-5xl space-y-16">
          {/* Primary logo */}
          <div>
            <SectionTitle icon={Sparkles} title="Primary Lockup" hint="Horizontal mark + wordmark — the default across the site." />
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="flex items-center justify-center border border-ink/10 bg-cream p-10"><AizalLogo variant="dark" /></div>
              <div className="flex items-center justify-center border border-ink/10 bg-ink p-10"><AizalLogo variant="light" /></div>
              <div className="flex items-center justify-center border border-ink/10 bg-wine p-10"><AizalLogo variant="gold" descriptor={null} /></div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-stone">
              <Download className="h-3.5 w-3.5" />
              <a href="/brand/aizal-mark.svg" download className="underline-offset-4 hover:text-ink hover:underline">Download monogram (SVG)</a>
              <span className="text-ink/20">·</span>
              <a href="/brand/aizal-logo-light.svg" download className="underline-offset-4 hover:text-ink hover:underline">Logo — light</a>
              <span className="text-ink/20">·</span>
              <a href="/brand/aizal-logo-dark.svg" download className="underline-offset-4 hover:text-ink hover:underline">Logo — dark</a>
            </div>
          </div>

          {/* Stacked + monogram */}
          <div>
            <SectionTitle icon={Sparkles} title="Stacked & Monogram" hint="For packaging, social avatars and stamp seals." />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="flex items-center justify-center border border-ink/10 bg-ivory p-12"><AizalLogoStacked variant="dark" /></div>
              <div className="flex items-center justify-center border border-ink/10 bg-wine p-12">
                <div className="flex flex-col items-center gap-4 text-cream">
                  <AizalMark className="h-24 w-24" />
                  <p className="text-[9px] uppercase tracking-[0.4em] text-cream/60">Est. Lahore</p>
                </div>
              </div>
            </div>
          </div>

          {/* Colour */}
          <div>
            <SectionTitle icon={Palette} title="Colour Palette" hint="Wine, cream and gold — warm, heritage, quietly rich." />
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {COLORS.map((c) => (
                <div key={c.name} className="overflow-hidden rounded-lg border border-ink/10">
                  <div className={`flex h-24 items-end p-3 ${c.swatch} ${c.text}`}><span className="text-[10px] font-medium uppercase tracking-wide">{c.hex}</span></div>
                  <div className="bg-white p-3"><p className="text-[13px] font-medium">{c.name}</p><p className="text-[11px] text-stone">{c.role}</p></div>
                </div>
              ))}
            </div>
          </div>

          {/* Typography */}
          <div>
            <SectionTitle icon={Type} title="Typography" hint="A high-contrast serif for voice, a geometric sans for clarity." />
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <div className="border border-ink/10 p-8">
                <p className="text-[10px] uppercase tracking-luxe text-stone">Display — Cormorant Garamond</p>
                <p className="mt-3 font-display text-5xl leading-none">Aa Bridal</p>
                <p className="mt-4 font-display text-lg text-stone">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz 0123456789</p>
              </div>
              <div className="border border-ink/10 p-8">
                <p className="text-[10px] uppercase tracking-luxe text-stone">Sans — Jost</p>
                <p className="mt-3 text-5xl font-medium leading-none tracking-tight">Aa Luxe</p>
                <p className="mt-4 text-lg text-stone">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz 0123456789</p>
              </div>
            </div>
          </div>

          {/* Usage */}
          <div>
            <SectionTitle icon={Sparkles} title="Usage & Tone" hint="How the mark breathes." />
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                { t: 'Clear space', d: 'Keep space equal to the seal’s diameter around the mark on all sides.' },
                { t: 'Minimum size', d: 'Wordmark no smaller than 18px tall; monogram no smaller than 20px.' },
                { t: 'Don’t', d: 'Never stretch, rotate, recolour outside the palette, or place on busy imagery without a scrim.' },
              ].map((x) => (
                <div key={x.t} className="border border-ink/10 p-6"><p className="text-[11px] font-semibold uppercase tracking-wide2 text-wine">{x.t}</p><p className="mt-2 text-sm leading-relaxed text-stone">{x.d}</p></div>
              ))}
            </div>
          </div>

          <div className="border-t border-ink/10 pt-8 text-center">
            <Link href="/" className="btn-outline">Back to the Boutique</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionTitle({ icon: Icon, title, hint }: { icon: any; title: string; hint: string }) {
  return (
    <div>
      <div className="flex items-center gap-3"><Icon className="h-5 w-5 text-wine" strokeWidth={1.5} /><h2 className="font-display text-2xl sm:text-3xl">{title}</h2></div>
      <p className="mt-1.5 text-sm text-stone">{hint}</p>
    </div>
  );
}
