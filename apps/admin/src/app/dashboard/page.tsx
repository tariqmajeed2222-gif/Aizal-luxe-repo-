'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TrendingUp, ShoppingBag, Users, Package, AlertTriangle, ArrowUpRight, RotateCcw, CircleDollarSign, Clock } from 'lucide-react';
import { api } from '@/lib/api';
import { formatCompact, formatPrice, formatDate, cn, titleCase } from '@/lib/utils';
import { Badge, PageHeader, Spinner, EmptyState, statusTone } from '@/components/ui';

type Dash = {
  revenue: number; orderCount: number; customerCount: number; productCount: number; pendingOrders: number; avgOrderValue: number;
  lowStock: { id: string; quantity: number; reorderLevel: number; product: { id: string; name: string; sku: string; images: { url: string }[] } }[];
  recentOrders: { id: string; orderNumber: string; status: string; grandTotal: string; createdAt: string; items: any[]; user?: { firstName: string; lastName: string; email: string } | null }[];
  recentReturns: { id: string; returnNumber: string; status: string; reason: string; createdAt: string; order: { orderNumber: string }; user: { firstName: string; lastName: string } }[];
  topProducts: { id: string; name: string; sold: number; revenue: number; images: { url: string }[] }[];
  statusBreakdown: { status: string; count: number }[];
  monthly: { month: string; ym: string; revenue: number; orders: number }[];
};

