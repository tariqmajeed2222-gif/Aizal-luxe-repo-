'use client';
import { useEffect, useState } from 'react';
import { TrendingUp, Wallet, Percent, Package, CreditCard, Layers } from 'lucide-react';
import { api } from '@/lib/api';
import { formatPrice, formatDate, titleCase } from '@/lib/utils';
import { Badge, Button, Field, Input, PageHeader, Spinner, Tabs, statusTone } from '@/components/ui';

type SalesReport = {
  range: { from: string; to: string };
  summary: { grossRevenue: number; netRevenue: number; discounts: number; refunds: number; totalCogs: number; grossProfit: number; margin: number; orderCount: number; validOrderCount: number; avgOrderValue: number };
  daily: { date: string; revenue: number; orders: number }[];
  topProducts: { id: string; name: string; qty: number; revenue: number }[];
  byCategory: { name: string; revenue: number }[];
  byPaymentMethod: { method: string; count: number; amount: number }[];
  byStatus: { status: string; count: number }[];
};
type InventoryReport = {
  items: { id: string; productId: string; name: string; sku: string; category: string; quantity: number; reorderLevel: number; retailValue: number; costValue: number }[];
  summary: { skus: number; units: number; totalRetailValue: number; totalCostValue: number; potentialProfit: number; lowStock: number; outOfStock: number };
};

const PRESETS = [{ label: '7D', days: 7 }, { label: '30D', days: 30 }, { label: '90D', days: 90 }, { label: 'YTD', days: 0 }];
const iso = (d: Date) => d.toISOString().slice(0, 10);

