'use client';
import { useEffect, useState } from 'react';
import { Search, Boxes, AlertTriangle, PackageX, Package, Plus, Minus, Pencil, TrendingUp, History } from 'lucide-react';
import { api } from '@/lib/api';
import type { InventoryItem } from '@/lib/types';
import { formatPrice, formatCompact, formatDateTime, cn } from '@/lib/utils';
import { Badge, Button, Field, Input, Modal, PageHeader, Spinner, Tabs } from '@/components/ui';

type Summary = { skus: number; totalUnits: number; stockValue: number; lowStock: number; outOfStock: number };

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [summary, setSummary] = useState<Summary>({ skus: 0, totalUnits: 0, stockValue: 0, lowStock: 0, outOfStock: 0 });
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [quantity, setQuantity] = useState(0);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { const res = await api<{ data: InventoryItem[]; summary: Summary }>(`/admin/inventory${search ? `?search=${encodeURIComponent(search)}` : ''}`); setItems(res.data); setSummary(res.summary); } catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = items.filter((i) => tab === 'all' ? true : tab === 'low' ? i.quantity > 0 && i.quantity <= i.reorderLevel : tab === 'out' ? i.quantity === 0 : true);

  const openEdit = (item: InventoryItem) => { setEditItem(item); setQuantity(item.quantity); setNote(''); };
  const save = async () => {
    if (!editItem) return;
    setSaving(true);
    try { await api(`/admin/inventory/${editItem.productId}`, { method: 'PATCH', body: JSON.stringify({ quantity, note: note || undefined }) }); setEditItem(null); await load(); }
    catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };
  const quickAdjust = async (item: InventoryItem, delta: number) => {
    try { await api(`/admin/inventory/${item.productId}`, { method: 'PATCH', body: JSON.stringify({ quantity: Math.max(0, item.quantity + delta), note: delta > 0 ? 'Quick stock addition' : 'Quick stock reduction' }) }); await load(); }
    catch (e: any) { alert(e.message); }
  };

  const stats = [
    { label: 'Stock Value', value: formatCompact(summary.stockValue), icon: TrendingUp, tone: 'text-wine' },
    { label: 'Total Units', value: summary.totalUnits.toLocaleString(), icon: Boxes, tone: 'text-ink' },
    { label: 'Low Stock SKUs', value: String(summary.lowStock), icon: AlertTriangle, tone: 'text-amber-600' },
    { label: 'Out of Stock', value: String(summary.outOfStock), icon: PackageX, tone: 'text-red-600' },
  ];

  return (
    <div>
      <PageHeader title="Inventory" subtitle="Real-time stock levels across the atelier." actions={<Button variant="outline" onClick={load}><TrendingUp className="h-4 w-4" /> Refresh</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card-admin p-5"><div className="flex items-center justify-between"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">{s.label}</p><s.icon className={cn('h-[18px] w-[18px]', s.tone)} /></div><p className="mt-3 font-display text-3xl">{s.value}</p></div>
        ))}
      </div>

      <div className="mt-5 card-admin overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/[0.06] px-4 pt-3">
          <Tabs tabs={[{ key: 'all', label: 'All Stock', count: items.length }, { key: 'low', label: 'Low Stock', count: summary.lowStock }, { key: 'out', label: 'Out of Stock', count: summary.outOfStock }]} active={tab} onChange={setTab} />
          <div className="relative mb-2 w-full sm:w-64"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" /><input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} placeholder="Search product or SKU…" className="input-admin h-9 pl-9" /></div>
        </div>
        {loading ? <div className="flex justify-center py-20"><Spinner className="h-6 w-6 text-wine" /></div> : (
          <div className="overflow-x-auto">
            <table className="table-admin w-full min-w-[780px]">
              <thead><tr className="bg-ink/[0.015]"><th>Product</th><th>Available</th><th>Reorder At</th><th>Location</th><th>Status</th><th className="text-right">Quick Adjust</th></tr></thead>
              <tbody>
                {filtered.map((i) => (
                  <tr key={i.id}>
                    <td><div className="flex items-center gap-3"><div className="h-11 w-9 shrink-0 overflow-hidden rounded bg-ivory">{i.product.images?.[0] && <img src={i.product.images[0].url} alt="" className="h-full w-full object-cover" />}</div><div><p className="font-medium">{i.product.name}</p><p className="text-[11px] text-stone">{i.product.sku} · {i.product.category?.name}</p></div></div></td>
                    <td><span className={cn('font-display text-xl', i.quantity === 0 ? 'text-red-600' : i.quantity <= i.reorderLevel ? 'text-amber-600' : '')}>{i.quantity}</span><span className="ml-1 text-[11px] text-stone">units</span></td>
                    <td className="text-xs text-stone">{i.reorderLevel}</td>
                    <td className="text-xs text-stone">{i.location}</td>
                    <td>{i.quantity === 0 ? <Badge tone="red">Out of stock</Badge> : i.quantity <= i.reorderLevel ? <Badge tone="amber">Low stock</Badge> : <Badge tone="green">In stock</Badge>}</td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => quickAdjust(i, -1)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink/10 text-stone hover:text-ink"><Minus className="h-3.5 w-3.5" /></button>
                        <button onClick={() => quickAdjust(i, 1)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink/10 text-stone hover:text-ink"><Plus className="h-3.5 w-3.5" /></button>
                        <button onClick={() => openEdit(i)} className="ml-1 flex h-8 items-center gap-1.5 rounded-lg bg-wine px-2.5 text-[11px] font-medium text-white hover:bg-wine-dark"><Pencil className="h-3 w-3" /> Adjust</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={6} className="py-12 text-center text-sm text-stone">No stock records match.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={!!editItem} onClose={() => setEditItem(null)} title="Adjust Stock" description={editItem?.product.name} footer={<><Button variant="outline" onClick={() => setEditItem(null)}>Cancel</Button><Button onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save Adjustment'}</Button></>}>
        <div className="space-y-4">
          <div className="rounded-lg bg-ink/[0.03] p-3 text-xs text-stone">Current stock: <span className="font-semibold text-ink">{editItem?.quantity} units</span> · This adjustment is logged in the movement history.</div>
          <Field label="New Quantity"><Input type="number" min={0} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} /></Field>
          <Field label="Reason / Note"><Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. New shipment received, damaged stock" /></Field>
          {editItem?.movements && editItem.movements.length > 0 && (
            <div>
              <p className="label-admin flex items-center gap-1.5"><History className="h-3 w-3" /> Recent Movements</p>
              <ul className="max-h-40 space-y-1.5 overflow-y-auto">{editItem.movements.map((m) => <li key={m.id} className="flex justify-between gap-2 rounded-md bg-ink/[0.02] px-2.5 py-1.5 text-[11px]"><span className={cn('font-semibold', m.quantity >= 0 ? 'text-emerald-700' : 'text-red-600')}>{m.quantity >= 0 ? '+' : ''}{m.quantity}</span><span className="flex-1 truncate text-stone">{m.note || m.type}</span><span className="text-stone/70">{formatDateTime(m.createdAt)}</span></li>)}</ul>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
