'use client';
import { useEffect, useState } from 'react';
import { Megaphone, Ticket, Users, Plus, Pencil, Trash2, Send, Mail, Power } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDate, formatPrice, titleCase } from '@/lib/utils';
import { Badge, Button, EmptyState, Field, Input, Modal, PageHeader, Select, Spinner, Switch, Tabs, Textarea, statusTone } from '@/components/ui';

type Campaign = { id: string; name: string; subject: string; content: string; segment: string; status: string; scheduledAt?: string | null; sentAt?: string | null; recipients: number; opens: number; clicks: number; createdAt: string };
type Coupon = { id: string; code: string; description?: string | null; type: string; value: string | number; minOrderValue?: string | number | null; maxDiscount?: string | number | null; usageLimit?: number | null; usedCount: number; startsAt?: string | null; expiresAt?: string | null; isActive: boolean };
type Subscriber = { id: string; email: string; isActive: boolean; createdAt: string };

const SEGMENTS = ['ALL_CUSTOMERS', 'SUBSCRIBERS', 'PAST_BUYERS', 'VIP'];
const COUPON_TYPES = ['PERCENTAGE', 'FIXED', 'FREE_SHIPPING'];

const emptyCampaign = { name: '', subject: '', content: '', segment: 'ALL_CUSTOMERS', status: 'DRAFT' };
const emptyCoupon = { code: '', description: '', type: 'PERCENTAGE', value: '', minOrderValue: '', maxDiscount: '', usageLimit: '', expiresAt: '', isActive: true };

