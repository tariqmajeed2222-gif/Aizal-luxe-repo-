import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Check, Truck, Mail, ArrowRight, Package } from 'lucide-react';
import { serverApi } from '@/lib/api';
import { formatPrice, formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Order Confirmed', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function OrderConfirmationPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const res = await serverApi<{ data: any }>(`/orders/track/${orderNumber}`);
  if (!res?.data) notFound();
  const order = res.data;

  return (
    <div className="bg-ivory/40">
      <div className="container max-w-3xl py-14 lg:py-20">
        <div className="card-luxe p-7 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50"><Check className="h-8 w-8 text-emerald-700" /></div>
          <p className="eyebrow mt-6">Thank you for your order</p>
          <h1 className="h-display mt-3 text-4xl md:text-5xl">Your order is confirmed.</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-stone">Order <span className="font-medium text-ink">{order.orderNumber}</span> has been received by our atelier. We have sent a confirmation to your email and will notify you as soon as it ships.</p>
          <div className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-y border-ink/10 px-5 py-3 text-xs text-stone">
            <span>Placed {formatDate(order.createdAt)}</span>
            <span className="hidden h-3 w-px bg-ink/15 sm:block" />
            <span>Payment: <span className="font-medium text-ink">{order.paymentStatus}</span></span>
            <span className="hidden h-3 w-px bg-ink/15 sm:block" />
            <span>Total: <span className="font-medium text-ink">{formatPrice(order.grandTotal)}</span></span>
          </div>
        </div>

        <div className="card-luxe mt-6 p-7">
          <h2 className="font-display text-2xl">Order Details</h2>
          <ul className="mt-5 divide-y divide-ink/[0.07]">
            {order.items.map((i: any, idx: number) => (
              <li key={idx} className="flex items-center gap-4 py-4">
                <div className="h-20 w-16 shrink-0 overflow-hidden bg-ivory">{i.image && <img src={i.image} alt={i.name} className="h-full w-full object-cover" />}</div>
                <div className="min-w-0 flex-1"><p className="font-display text-lg leading-tight">{i.name}</p><p className="mt-1 text-[11px] uppercase tracking-wide2 text-stone">Size {i.size} · Qty {i.quantity}</p></div>
                <span className="text-sm font-medium">{formatPrice(Number(i.unitPrice) * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-ink/10 pt-5">
            <div className="flex items-center gap-3 text-sm text-stone"><Truck className="h-4 w-4 text-wine" /> Estimated delivery in 3–5 working days. Track your parcel any time with your order number.</div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/track?order=${order.orderNumber}`} className="btn-primary">Track Your Order</Link>
              <Link href="/shop" className="btn-outline">Continue Shopping</Link>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-stone"><Mail className="h-3.5 w-3.5" /> Questions? Write to care@aizalluxe.com — our client care team is here to help.</div>
      </div>
    </div>
  );
}
