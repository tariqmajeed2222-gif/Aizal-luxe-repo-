'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Package, Search, Truck, CheckCircle2, Circle, MapPin, Clock } from 'lucide-react';
import { api } from '@/lib/api';
import { formatPrice, formatDate, formatDateTime, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

function TrackInner() {
  const params = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get('order') || '');
  const [result, setResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const track = async (num: string) => {
    if (!num.trim()) return;
    setLoading(true); setError(''); setResult(null);
    try { const res = await api(`/orders/track/${encodeURIComponent(num.trim())}`); setResult(res.data); }
    catch (e: any) { setError(e.message || 'We could not find an order with that number.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { const q = params.get('order'); if (q) { setOrderNumber(q); track(q); } }, []);

  const steps = result?.shipment?.events || [];
  const timeline = result?.statusHistory || [];

  return (
    <div className="bg-ivory/40">
      <div className="container max-w-3xl py-14 lg:py-20">
        <div className="text-center">
          <p className="eyebrow">Order Tracking</p>
          <h1 className="h-display mt-3 text-4xl md:text-5xl">Where is my order?</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-stone">Enter your order number (for example AL-2026-1001) to see the latest status of your parcel.</p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); track(orderNumber); }} className="mx-auto mt-8 flex max-w-lg gap-2.5">
          <Input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="AL-2026-1001" className="h-12 uppercase" />
          <Button type="submit" disabled={loading} className="shrink-0">{loading ? 'Searching…' : <><Search className="h-3.5 w-3.5" /> Track Order</>}</Button>
        </form>

        {error && <p className="mx-auto mt-5 max-w-lg border border-red-200 bg-red-50 px-4 py-3 text-center text-xs text-red-700">{error}</p>}

        {result && (
          <div className="mt-10 space-y-5">
            <div className="card-luxe p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div><p className="text-[11px] uppercase tracking-wide2 text-stone">Order Number</p><p className="mt-1 font-display text-2xl">{result.orderNumber}</p><p className="mt-1 text-xs text-stone">Placed {formatDate(result.createdAt)}</p></div>
                <div className="text-right"><p className="text-[11px] uppercase tracking-wide2 text-stone">Status</p><p className="mt-1 font-display text-2xl text-wine">{result.status}</p><p className="mt-1 text-xs text-stone">{result.paymentStatus} · {formatPrice(result.grandTotal)}</p></div>
              </div>

              {result.shipment && (
                <div className="mt-6 grid gap-4 border-t border-ink/10 pt-6 sm:grid-cols-2">
                  <div className="flex items-center gap-3"><Truck className="h-5 w-5 text-wine" /><div><p className="text-[10px] uppercase tracking-wide2 text-stone">Carrier</p><p className="text-sm font-medium">{result.shipment.carrier}</p></div></div>
                  <div className="flex items-center gap-3"><Package className="h-5 w-5 text-wine" /><div><p className="text-[10px] uppercase tracking-wide2 text-stone">Tracking Number</p><p className="text-sm font-medium">{result.shipment.trackingNumber}</p></div></div>
                </div>
              )}
            </div>

            {steps.length > 0 && (
              <div className="card-luxe p-6 sm:p-8">
                <h2 className="font-display text-2xl">Shipment Journey</h2>
                <ol className="mt-6 space-y-0">
                  {steps.map((ev: any, i: number) => (
                    <li key={ev.id} className="relative flex gap-4 pb-7 last:pb-0">
                      {i < steps.length - 1 && <span className="absolute left-[11px] top-6 h-full w-px bg-ink/15" />}
                      <span className={cn('relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 bg-cream', i === steps.length - 1 ? 'border-wine text-wine' : 'border-ink/20 text-stone')}>{i === steps.length - 1 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-2.5 w-2.5 fill-current" />}</span>
                      <div><p className="text-sm font-medium">{ev.status.replace(/_/g, ' ')}</p><p className="mt-0.5 text-xs text-stone">{ev.note}</p><p className="mt-1 flex items-center gap-1.5 text-[11px] text-stone/80"><MapPin className="h-3 w-3" /> {ev.location || '—'} · {formatDateTime(ev.createdAt)}</p></div>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {steps.length === 0 && (
              <div className="card-luxe p-6 sm:p-8">
                <h2 className="font-display text-2xl">Order Progress</h2>
                <ol className="mt-6 space-y-0">
                  {timeline.map((ev: any, i: number) => (
                    <li key={ev.id} className="relative flex gap-4 pb-7 last:pb-0">
                      {i < timeline.length - 1 && <span className="absolute left-[11px] top-6 h-full w-px bg-ink/15" />}
                      <span className={cn('relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 bg-cream', i === timeline.length - 1 ? 'border-wine text-wine' : 'border-ink/20 text-stone')}><Clock className="h-3 w-3" /></span>
                      <div><p className="text-sm font-medium">{ev.status}</p><p className="mt-0.5 text-xs text-stone">{ev.note}</p><p className="mt-1 text-[11px] text-stone/80">{formatDateTime(ev.createdAt)}</p></div>
                    </li>
                  ))}
                </ol>
                <p className="mt-2 border-t border-ink/10 pt-4 text-xs text-stone">A tracking number will appear here as soon as your parcel is handed to our courier.</p>
              </div>
            )}

            <div className="card-luxe p-6 sm:p-8">
              <h2 className="font-display text-2xl">Items in this order</h2>
              <ul className="mt-4 divide-y divide-ink/[0.07]">
                {result.items.map((i: any, idx: number) => (
                  <li key={idx} className="flex items-center gap-4 py-3.5">
                    <div className="h-16 w-14 shrink-0 overflow-hidden bg-ivory">{i.image && <img src={i.image} alt={i.name} className="h-full w-full object-cover" />}</div>
                    <div className="min-w-0 flex-1"><p className="font-display text-lg leading-tight">{i.name}</p><p className="mt-0.5 text-[11px] uppercase tracking-wide2 text-stone">Size {i.size} · Qty {i.quantity}</p></div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {!result && !error && (
          <div className="mt-10 border border-dashed border-ink/15 p-10 text-center">
            <Package className="mx-auto h-8 w-8 text-stone" />
            <p className="mt-4 font-display text-2xl">Your order number is in your confirmation email.</p>
            <p className="mt-1 text-sm text-stone">Signed in? You can also view every order from your <Link href="/account" className="text-wine underline underline-offset-4">account</Link>.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function TrackClient() { return <Suspense fallback={<div className="container py-24 text-center text-sm text-stone">Loading…</div>}><TrackInner /></Suspense>; }