export default function ReportsPage() {
  const [tab, setTab] = useState('sales');
  const [from, setFrom] = useState(iso(new Date(Date.now() - 30 * 86400000)));
  const [to, setTo] = useState(iso(new Date()));
  const [report, setReport] = useState<SalesReport | null>(null);
  const [inv, setInv] = useState<InventoryReport | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [r, i] = await Promise.all([api<SalesReport>(`/admin/reports/sales?from=${from}&to=${to}`), api<InventoryReport>('/admin/reports/inventory')]);
      setReport(r); setInv(i);
    } catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const applyPreset = (days: number) => {
    const end = new Date();
    const start = days === 0 ? new Date(end.getFullYear(), 0, 1) : new Date(Date.now() - days * 86400000);
    setFrom(iso(start)); setTo(iso(end));
  };

  const exportSales = () => {
    if (!report) return;
    const rows = [
      ['Metric', 'Value'],
      ['Gross Revenue', report.summary.grossRevenue], ['Net Revenue', report.summary.netRevenue], ['Discounts', report.summary.discounts],
      ['Refunds', report.summary.refunds], ['COGS', report.summary.totalCogs], ['Gross Profit', report.summary.grossProfit],
      ['Margin %', report.summary.margin], ['Valid Orders', report.summary.validOrderCount], ['Avg Order Value', report.summary.avgOrderValue],
      [], ['Date', 'Revenue', 'Orders'], ...report.daily.map((d) => [d.date, d.revenue, d.orders]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? '')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = `aizal-sales-${from}_${to}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  const maxDaily = report ? Math.max(1, ...report.daily.map((d) => d.revenue)) : 1;
  const maxCat = report ? Math.max(1, ...report.byCategory.map((c) => c.revenue)) : 1;

  return (
    <div>
      <PageHeader title="Reports" subtitle="Financial performance, sales analytics and stock valuation." actions={tab === 'sales' ? <Button variant="outline" onClick={exportSales} disabled={!report}>Export CSV</Button> : null} />

      <div className="card-admin p-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-wrap items-end gap-3">
            <Field label="From"><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9 w-auto" /></Field>
            <Field label="To"><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-9 w-auto" /></Field>
            <Button size="sm" onClick={load}>Apply</Button>
          </div>
          <div className="flex gap-1.5">{PRESETS.map((p) => <Button key={p.label} size="sm" variant="outline" onClick={() => applyPreset(p.days)}>{p.label}</Button>)}</div>
        </div>
      </div>

      <div className="mt-5">
        <Tabs tabs={[{ key: 'sales', label: 'Sales & Financials' }, { key: 'inventory', label: 'Inventory Valuation' }]} active={tab} onChange={setTab} />
      </div>

      {loading ? <div className="flex justify-center py-20"><Spinner className="h-6 w-6 text-wine" /></div> : tab === 'sales' && report ? (
        <div className="mt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Gross Revenue" value={formatPrice(report.summary.grossRevenue)} icon={TrendingUp} hint={`${report.summary.validOrderCount} valid orders`} />
            <Metric label="Gross Profit" value={formatPrice(report.summary.grossProfit)} icon={Wallet} hint={`COGS ${formatPrice(report.summary.totalCogs)}`} />
            <Metric label="Profit Margin" value={`${report.summary.margin}%`} icon={Percent} hint={`Discounts ${formatPrice(report.summary.discounts)}`} />
            <Metric label="Avg Order Value" value={formatPrice(report.summary.avgOrderValue)} icon={CreditCard} hint={`Refunds ${formatPrice(report.summary.refunds)}`} />
          </div>

          <div className="card-admin p-5">
            <div className="flex items-center justify-between"><h3 className="font-display text-lg">Revenue Trend</h3><span className="text-xs text-stone">{report.daily.length} days</span></div>
            {report.daily.length === 0 ? <p className="py-10 text-center text-xs text-stone">No orders in this range.</p> : (
              <div className="mt-5 flex h-44 items-end gap-1">
                {report.daily.map((d) => (
                  <div key={d.date} className="group relative flex h-full flex-1 items-end" title={`${d.date} · ${formatPrice(d.revenue)} · ${d.orders} orders`}>
                    <div className="w-full rounded-t bg-gradient-to-t from-wine/70 to-wine/40 transition-colors group-hover:from-wine group-hover:to-wine-light" style={{ height: `${Math.max(4, (d.revenue / maxDaily) * 100)}%` }} />
                  </div>
                ))}
              </div>
            )}
            <div className="mt-2 flex justify-between text-[10px] text-stone">{report.daily[0] && <span>{formatDate(report.daily[0].date)}</span>}{report.daily.length > 0 && <span>{formatDate(report.daily[report.daily.length - 1].date)}</span>}</div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="card-admin p-5">
              <h3 className="font-display text-lg">Top Products</h3>
              {report.topProducts.length === 0 ? <p className="py-8 text-center text-xs text-stone">—</p> : (
                <div className="mt-3 space-y-3">
                  {report.topProducts.map((p, i) => (
                    <div key={p.id} className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3"><span className="font-display text-sm text-stone">{String(i + 1).padStart(2, '0')}</span><div className="min-w-0"><p className="truncate text-[13px] font-medium">{p.name}</p><p className="text-[11px] text-stone">{p.qty} sold</p></div></div>
                      <span className="shrink-0 text-[13px] font-medium">{formatPrice(p.revenue)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card-admin p-5">
              <h3 className="font-display text-lg">Revenue by Category</h3>
              {report.byCategory.length === 0 ? <p className="py-8 text-center text-xs text-stone">—</p> : (
                <div className="mt-4 space-y-3">
                  {report.byCategory.map((c) => (
                    <div key={c.name}>
                      <div className="flex justify-between text-[12px]"><span className="font-medium">{titleCase(c.name)}</span><span className="text-stone">{formatPrice(c.revenue)}</span></div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink/[0.06]"><div className="h-full rounded-full bg-gradient-to-r from-wine to-wine-light" style={{ width: `${Math.max(3, (c.revenue / maxCat) * 100)}%` }} /></div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card-admin p-5">
              <h3 className="font-display text-lg">Payment Methods</h3>
              <div className="mt-3 space-y-2.5">
                {report.byPaymentMethod.map((m) => (
                  <div key={m.method} className="flex items-center justify-between rounded-lg bg-ink/[0.025] px-3 py-2.5"><div><p className="text-[13px] font-medium">{titleCase(m.method)}</p><p className="text-[11px] text-stone">{m.count} orders</p></div><span className="text-[13px] font-medium">{formatPrice(m.amount)}</span></div>
                ))}
              </div>
            </div>

            <div className="card-admin p-5">
              <h3 className="font-display text-lg">Orders by Status</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {report.byStatus.map((s) => <div key={s.status} className="flex items-center gap-2 rounded-lg border border-ink/[0.06] px-3 py-2"><Badge tone={statusTone(s.status)}>{s.status}</Badge><span className="text-[13px] font-medium">{s.count}</span></div>)}
                {report.byStatus.length === 0 && <p className="text-xs text-stone">No orders in this range.</p>}
              </div>
            </div>
          </div>
        </div>
      ) : tab === 'inventory' && inv ? (
        <div className="mt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Retail Value" value={formatPrice(inv.summary.totalRetailValue)} icon={Package} hint={`${inv.summary.skus} SKUs`} />
            <Metric label="Cost Value" value={formatPrice(inv.summary.totalCostValue)} icon={Wallet} hint={`${inv.summary.units} units`} />
            <Metric label="Potential Profit" value={formatPrice(inv.summary.potentialProfit)} icon={TrendingUp} hint="At full sell-through" />
            <Metric label="Stock Alerts" value={`${inv.summary.lowStock + inv.summary.outOfStock}`} icon={Layers} hint={`${inv.summary.lowStock} low · ${inv.summary.outOfStock} out`} />
          </div>
          <div className="card-admin overflow-hidden">
            <div className="overflow-x-auto">
              <table className="table-admin w-full min-w-[760px]">
                <thead><tr className="bg-ink/[0.015]"><th>Product</th><th>Category</th><th>Qty</th><th>Reorder At</th><th>Retail Value</th><th>Cost Value</th><th>Availability</th></tr></thead>
                <tbody>
                  {inv.items.map((i) => (
                    <tr key={i.id}>
                      <td><p className="font-medium">{i.name}</p><p className="text-[11px] text-stone">{i.sku}</p></td>
                      <td className="text-xs text-stone">{titleCase(i.category)}</td>
                      <td className="font-medium">{i.quantity}</td>
                      <td className="text-xs text-stone">{i.reorderLevel}</td>
                      <td className="text-[13px]">{formatPrice(i.retailValue)}</td>
                      <td className="text-[13px] text-stone">{formatPrice(i.costValue)}</td>
                      <td><Badge tone={i.quantity === 0 ? 'red' : i.quantity <= i.reorderLevel ? 'amber' : 'green'}>{i.quantity === 0 ? 'Out' : i.quantity <= i.reorderLevel ? 'Low' : 'In stock'}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : <p className="py-20 text-center text-xs text-stone">No data available.</p>}
    </div>
  );
}

function Metric({ label, value, icon: Icon, hint }: { label: string; value: string; icon: any; hint?: string }) {
  return (
    <div className="card-admin p-5">
      <div className="flex items-center justify-between"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">{label}</p><Icon className="h-4 w-4 text-stone" strokeWidth={1.6} /></div>
      <p className="mt-2 font-display text-[26px] leading-tight">{value}</p>
      {hint && <p className="mt-0.5 text-[11px] text-stone">{hint}</p>}
    </div>
  );
}
