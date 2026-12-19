'use client';
import { use, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Mail, Phone, MapPin, ShoppingBag, RotateCcw, User, Power } from 'lucide-react';
import { api } from '@/lib/api';
import { formatPrice, formatDate } from '@/lib/utils';
import { Badge, Button, Field, Input, Modal, PageHeader, Spinner, statusTone } from '@/components/ui';

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [c, setC] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', isActive: true });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try { const data = await api(`/admin/customers/${id}`); setC(data); setForm({ firstName: data.firstName, lastName: data.lastName, phone: data.phone || '', isActive: data.isActive }); }
    catch { router.replace('/customers'); }
    finally { setLoading(false); }
  }, [id, router]);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true);
    try { await api(`/admin/customers/${id}`, { method: 'PATCH', body: JSON.stringify(form) }); setEditOpen(false); await load(); }
    catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-24"><Spinner className="h-6 w-6 text-wine" /></div>;
  if (!c) return null;

  return (
    <div>
      <Link href="/customers" className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-stone hover:text-ink"><ArrowLeft className="h-3.5 w-3.5" /> Back to Customers</Link>
      <PageHeader title={`${c.firstName} ${c.lastName}`} subtitle={`Client since ${formatDate(c.createdAt)}`} actions={<><Button variant="outline" onClick={() => setEditOpen(true)}><User className="h-4 w-4" /> Edit Profile</Button><Button variant={c.isActive ? 'danger' : 'primary'} onClick={() => { setForm({ ...form, isActive: !c.isActive }); setEditOpen(true); }}><Power className="h-4 w-4" /> {c.isActive ? 'Disable' : 'Enable'} Account</Button></>} />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Lifetime Spend</p><p className="mt-2 font-display text-3xl">{formatPrice(c.totalSpent)}</p></div>
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Total Orders</p><p className="mt-2 font-display text-3xl">{c.orders?.length || 0}</p></div>
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Account Status</p><div className="mt-2"><Badge tone={c.isActive ? 'green' : 'red'}>{c.isActive ? 'Active' : 'Disabled'}</Badge></div></div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1.6fr]">
        <div className="space-y-5">
          <div className="card-admin p-5">
            <h2 className="font-display text-xl">Contact</h2>
            <div className="mt-4 space-y-3 text-sm">
              <p className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-stone" /> <span className="truncate">{c.email}</span></p>
              <p className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-stone" /> {c.phone || '—'}</p>
            </div>
          </div>
          <div className="card-admin p-5">
            <h2 className="flex items-center gap-2 font-display text-xl"><MapPin className="h-4 w-4 text-stone" /> Addresses</h2>
            {c.addresses?.length ? <div className="mt-3 space-y-3">{c.addresses.map((a: any) => <div key={a.id} className="rounded-lg border border-ink/[0.07] p-3 text-xs leading-relaxed text-stone"><p className="font-medium text-ink">{a.fullName} {a.isDefault && <Badge tone="wine" className="ml-1">Default</Badge>}</p><p className="mt-1">{a.line1}, {a.city} {a.postalCode}<br />{a.country} · {a.phone}</p></div>)}</div> : <p className="mt-3 text-sm text-stone">No saved addresses.</p>}
          </div>
          {c.returnRequests?.length > 0 && (
            <div className="card-admin p-5">
              <h2 className="flex items-center gap-2 font-display text-xl"><RotateCcw className="h-4 w-4 text-stone" /> Returns</h2>
              <div className="mt-3 space-y-2">{c.returnRequests.map((r: any) => <div key={r.id} className="flex items-center justify-between text-xs"><span>{r.returnNumber} · {r.reason}</span><Badge tone={statusTone(r.status)}>{r.status}</Badge></div>)}</div>
            </div>
          )}
        </div>

        <div className="card-admin overflow-hidden">
          <div className="border-b border-ink/[0.06] px-5 py-4"><h2 className="flex items-center gap-2 font-display text-xl"><ShoppingBag className="h-4 w-4 text-stone" /> Order History</h2></div>
          {c.orders?.length ? (
            <div className="overflow-x-auto">
              <table className="table-admin w-full min-w-[480px]">
                <thead><tr className="bg-ink/[0.015]"><th>Order</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>
                  {c.orders.map((o: any) => (
                    <tr key={o.id}>
                      <td><Link href={`/orders/${o.id}`} className="font-medium text-wine hover:underline">{o.orderNumber}</Link></td>
                      <td className="text-xs text-stone">{formatDate(o.createdAt)}</td>
                      <td className="font-medium">{formatPrice(o.grandTotal)}</td>
                      <td><Badge tone={statusTone(o.status)}>{o.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="px-5 py-8 text-center text-sm text-stone">No orders yet.</p>}
        </div>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Customer" size="sm" footer={<><Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button><Button onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</Button></>}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3"><Field label="First Name"><Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></Field><Field label="Last Name"><Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></Field></div>
          <Field label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-[#6B1F32]" /> Account is active</label>
        </div>
      </Modal>
    </div>
  );
}
