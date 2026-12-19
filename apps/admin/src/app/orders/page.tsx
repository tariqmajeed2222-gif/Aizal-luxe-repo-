'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, ShoppingCart, ArrowRight, Truck, Download } from 'lucide-react';
import { api } from '@/lib/api';
import type { Order } from '@/lib/types';
import { formatPrice, formatDate, cn } from '@/lib/utils';
import { Badge, Button, EmptyState, PageHeader, Select, Spinner, statusTone, Tabs } from '@/components/ui';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [status, setStatus] = useState('');
  const [payStatus, setPayStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const q = new URLSearchParams({ page: String(page), limit: '20' });
    if (status) q.set('status', status);
    if (payStatus) q.set('paymentStatus', payStatus);
    if (search) q.set('search', search);
    try { const res = await api<{ data: Order[]; meta: any }>(`/admin/orders?${q}`); setOrders(res.data); setMeta(res.meta); } catch {}
    finally { setLoading(false); }
  }, [page, status, payStatus, search]);
  useEffect(() => { load(); }, [load]);

  const exportCsv = () => {
    const rows = [['Order', 'Date', 'Customer', 'Email', 'Status', 'Payment', 'Total'], ...orders.map((o) => [o.orderNumber, formatDate(o.createdAt), o.user ? `${o.user.firstName} ${o.user.lastName}` : 'Guest', o.user?.email || o.guestEmail || '', o.status, o.paymentStatus, String(o.grandTotal)])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `aizal-orders-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  const tabs = [{ key: '', label: 'All' }, { key: 'PENDING', label: 'Pending' }, { key: 'PROCESSING', label: 'Processing' }, { key: 'SHIPPED', label: 'Shipped' }, { key: 'DELIVERED', label: 'Delivered' }, { key: 'CANCELLED', label: 'Cancelled' }, { key: 'RETURNED', label: 'Returned' }];

  return (
    <div>
      <PageHeader title="Orders" subtitle={`${meta.total} orders placed`} actions={<Button variant="outline" onClick={exportCsv}><Download className="h-4 w-4" /> Export CSV</Button>} />

      <div className="card-admin overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/[0.06] px-4 pt-3">
          <Tabs tabs={tabs} active={status} onChange={(s) => { setStatus(s); setPage(1); }} />
          <div className="flex flex-wrap gap-2 pb-2">
            <div className="relative w-full sm:w-60"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search order, customer…" className="input-admin h-9 pl-9" /></div>
            <Select value={payStatus} onChange={(e) => { setPayStatus(e.target.value); setPage(1); }} className="h-9 w-auto min-w-[140px]"><option value="">All payments</option><option value="PENDING">Pending</option><option value="PAID">Paid</option><option value="REFUNDED">Refunded</option><option value="FAILED">Failed</option></Select>
          </div>
        </div>

        {loading ? <div className="flex justify-center py-20"><Spinner className="h-6 w-6 text-wine" /></div> : orders.length === 0 ? (
          <EmptyState icon={ShoppingCart} title="No orders found" text="Orders will appear here as customers check out." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table-admin w-full min-w-[860px]">
                <thead><tr className="bg-ink/[0.015]"><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Payment</th><th>Total</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td><Link href={`/orders/${o.id}`} className="font-medium text-wine hover:underline">{o.orderNumber}</Link>{o.shipment && <p className="mt-0.5 flex items-center gap-1 text-[10px] text-stone"><Truck className="h-2.5 w-2.5" /> {o.shipment.trackingNumber}</p>}</td>
                      <td><p className="text-[13px] font-medium">{o.user ? `${o.user.firstName} ${o.user.lastName}` : 'Guest'}</p><p className="text-[11px] text-stone">{o.user?.email || o.guestEmail || '—'}</p></td>
                      <td className="text-xs text-stone">{formatDate(o.createdAt)}</td>
                      <td className="text-xs text-stone">{o.items.reduce((s, i) => s + i.quantity, 0)} pcs</td>
                      <td><Badge tone={statusTone(o.paymentStatus)}>{o.paymentStatus}</Badge><p className="mt-0.5 text-[10px] uppercase text-stone">{o.paymentMethod.replace('_', ' ')}</p></td>
                      <td className="font-medium">{formatPrice(o.grandTotal)}</td>
                      <td><Badge tone={statusTone(o.status)}>{o.status}</Badge></td>
                      <td><Link href={`/orders/${o.id}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-ink/5 hover:text-ink"><ArrowRight className="h-4 w-4" /></Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {meta.totalPages > 1 && <div className="flex items-center justify-between border-t border-ink/[0.06] px-4 py-3 text-xs text-stone"><span>Page {meta.page} of {meta.totalPages}</span><div className="flex gap-2"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button><Button variant="outline" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage(page + 1)}>Next</Button></div></div>}
          </>
        )}
      </div>
    </div>
  );
}
