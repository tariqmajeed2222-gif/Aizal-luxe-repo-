import { cn } from '@/lib/utils';

/**
 * Aizal Luxe monogram — an interlocked "A" and "L" inside a couture seal.
 * Pure SVG so it scales crisply from favicon to billboard.
 */
export function AizalMark({ className, title = 'Aizal Luxe' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn('h-10 w-10', className)} role="img" aria-label={title} fill="none">
      <title>{title}</title>
      {/* seal */}
      <circle cx="24" cy="24" r="22.25" stroke="currentColor" strokeOpacity="0.32" strokeWidth="0.9" />
      <circle cx="24" cy="24" r="18.6" stroke="currentColor" strokeOpacity="0.16" strokeWidth="0.6" />
      {/* A — left stem */}
      <path d="M24 13.4 33.4 34H29.9L24 19.6 18.1 34H14.6L24 13.4Z" fill="currentColor" />
      {/* L — woven across the crossbar */}
      <path d="M15.2 30.4h10.4" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeOpacity="0.9" />
      <path d="M29.6 24.9v8.3h6.1" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
      {/* keystone dot */}
      <circle cx="24" cy="10.6" r="0.95" fill="currentColor" />
    </svg>
  );
}

/** Horizontal lockup: mark + wordmark + descriptor. */
export function AizalLogo({
  className,
  variant = 'dark',
  descriptor = 'Maison de Couture',
}: { className?: string; variant?: 'dark' | 'light' | 'gold'; descriptor?: string | null }) {
  const tone = variant === 'light' ? 'text-cream' : variant === 'gold' ? 'text-gold' : 'text-ink';
  const sub = variant === 'light' ? 'text-cream/60' : variant === 'gold' ? 'text-gold/70' : 'text-stone';
  return (
    <span className={cn('inline-flex items-center gap-2.5', tone, className)}>
      <AizalMark className="h-8 w-8 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[22px] font-medium tracking-[0.08em]">AIZAL LUXE</span>
        {descriptor && <span className={cn('mt-1 text-[6.5px] uppercase tracking-[0.44em]', sub)}>{descriptor}</span>}
      </span>
    </span>
  );
}

/** Stacked lockup: mark above the wordmark. */
export function AizalLogoStacked({ className, variant = 'dark' }: { className?: string; variant?: 'dark' | 'light' | 'gold' }) {
  const tone = variant === 'light' ? 'text-cream' : variant === 'gold' ? 'text-gold' : 'text-ink';
  const sub = variant === 'light' ? 'text-cream/60' : variant === 'gold' ? 'text-gold/70' : 'text-stone';
  return (
    <span className={cn('inline-flex flex-col items-center text-center', tone, className)}>
      <AizalMark className="h-14 w-14" />
      <span className="mt-3 font-display text-2xl font-medium tracking-[0.1em]">AIZAL LUXE</span>
      <span className={cn('mt-1.5 text-[7px] uppercase tracking-[0.42em]', sub)}>Maison de Couture</span>
    </span>
  );
}