export default function MarketingPage() {
  const [tab, setTab] = useState('campaigns');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [subs, setSubs] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [cModal, setCModal] = useState(false);
  const [cForm, setCForm] = useState<any>(emptyCampaign);
  const [cEdit, setCEdit] = useState<Campaign | null>(null);
  const [kModal, setKModal] = useState(false);
  const [kForm, setKForm] = useState<any>(emptyCoupon);
  const [kEdit, setKEdit] = useState<Coupon | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [c, k, s] = await Promise.all([api<Campaign[]>('/admin/campaigns'), api<Coupon[]>('/admin/coupons'), api<Subscriber[]>('/admin/subscribers')]);
      setCampaigns(c); setCoupons(k); setSubs(s);
    } catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openCampaign = (c?: Campaign) => {
    setCEdit(c || null);
    setCForm(c ? { name: c.name, subject: c.subject, content: c.content, segment: c.segment, status: c.status } : emptyCampaign);
    setCModal(true);
  };
  const saveCampaign = async () => {
    if (!cForm.name || !cForm.subject || !cForm.content) return alert('Name, subject and content are required');
    setSaving(true);
    try {
      if (cEdit) await api(`/admin/campaigns/${cEdit.id}`, { method: 'PATCH', body: JSON.stringify(cForm) });
      else await api('/admin/campaigns', { method: 'POST', body: JSON.stringify(cForm) });
      setCModal(false); await load();
    } catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };
  const setCampaignStatus = async (c: Campaign, status: string) => {
    try { await api(`/admin/campaigns/${c.id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); await load(); }
    catch (e: any) { alert(e.message); }
  };
  const delCampaign = async (c: Campaign) => {
    if (!confirm(`Delete campaign "${c.name}"?`)) return;
    try { await api(`/admin/campaigns/${c.id}`, { method: 'DELETE' }); await load(); } catch (e: any) { alert(e.message); }
  };

  const openCoupon = (k?: Coupon) => {
    setKEdit(k || null);
    setKForm(k ? {
      code: k.code, description: k.description || '', type: k.type, value: String(k.value), minOrderValue: k.minOrderValue != null ? String(k.minOrderValue) : '',
      maxDiscount: k.maxDiscount != null ? String(k.maxDiscount) : '', usageLimit: k.usageLimit != null ? String(k.usageLimit) : '', expiresAt: k.expiresAt ? k.expiresAt.slice(0, 10) : '', isActive: k.isActive,
    } : emptyCoupon);
    setKModal(true);
  };
  const saveCoupon = async () => {
    if (!kForm.code) return alert('Coupon code is required');
    setSaving(true);
    try {
      if (kEdit) await api(`/admin/coupons/${kEdit.id}`, { method: 'PATCH', body: JSON.stringify(kForm) });
      else await api('/admin/coupons', { method: 'POST', body: JSON.stringify(kForm) });
      setKModal(false); await load();
    } catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };
  const toggleCoupon = async (k: Coupon) => {
    try { await api(`/admin/coupons/${k.id}`, { method: 'PATCH', body: JSON.stringify({ isActive: !k.isActive }) }); await load(); }
    catch (e: any) { alert(e.message); }
  };
  const delCoupon = async (k: Coupon) => {
    if (!confirm(`Delete coupon ${k.code}?`)) return;
    try { await api(`/admin/coupons/${k.id}`, { method: 'DELETE' }); await load(); } catch (e: any) { alert(e.message); }
  };
  const delSub = async (s: Subscriber) => {
    if (!confirm(`Remove subscriber ${s.email}?`)) return;
    try { await api(`/admin/subscribers/${s.id}`, { method: 'DELETE' }); await load(); } catch (e: any) { alert(e.message); }
  };

  const exportSubs = () => {
    const csv = ['Email,Status,Joined', ...subs.map((s) => `"${s.email}","${s.isActive ? 'Active' : 'Inactive'}","${formatDate(s.createdAt)}"`)].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'aizal-subscribers.csv'; a.click(); URL.revokeObjectURL(url);
  };

  const sent = campaigns.filter((c) => c.status === 'SENT').length;
  const activeCoupons = coupons.filter((k) => k.isActive).length;

  return (
    <div>
      <PageHeader title="Marketing" subtitle="Email campaigns, discount codes and your audience." actions={tab === 'campaigns' ? <Button onClick={() => openCampaign()}><Plus className="h-4 w-4" /> New Campaign</Button> : tab === 'coupons' ? <Button onClick={() => openCoupon()}><Plus className="h-4 w-4" /> New Coupon</Button> : <Button variant="outline" onClick={exportSubs}><Mail className="h-4 w-4" /> Export CSV</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Subscribers</p><p className="mt-2 font-display text-3xl">{subs.filter((s) => s.isActive).length}</p></div>
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Campaigns</p><p className="mt-2 font-display text-3xl">{campaigns.length}</p></div>
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Campaigns Sent</p><p className="mt-2 font-display text-3xl">{sent}</p></div>
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Active Coupons</p><p className="mt-2 font-display text-3xl">{activeCoupons}</p></div>
      </div>

      <div className="card-admin mt-5 overflow-hidden">
        <div className="border-b border-ink/[0.06] px-4 pt-3"><Tabs tabs={[{ key: 'campaigns', label: 'Campaigns', count: campaigns.length }, { key: 'coupons', label: 'Coupons', count: coupons.length }, { key: 'subscribers', label: 'Subscribers', count: subs.length }]} active={tab} onChange={setTab} /></div>

        {loading ? <div className="flex justify-center py-20"><Spinner className="h-6 w-6 text-wine" /></div> : tab === 'campaigns' ? (
          campaigns.length === 0 ? <EmptyState icon={Megaphone} title="No campaigns yet" text="Create your first email campaign to reach your audience." /> : (
            <div className="divide-y divide-ink/[0.05]">
              {campaigns.map((c) => (
                <div key={c.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wine-soft text-wine"><Megaphone className="h-4 w-4" /></div>
                    <div><p className="text-[13px] font-medium">{c.name}</p><p className="text-xs text-stone">{c.subject}</p><p className="mt-1 text-[11px] text-stone">{titleCase(c.segment)} · {c.recipients} recipients · {formatDate(c.sentAt || c.createdAt)}</p></div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pl-12 sm:pl-0">
                    <Badge tone={statusTone(c.status)}>{c.status}</Badge>
                    {c.status === 'DRAFT' && <Button size="sm" variant="outline" onClick={() => setCampaignStatus(c, 'ACTIVE')}><Send className="h-3 w-3" /> Send</Button>}
                    <Button size="sm" variant="ghost" onClick={() => openCampaign(c)}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => delCampaign(c)}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : tab === 'coupons' ? (
          coupons.length === 0 ? <EmptyState icon={Ticket} title="No coupons" text="Create a discount code to boost conversions." /> : (
            <div className="overflow-x-auto">
              <table className="table-admin w-full min-w-[760px]">
                <thead><tr className="bg-ink/[0.015]"><th>Code</th><th>Discount</th><th>Conditions</th><th>Usage</th><th>Expires</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {coupons.map((k) => (
                    <tr key={k.id}>
                      <td><p className="font-medium tracking-wide">{k.code}</p>{k.description && <p className="text-[11px] text-stone">{k.description}</p>}</td>
                      <td className="text-[13px]">{k.type === 'PERCENTAGE' ? `${Number(k.value)}% off` : k.type === 'FIXED' ? `${formatPrice(k.value)} off` : 'Free shipping'}</td>
                      <td className="text-[11px] text-stone">{k.minOrderValue ? `Min ${formatPrice(k.minOrderValue)}` : 'No minimum'}{k.maxDiscount ? ` · Max ${formatPrice(k.maxDiscount)}` : ''}</td>
                      <td className="text-xs">{k.usedCount}{k.usageLimit ? ` / ${k.usageLimit}` : ''}</td>
                      <td className="text-xs text-stone">{k.expiresAt ? formatDate(k.expiresAt) : '—'}</td>
                      <td><Badge tone={k.isActive ? 'green' : 'gray'}>{k.isActive ? 'Active' : 'Inactive'}</Badge></td>
                      <td><div className="flex gap-1"><Button size="sm" variant="ghost" onClick={() => toggleCoupon(k)}><Power className="h-3.5 w-3.5" /></Button><Button size="sm" variant="ghost" onClick={() => openCoupon(k)}><Pencil className="h-3.5 w-3.5" /></Button><Button size="sm" variant="ghost" onClick={() => delCoupon(k)}><Trash2 className="h-3.5 w-3.5" /></Button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          subs.length === 0 ? <EmptyState icon={Users} title="No subscribers" text="Newsletter sign-ups from the storefront appear here." /> : (
            <div className="overflow-x-auto">
              <table className="table-admin w-full min-w-[520px]">
                <thead><tr className="bg-ink/[0.015]"><th>Email</th><th>Joined</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {subs.map((s) => (
                    <tr key={s.id}>
                      <td className="font-medium">{s.email}</td>
                      <td className="text-xs text-stone">{formatDate(s.createdAt)}</td>
                      <td><Badge tone={s.isActive ? 'green' : 'gray'}>{s.isActive ? 'Active' : 'Unsubscribed'}</Badge></td>
                      <td><Button size="sm" variant="ghost" onClick={() => delSub(s)}><Trash2 className="h-3.5 w-3.5" /></Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>

      <Modal open={cModal} onClose={() => setCModal(false)} title={cEdit ? 'Edit Campaign' : 'New Campaign'} footer={<><Button variant="outline" onClick={() => setCModal(false)}>Cancel</Button><Button onClick={saveCampaign} disabled={saving}>{saving ? 'Saving…' : cEdit ? 'Save Changes' : 'Create Campaign'}</Button></>}>
        <div className="space-y-4">
          <Field label="Campaign Name"><Input value={cForm.name} onChange={(e) => setCForm({ ...cForm, name: e.target.value })} placeholder="Eid Edit Launch" /></Field>
          <Field label="Subject Line"><Input value={cForm.subject} onChange={(e) => setCForm({ ...cForm, subject: e.target.value })} placeholder="Introducing the Eid Edit" /></Field>
          <Field label="Audience"><Select value={cForm.segment} onChange={(e) => setCForm({ ...cForm, segment: e.target.value })}>{SEGMENTS.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</Select></Field>
          <Field label="Email Content"><Textarea rows={6} value={cForm.content} onChange={(e) => setCForm({ ...cForm, content: e.target.value })} placeholder="Write your campaign message…" /></Field>
          <p className="rounded-lg bg-ink/[0.03] px-3 py-2 text-[11px] text-stone">Marking a campaign as ACTIVE records the send against active subscribers. Delivery is simulated — wire an email provider (e.g. Resend/SendGrid) in production.</p>
        </div>
      </Modal>

      <Modal open={kModal} onClose={() => setKModal(false)} title={kEdit ? 'Edit Coupon' : 'New Coupon'} footer={<><Button variant="outline" onClick={() => setKModal(false)}>Cancel</Button><Button onClick={saveCoupon} disabled={saving}>{saving ? 'Saving…' : kEdit ? 'Save Changes' : 'Create Coupon'}</Button></>}>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Code"><Input value={kForm.code} onChange={(e) => setKForm({ ...kForm, code: e.target.value.toUpperCase() })} placeholder="SUMMER20" disabled={!!kEdit} /></Field>
            <Field label="Type"><Select value={kForm.type} onChange={(e) => setKForm({ ...kForm, type: e.target.value })}>{COUPON_TYPES.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}</Select></Field>
          </div>
          <Field label="Description"><Input value={kForm.description} onChange={(e) => setKForm({ ...kForm, description: e.target.value })} placeholder="20% off festive edit" /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={kForm.type === 'PERCENTAGE' ? 'Discount (%)' : 'Discount (PKR)'}><Input type="number" value={kForm.value} onChange={(e) => setKForm({ ...kForm, value: e.target.value })} disabled={kForm.type === 'FREE_SHIPPING'} /></Field>
            <Field label="Min Order (PKR)"><Input type="number" value={kForm.minOrderValue} onChange={(e) => setKForm({ ...kForm, minOrderValue: e.target.value })} placeholder="Optional" /></Field>
            <Field label="Max Discount (PKR)"><Input type="number" value={kForm.maxDiscount} onChange={(e) => setKForm({ ...kForm, maxDiscount: e.target.value })} placeholder="Optional" /></Field>
            <Field label="Usage Limit"><Input type="number" value={kForm.usageLimit} onChange={(e) => setKForm({ ...kForm, usageLimit: e.target.value })} placeholder="Unlimited" /></Field>
          </div>
          <Field label="Expires On"><Input type="date" value={kForm.expiresAt} onChange={(e) => setKForm({ ...kForm, expiresAt: e.target.value })} /></Field>
          <div className="flex items-center justify-between rounded-lg bg-ink/[0.03] px-3 py-2.5"><span className="text-xs font-medium">Active</span><Switch checked={kForm.isActive} onChange={(v) => setKForm({ ...kForm, isActive: v })} /></div>
        </div>
      </Modal>
    </div>
  );
}
