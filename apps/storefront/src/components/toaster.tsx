'use client';
import { Check, AlertCircle } from 'lucide-react';
import { useStore } from './providers';

export function Toaster() {
  const { toasts } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[100] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className={`animate-fade-up pointer-events-auto flex items-center gap-3 border px-4 py-3 text-xs tracking-wide shadow-xl ${t.tone === 'error' ? 'border-red-200 bg-white text-red-800' : 'border-ink/10 bg-ink text-cream'}`}>
          {t.tone === 'error' ? <AlertCircle className="h-4 w-4 shrink-0 text-red-600" /> : <Check className="h-4 w-4 shrink-0 text-gold" />}
          <span className="leading-snug">{t.message}</span>
        </div>
      ))}
    </div>
  );
}
