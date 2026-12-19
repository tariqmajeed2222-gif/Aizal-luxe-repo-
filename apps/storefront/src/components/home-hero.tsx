'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Banner } from '@/lib/types';
import { cn } from '@/lib/utils';

export function HomeHero({ banners }: { banners: Banner[] }) {
  const [active, setActive] = useState(0);
  const slides = banners.length ? banners : [];
  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setActive((i) => (i + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, [slides.length]);
  if (!slides.length) return null;

  return (
    <section className="relative -mt-[112px] h-[92svh] min-h-[600px] max-h-[920px] overflow-hidden bg-ink text-cream">
      {slides.map((b, i) => (
        <div key={b.id} className={cn('absolute inset-0 transition-opacity duration-[1400ms] ease-out', i === active ? 'opacity-100' : 'opacity-0')}>
          <img src={b.image} alt={b.title.replace('\n', ' ')} className={cn('h-full w-full object-cover object-center transition-transform duration-[9000ms] ease-out', i === active && 'scale-[1.06]')} />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/40 to-ink/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/20" />
        </div>
      ))}
      <div className="container relative flex h-full flex-col justify-end pb-20 pt-36 lg:justify-center lg:pb-0 lg:pt-24">
        {slides.map((b, i) => i === active && (
          <div key={b.id} className="max-w-2xl">
            {b.eyebrow && <p className="animate-fade-up text-[11px] font-medium uppercase tracking-luxe text-gold">{b.eyebrow}</p>}
            <h1 className="h-display mt-5 animate-fade-up text-[48px] leading-[0.98] text-cream sm:text-6xl lg:text-[84px]" style={{ animationDelay: '80ms' }}>
              {b.title.split('\n').map((line, li) => <span key={li} className="block">{line}</span>)}
            </h1>
            {b.subtitle && <p className="mt-6 max-w-lg animate-fade-up text-[15px] leading-relaxed text-cream/75 sm:text-base" style={{ animationDelay: '160ms' }}>{b.subtitle}</p>}
            <div className="mt-9 flex animate-fade-up flex-wrap items-center gap-4" style={{ animationDelay: '240ms' }}>
              <Link href={b.ctaUrl || '/shop'} className="btn-light group">{b.ctaLabel || 'Shop the Collection'} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></Link>
              <Link href="/pages/our-story" className="inline-flex h-12 items-center gap-2 px-4 text-[11px] font-medium uppercase tracking-wide2 text-cream/85 hover:text-cream">Our Story</Link>
            </div>
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <>
          <div className="absolute bottom-8 right-5 z-10 flex items-center gap-3 lg:right-10">
            <span className="text-[11px] tracking-luxe text-cream/70">0{active + 1} <span className="text-cream/40">/ 0{slides.length}</span></span>
            <div className="flex gap-2">
              <button onClick={() => setActive((i) => (i - 1 + slides.length) % slides.length)} aria-label="Previous slide" className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 text-cream hover:border-cream hover:bg-cream hover:text-ink"><ChevronLeft className="h-4 w-4" /></button>
              <button onClick={() => setActive((i) => (i + 1) % slides.length)} aria-label="Next slide" className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 text-cream hover:border-cream hover:bg-cream hover:text-ink"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="absolute bottom-8 left-5 z-10 flex gap-2 lg:left-10">
            {slides.map((s, i) => <button key={s.id} onClick={() => setActive(i)} aria-label={`Go to slide ${i + 1}`} className={cn('h-[2px] transition-all duration-500', i === active ? 'w-10 bg-cream' : 'w-5 bg-cream/35')} />)}
          </div>
        </>
      )}
    </section>
  );
}
