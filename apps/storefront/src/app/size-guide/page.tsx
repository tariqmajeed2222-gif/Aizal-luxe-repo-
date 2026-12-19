import type { Metadata } from 'next';
import Link from 'next/link';
import { Ruler, Sparkles, Scissors } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Size Guide — Standard Pakistani Sizing | Aizal Luxe',
  description: 'Find your perfect fit with the Aizal Luxe standard Pakistani size guide. Body measurements in inches and centimetres for bridal, formal and luxury pret pieces.',
};

const INCHES = [
  { size: 'XS', bust: 32, waist: 24, hip: 34, shoulder: 13.5, pkSize: '8', cm: '81/61/86' },
  { size: 'S', bust: 34, waist: 26, hip: 36, shoulder: 14, pkSize: '10', cm: '86/66/91' },
  { size: 'M', bust: 36, waist: 28, hip: 38, shoulder: 14.5, pkSize: '12', cm: '91/71/97' },
  { size: 'L', bust: 38, waist: 30, hip: 40, shoulder: 15, pkSize: '14', cm: '97/76/102' },
  { size: 'XL', bust: 40, waist: 32, hip: 42, shoulder: 15.5, pkSize: '16', cm: '102/81/107' },
  { size: 'XXL', bust: 42, waist: 34, hip: 44, shoulder: 16, pkSize: '18', cm: '107/86/112' },
];

const TIPS = [
  { title: 'Measure over light clothing', text: 'Wear a fitted top or be measured in thin undergarments. Keep the tape parallel to the floor and snug — not tight.' },
  { title: 'Bust', text: 'Measure around the fullest part of your bust, keeping the tape straight across your back.' },
  { title: 'Natural waist', text: 'Find the narrowest point of your torso, usually just above the navel. Bend sideways — the crease marks your waist.' },
  { title: 'Hips', text: 'Measure around the widest part of your hips, roughly 8 inches below your waist.' },
  { title: 'Shoulder to shoulder', text: 'Measure across the back from the tip of one shoulder bone to the other.' },
];

export default function SizeGuidePage() {
  return (
    <div>
      <section className="bg-ink text-cream">
        <div className="container py-16 text-center sm:py-20">
          <span className="eyebrow justify-center text-gold">The Fit Atelier</span>
          <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">Size Guide</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-cream/70">Standard Pakistani sizing, crafted to fit true to size. Find your measurements below — size up for a relaxed drape.</p>
        </div>
      </section>

      <section className="container py-12 sm:py-16">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center gap-3">
            <Ruler className="h-5 w-5 text-wine" strokeWidth={1.5} />
            <h2 className="font-display text-2xl sm:text-3xl">Women's Chart — Inches</h2>
          </div>
          <p className="mt-2 text-sm text-stone">Body measurements, not garment measurements. All pieces are cut with ease built in.</p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-ink/15 text-[10px] uppercase tracking-wide2 text-stone">
                  <th className="py-3 pr-4">Size</th>
                  <th className="py-3 pr-4">PK Size</th>
                  <th className="py-3 pr-4">Bust</th>
                  <th className="py-3 pr-4">Waist</th>
                  <th className="py-3 pr-4">Hip</th>
                  <th className="py-3 pr-4">Shoulder</th>
                  <th className="py-3">Approx. cm</th>
                </tr>
              </thead>
              <tbody>
                {INCHES.map((r) => (
                  <tr key={r.size} className="border-b border-ink/[0.07] transition-colors hover:bg-wine-soft/40">
                    <td className="py-3.5 font-display text-base">{r.size}</td>
                    <td className="py-3.5 text-stone">{r.pkSize}</td>
                    <td className="py-3.5">{r.bust}&quot;</td>
                    <td className="py-3.5">{r.waist}&quot;</td>
                    <td className="py-3.5">{r.hip}&quot;</td>
                    <td className="py-3.5 text-stone">{r.shoulder}&quot;</td>
                    <td className="py-3.5 text-xs text-stone">{r.cm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            <div>
              <div className="flex items-center gap-3"><Scissors className="h-5 w-5 text-wine" strokeWidth={1.5} /><h2 className="font-display text-2xl">How to measure</h2></div>
              <ul className="mt-5 space-y-4">
                {TIPS.map((t) => (
                  <li key={t.title}>
                    <p className="text-sm font-medium">{t.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-stone">{t.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-wine-soft/60 p-6">
              <div className="flex items-center gap-3"><Sparkles className="h-5 w-5 text-wine" strokeWidth={1.5} /><h2 className="font-display text-2xl">A note on fit</h2></div>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink/80">
                <p>Our pret pieces follow the standard Pakistani size chart. Bridal and formal couture is cut to individual measurements at the atelier.</p>
                <p>Between two sizes? Choose the larger for a comfortable drape, or share your measurements at checkout — our team confirms every couture order.</p>
                <p>One-size dupattas and accessories are exempt from this chart.</p>
              </div>
              <Link href="/pages/contact" className="btn-outline mt-6 inline-flex">Need help with sizing →</Link>
            </div>
          </div>

          <div className="mt-12 border-t border-ink/10 pt-8 text-center">
            <p className="text-sm text-stone">Still unsure of your size?</p>
            <Link href="/pages/contact" className="btn-primary mt-4">Contact the Atelier</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
