'use client';
import { useEffect, useState } from 'react';
import { RotateCcw, ArrowRight, CheckCircle2, XCircle, PackageCheck, Wallet } from 'lucide-react';
import { api } from '@/lib/api';
import { formatPrice, formatDate, titleCase, cn } from '@/lib/utils';
import { Badge, Button, EmptyState, Field, Modal, PageHeader, Select, Spinner, Tabs, Textarea, statusTone } from '@/components/ui';

type Ret = {
  id: string; returnNumber: string; reason: string; description?: string | null; status: string; refundAmount?: string | number | null; adminNote?: string | null; createdAt: string;
  order: { id: string; orderNumber: string; grandTotal: string | number; status: string }; user: { id: string; firstName: string; lastName: string; email: string };
};

const STATUSES = ['REQUESTED', 'APPROVED', 'REJECTED', 'RECEIVED', 'REFUNDED', 'COMPLETED'];

export default function ReturnsPage() {
  const [returns, setReturns] = useState<Ret[]>([]);
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Ret | null>(null);
  const [form, setForm] = useState({ status: '', adminNote: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setReturns(await api<Ret[]>('/admin/returns')); } catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const open = (r: Ret) => { setSelected(r); setForm({ status: r.status, adminNote: r.adminNote || '' }); };
  const save = async () => {
    if (!selected) return;
    setSaving(true);
    try { await api(`/admin/returns/${selected.id}`, { method: 'PATCH', body: JSON.stringify(form) }); setSelected(null); await load(); }
    catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };

  const filtered = returns.filter((r) => tab === 'all' ? true : tab === 'open' ? ['REQUESTED', 'APPROVED', 'RECEIVED'].includes(r.status) : tab === 'closed' ? ['REJECTED', 'REFUNDED', 'COMPLETED'].includes(r.status) : true);
  const openCount = returns.filter((r) => ['REQUESTED', 'APPROVED', 'RECEIVED'].includes(r.status)).length;
  const refunded = returns.filter((r) => ['REFUNDED', 'COMPLETED'].includes(r.status)).reduce((s, r) => s + Number(r.refundAmount || 0), 0);

  const quickAction = async (r: Ret, status: string) => {
    try { await api(`/admin/returns/${r.id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); await load(); }
    catch (e: any) { alert(e.message); }
  };

  return (
    <div>
      <PageHeader title="Returns & Refunds" subtitle="Manage client return requests and refunds." />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Open Requests</p><p className="mt-2 font-display text-3xl">{openCount}</p></div>
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Total Requests</p><p className="mt-2 font-display text-3xl">{returns.length}</p></div>
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Refunded Value</p><p className="mt-2 font-display text-3xl">{formatPrice(refunded)}</p></div>
      </div>

      <div className="card-admin mt-5 overflow-hidden">
        <div className="px-4 pt-3"><Tabs tabs={[{ key: 'all', label: 'All', count: returns.length }, { key: 'open', label: 'Open', count: openCount }, { key: 'closed', label: 'Closed' }]} active={tab} onChange={setTab} /></div>
        {loading ? <div className="flex justify-center py-20"><Spinner className="h-6 w-6 text-wine" /></div> : filtered.length === 0 ? <EmptyState icon={RotateCcw} title="No return requests" text="Return requests submitted by customers will appear here." /> : (
          <div className="divide-y divide-ink/[0.05]">
            {filtered.map((r) => (
              <div key={r.id} className="flex flex-col gap-4 p-4 transition-colors hover:bg-ink/[0.012] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wine-soft text-wine"><RotateCcw className="h-4 w-4" /></div>
                  <div><p className="text-[13px] font-medium">{r.returnNumber} <span className="font-normal text-stone">· Order {r.order.orderNumber}</span></p><p className="mt-0.5 text-[11px] text-stone">{r.user.firstName} {r.user.lastName} ({r.user.email}) · {formatDate(r.createdAt)}</p><p className="mt-1 text-xs text-stone"><span className="font-medium text-ink">Reason:</span> {r.reason}{r.description ? ` — ${r.description}` : ''}</p></div>
                </div>
                <div className="flex items-center gap-2 pl-12 sm:pl-0">
                  <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                  {r.status === 'REQUESTED' && <><Button size="sm" variant="outline" onClick={() => quickAction(r, 'APPROVED')}><CheckCircle2 className="h-3 w-3" /> Approve</Button><Button size="sm" variant="ghost" onClick={() => quickAction(r, 'REJECTED')}><XCircle className="h-3 w-3" /> Reject</Button></>}
                  {r.status === 'APPROVED' && <Button size="sm" variant="outline" onClick={() => quickAction(r, 'RECEIVED')}><PackageCheck className="h-3 w-3" /> Mark Received</Button>}
                  {r.status === 'RECEIVED' && <Button size="sm" onClick={() => quickAction(r, 'REFUNDED')}><Wallet className="h-3 w-3" /> Issue Refund</Button>}
                  <Button size="sm" variant="ghost" onClick={() => open(r)}><ArrowRight className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Manage Return" description={selected?.returnNumber} size="sm" footer={<><Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button><Button onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Update Return'}</Button></>}>
        <div className="space-y-4">
          <div className="rounded-lg bg-ink/[0.03] p-3 text-xs text-stone">Order total: <span className="font-semibold text-ink">{selected ? formatPrice(selected.order.grandTotal) : ''}</span> · Reason: {selected?.reason}</div>
          <Field label="Return Status"><Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</Select></Field>
          <Field label="Admin Note"><Textarea value={form.adminNote} onChange={(e) => setForm({ ...form, adminNote: e.target.value })} placeholder="Internal notes, refund reference…" /></Field>
          <p className={cn('rounded-lg px-3 py-2 text-[11px]', 'bg-ink/[0.03] text-stone')}>RECEIVED restocks the items. REFUNDED / COMPLETED refunds the payment and marks the order refunded.</p>
        </div>
      </Modal>
    </div>
  );
}