export default function DashboardPage() {
  const [data, setData] = useState<Dash | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api<Dash>('/admin/dashboard').then(setData).catch(() => {}).finally(() => setLoading(false)); }, []);

  if (loading) return <div className="flex justify-center py-24"><Spinner className="h-6 w-6 text-wine" /></div>;
  if (!data) return <EmptyState icon={AlertTriangle} title="Could not load dashboard" text="Make sure the API server is running and refresh the page." />;

  const maxRevenue = Math.max(...(data.monthly.map((m) => m.revenue) || [1]), 1);
  const kpis = [
    { label: 'Total Revenue', value: formatCompact(data.revenue), icon: CircleDollarSign, note: 'All-time net revenue', tone: 'bg-wine text-cream' },
    { label: 'Total Orders', value: String(data.orderCount), icon: ShoppingBag, note: `${data.pendingOrders} awaiting fulfilment`, tone: 'bg-white text-ink' },
    { label: 'Customers', value: String(data.customerCount), icon: Users, note: 'Registered clients', tone: 'bg-white text-ink' },
    { label: 'Avg. Order Value', value: formatCompact(data.avgOrderValue), icon: TrendingUp, note: `${data.productCount} active products`, tone: 'bg-white text-ink' },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="A live pulse of the Aizal Luxe atelier." actions={<Link href="/orders" className="inline-flex h-10 items-center gap-2 rounded-lg bg-wine px-4 text-xs font-medium text-white hover:bg-wine-dark">View Orders <ArrowUpRight className="h-3.5 w-3.5" /></Link>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, note, tone }) => (
          <div key={label} className={cn('card-admin p-5', tone === 'bg-wine text-cream' && 'border-transparent bg-wine text-cream')}>
            <div className="flex items-center justify-between"><p className={cn('text-[11px] font-medium uppercase tracking-[0.1em]', tone === 'bg-wine text-cream' ? 'text-cream/65' : 'text-stone')}>{label}</p><Icon className={cn('h-[18px] w-[18px]', tone === 'bg-wine text-cream' ? 'text-cream/70' : 'text-wine')} strokeWidth={1.7} /></div>
            <p className="mt-4 font-display text-[34px] leading-none">{value}</p>
            <p className={cn('mt-2.5 text-[11px]', tone === 'bg-wine text-cream' ? 'text-cream/60' : 'text-stone')}>{note}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="card-admin p-5 sm:p-6">
          <div className="flex items-center justify-between"><div><h2 className="font-display text-[22px]">Revenue Overview</h2><p className="mt-0.5 text-xs text-stone">Monthly revenue, last 12 months</p></div><Badge tone="wine">PKR</Badge></div>
          {data.monthly.length === 0 ? <p className="py-12 text-center text-sm text-stone">No revenue data yet.</p> : (
            <div className="mt-7 flex h-56 items-end gap-2.5 sm:gap-4">
              {data.monthly.map((m) => (
                <div key={m.ym} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <div className="relative flex w-full flex-1 items-end justify-center">
                    <div className="pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[10px] text-cream shadow-lg group-hover:block">{formatCompact(m.revenue)} · {m.orders} orders</div>
                    <div className="w-full max-w-[42px] rounded-t-md bg-gradient-to-t from-wine to-wine-light transition-all duration-500 group-hover:from-wine-dark" style={{ height: `${Math.max(4, (m.revenue / maxRevenue) * 100)}%` }} />
                  </div>
                  <span className="text-[10px] uppercase tracking-wide text-stone">{m.month}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-admin p-5 sm:p-6">
          <h2 className="font-display text-[22px]">Order Pipeline</h2>
          <p className="mt-0.5 text-xs text-stone">Current orders by status</p>
          <div className="mt-5 space-y-3">
            {data.statusBreakdown.length === 0 ? <p className="text-sm text-stone">No orders yet.</p> : data.statusBreakdown.map((s) => {
              const pct = data.orderCount ? Math.round((s.count / data.orderCount) * 100) : 0;
              return (
                <div key={s.status}>
                  <div className="flex items-center justify-between text-xs"><span className="font-medium">{titleCase(s.status)}</span><span className="text-stone">{s.count} · {pct}%</span></div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/[0.06]"><div className="h-full rounded-full bg-wine" style={{ width: `${Math.max(3, pct)}%` }} /></div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="card-admin overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 sm:px-6"><div><h2 className="font-display text-[22px]">Recent Orders</h2><p className="mt-0.5 text-xs text-stone">Latest activity from your storefront</p></div><Link href="/orders" className="text-xs font-medium text-wine hover:underline">View all</Link></div>
          <div className="overflow-x-auto">
            <table className="table-admin w-full min-w-[560px]">
              <thead><tr className="border-t border-ink/[0.05] bg-ink/[0.015]"><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {data.recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td><Link href={`/orders/${o.id}`} className="font-medium text-wine hover:underline">{o.orderNumber}</Link><p className="text-[11px] text-stone">{o.items.length} item{o.items.length > 1 ? 's' : ''}</p></td>
                    <td><p className="text-[13px] font-medium">{o.user ? `${o.user.firstName} ${o.user.lastName}` : 'Guest'}</p><p className="text-[11px] text-stone">{o.user?.email || '—'}</p></td>
                    <td className="text-xs text-stone">{formatDate(o.createdAt)}</td>
                    <td className="font-medium">{formatPrice(o.grandTotal)}</td>
                    <td><Badge tone={statusTone(o.status)}>{o.status}</Badge></td>
                  </tr>
                ))}
                {data.recentOrders.length === 0 && <tr><td colSpan={5} className="py-10 text-center text-sm text-stone">No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-admin p-5 sm:p-6">
          <div className="flex items-center justify-between"><div><h2 className="font-display text-[22px]">Low Stock Alert</h2><p className="mt-0.5 text-xs text-stone">At or below 10 units</p></div><AlertTriangle className="h-5 w-5 text-amber-500" /></div>
          <div className="mt-4 space-y-2.5">
            {data.lowStock.length === 0 ? <p className="py-6 text-center text-sm text-stone">All products are well stocked.</p> : data.lowStock.map((l) => (
              <Link key={l.id} href="/inventory" className="flex items-center gap-3 rounded-lg border border-ink/[0.06] p-2.5 transition-colors hover:border-wine/30 hover:bg-wine-soft/30">
                <div className="h-11 w-9 shrink-0 overflow-hidden rounded bg-ivory">{l.product.images[0] && <img src={l.product.images[0].url} alt="" className="h-full w-full object-cover" />}</div>
                <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-medium">{l.product.name}</p><p className="text-[11px] text-stone">{l.product.sku}</p></div>
                <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold', l.quantity === 0 ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700')}>{l.quantity === 0 ? 'Out' : `${l.quantity} left`}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <div className="card-admin p-5 sm:p-6">
          <div className="flex items-center justify-between"><div><h2 className="font-display text-[22px]">Top Selling Pieces</h2><p className="mt-0.5 text-xs text-stone">By revenue</p></div><Package className="h-5 w-5 text-wine" /></div>
          <div className="mt-4 space-y-3">
            {data.topProducts.length === 0 ? <p className="py-6 text-center text-sm text-stone">No sales data yet.</p> : data.topProducts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="w-5 font-display text-lg text-stone">{i + 1}</span>
                <div className="h-12 w-10 shrink-0 overflow-hidden rounded bg-ivory">{p.images?.[0] && <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />}</div>
                <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-medium">{p.name}</p><p className="text-[11px] text-stone">{p.sold} sold</p></div>
                <span className="text-[13px] font-medium">{formatPrice(p.revenue)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-admin p-5 sm:p-6">
          <div className="flex items-center justify-between"><div><h2 className="font-display text-[22px]">Recent Returns</h2><p className="mt-0.5 text-xs text-stone">Latest client return requests</p></div><RotateCcw className="h-5 w-5 text-wine" /></div>
          <div className="mt-4 space-y-2.5">
            {data.recentReturns.length === 0 ? <p className="py-6 text-center text-sm text-stone">No return requests.</p> : data.recentReturns.map((r) => (
              <Link key={r.id} href="/returns" className="flex items-center justify-between gap-3 rounded-lg border border-ink/[0.06] p-3 transition-colors hover:border-wine/30">
                <div className="min-w-0"><p className="text-[13px] font-medium">{r.returnNumber} · {r.order.orderNumber}</p><p className="truncate text-[11px] text-stone">{r.user.firstName} {r.user.lastName} — {r.reason}</p></div>
                <Badge tone={statusTone(r.status)}>{r.status}</Badge>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
