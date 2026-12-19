'use client';
import { useEffect, useState } from 'react';
import { Store, Truck, ShieldCheck, ScrollText, Save, Instagram, Facebook, Youtube, Linkedin, Twitter, Music2, Pin, MessageCircle, Ghost, Globe, Plus, Trash2, ArrowUp, ArrowDown, Share2 } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDateTime, titleCase, cn } from '@/lib/utils';
import { Badge, Button, EmptyState, Field, Input, PageHeader, Select, Spinner, Switch, Tabs } from '@/components/ui';

type LogEntry = { id: string; action: string; entity: string; entityId?: string | null; metadata?: string | null; createdAt: string; user?: { firstName: string; lastName: string; email: string } | null };
type Settings = Record<string, string>;

const STORE_FIELDS = [
  { key: 'store_name', label: 'Store Name' },
  { key: 'tagline', label: 'Tagline' },
  { key: 'support_email', label: 'Support Email' },
  { key: 'support_phone', label: 'Support Phone' },
  { key: 'whatsapp_number', label: 'WhatsApp Number' },
];
const COMMERCE_FIELDS = [
  { key: 'free_shipping_threshold', label: 'Free Shipping Threshold (PKR)' },
  { key: 'shipping_flat_rate', label: 'Flat Shipping Rate (PKR)' },
  { key: 'tax_rate', label: 'Tax Rate (%)' },
  { key: 'currency', label: 'Currency Code' },
];
const SOCIAL_PLATFORMS = [
  { value: 'instagram', label: 'Instagram', icon: Instagram },
  { value: 'facebook', label: 'Facebook', icon: Facebook },
  { value: 'youtube', label: 'YouTube', icon: Youtube },
  { value: 'tiktok', label: 'TikTok', icon: Music2 },
  { value: 'pinterest', label: 'Pinterest', icon: Pin },
  { value: 'x', label: 'X (Twitter)', icon: Twitter },
  { value: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { value: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { value: 'snapchat', label: 'Snapchat', icon: Ghost },
  { value: 'other', label: 'Other / Website', icon: Globe },
];

type SocialAccount = { platform: string; url: string; isActive: boolean };

const parseSocials = (s: Settings): SocialAccount[] => {
  if (s.social_accounts) {
    try {
      const arr = JSON.parse(s.social_accounts);
      if (Array.isArray(arr)) return arr.map((x: any) => ({ platform: typeof x.platform === 'string' ? x.platform : 'other', url: typeof x.url === 'string' ? x.url : '', isActive: x.isActive !== false }));
    } catch { /* fall through to legacy keys */ }
  }
  const legacy: SocialAccount[] = [];
  if (s.instagram_url) legacy.push({ platform: 'instagram', url: s.instagram_url, isActive: true });
  if (s.facebook_url) legacy.push({ platform: 'facebook', url: s.facebook_url, isActive: true });
  if (s.pinterest_url) legacy.push({ platform: 'pinterest', url: s.pinterest_url, isActive: true });
  return legacy;
};

export default function SettingsPage() {
  const [tab, setTab] = useState('store');
  const [settings, setSettings] = useState<Settings>({});
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [socials, setSocials] = useState<SocialAccount[]>([]);

  const load = async () => {
    setLoading(true);
    try {
      const [s, l] = await Promise.all([api<Settings>('/admin/settings'), api<LogEntry[]>('/admin/audit-logs')]);
      setSettings(s); setLogs(l); setSocials(parseSocials(s));
    } catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const addSocial = () => setSocials((list) => [...list, { platform: 'instagram', url: '', isActive: true }]);
  const updateSocial = (index: number, patch: Partial<SocialAccount>) => setSocials((list) => list.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  const removeSocial = (index: number) => setSocials((list) => list.filter((_, i) => i !== index));
  const moveSocial = (index: number, dir: -1 | 1) => setSocials((list) => {
    const next = [...list]; const target = index + dir;
    if (target < 0 || target >= next.length) return list;
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  });

  const save = async () => {
    setSaving(true); setSaved(false);
    try {
      const dirtySocials = socials.filter((s) => s.url.trim());
      for (const s of dirtySocials) {
        const value = s.url.trim();
        const valid = s.platform === 'whatsapp' ? /^(\+?\d[\d\s-]{6,})$/.test(value) : /^https?:\/\/\S+$/i.test(value);
        if (!valid) throw new Error(s.platform === 'whatsapp' ? 'WhatsApp must be a phone number, e.g. +92 300 1234567' : 'Social links must start with http:// or https://');
      }
      const payload: Settings = { ...settings, social_accounts: JSON.stringify(dirtySocials.map((s) => ({ platform: s.platform, url: s.url.trim(), isActive: s.isActive }))) };
      const next = await api<Settings>('/admin/settings', { method: 'PATCH', body: JSON.stringify(payload) });
      setSettings(next); setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e: any) { alert(e.message); }
    finally { setSaving(false); }
  };

  const set = (key: string, value: string) => setSettings((s) => ({ ...s, [key]: value }));
  const renderFields = (fields: { key: string; label: string }[]) => (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => (
        <Field key={f.key} label={f.label}><Input value={settings[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} /></Field>
      ))}
    </div>
  );

  return (
    <div>
      <PageHeader title="Settings" subtitle="Store configuration, commerce rules and activity trail." actions={tab !== 'audit' ? <Button onClick={save} disabled={saving || loading}>{saving ? 'Saving…' : saved ? 'Saved' : <><Save className="h-4 w-4" /> Save Changes</>}</Button> : null} />

      <Tabs tabs={[{ key: 'store', label: 'Store' }, { key: 'social', label: 'Social', count: socials.length }, { key: 'commerce', label: 'Commerce' }, { key: 'announcement', label: 'Announcement' }, { key: 'audit', label: 'Audit Log', count: logs.length }]} active={tab} onChange={setTab} />

      {loading ? <div className="flex justify-center py-20"><Spinner className="h-6 w-6 text-wine" /></div> : (
        <div className="mt-5">
          {tab === 'store' && (
            <div className="card-admin p-6">
              <div className="mb-5 flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-wine-soft text-wine"><Store className="h-4 w-4" /></div><div><h3 className="font-display text-lg leading-tight">Store Identity</h3><p className="text-[11px] text-stone">Public-facing brand and contact details.</p></div></div>
              {renderFields(STORE_FIELDS)}
            </div>
          )}

          {tab === 'social' && (
            <div className="card-admin p-6">
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-wine-soft text-wine"><Share2 className="h-4 w-4" /></div><div><h3 className="font-display text-lg leading-tight">Social Accounts</h3><p className="text-[11px] text-stone">Links shown in the storefront footer.</p></div></div>
                <Button variant="outline" size="sm" onClick={addSocial}><Plus className="h-3.5 w-3.5" /> Add Account</Button>
              </div>
              {socials.length === 0 ? (
                <EmptyState icon={Share2} title="No social accounts yet" text="Add Instagram, Facebook, WhatsApp and more to display them across the storefront." action={<Button size="sm" onClick={addSocial}><Plus className="h-3.5 w-3.5" /> Add Account</Button>} />
              ) : (
                <div className="space-y-3">
                  {socials.map((s, i) => {
                    const meta = SOCIAL_PLATFORMS.find((p) => p.value === s.platform) ?? SOCIAL_PLATFORMS[SOCIAL_PLATFORMS.length - 1];
                    const Icon = meta.icon;
                    return (
                      <div key={i} className={cn('flex flex-col gap-3 rounded-xl border p-3 transition-opacity sm:flex-row sm:items-end', s.isActive ? 'border-ink/[0.08] bg-white' : 'border-ink/[0.06] bg-ink/[0.02] opacity-70')}>
                        <div className="flex items-center gap-2 sm:w-[190px]">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ink/[0.04] text-ink"><Icon className="h-4 w-4" /></div>
                          <Select value={s.platform} onChange={(e) => updateSocial(i, { platform: e.target.value })} className="w-full">
                            {SOCIAL_PLATFORMS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                          </Select>
                        </div>
                        <div className="flex-1">
                          <Input value={s.url} onChange={(e) => updateSocial(i, { url: e.target.value })} placeholder={s.platform === 'whatsapp' ? '+92 300 1234567' : 'https://instagram.com/yourbrand'} />
                        </div>
                        <div className="flex items-center justify-between gap-2 sm:justify-end">
                          <Switch checked={s.isActive} onChange={(v) => updateSocial(i, { isActive: v })} label="Visible" />
                          <div className="flex items-center">
                            <Button variant="ghost" size="icon" onClick={() => moveSocial(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => moveSocial(i, 1)} disabled={i === socials.length - 1} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => removeSocial(i)} aria-label="Remove"><Trash2 className="h-3.5 w-3.5 text-red-600" /></Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="mt-5 rounded-lg bg-ink/[0.03] px-3 py-2.5 text-[11px] text-stone">These links appear in the storefront footer. Hidden accounts stay saved but are not shown. Remember to Save Changes.</p>
            </div>
          )}

          {tab === 'commerce' && (
            <div className="card-admin p-6">
              <div className="mb-5 flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-wine-soft text-wine"><Truck className="h-4 w-4" /></div><div><h3 className="font-display text-lg leading-tight">Shipping & Tax</h3><p className="text-[11px] text-stone">Applied at checkout across the storefront.</p></div></div>
              {renderFields(COMMERCE_FIELDS)}
              <p className="mt-5 rounded-lg bg-ink/[0.03] px-3 py-2.5 text-[11px] text-stone">Orders above the free-shipping threshold ship free; otherwise the flat rate is charged. Changes apply to new checkouts.</p>
            </div>
          )}

          {tab === 'announcement' && (
            <div className="card-admin space-y-4 p-6">
              <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-wine-soft text-wine"><ShieldCheck className="h-4 w-4" /></div><div><h3 className="font-display text-lg leading-tight">Storefront Announcement</h3><p className="text-[11px] text-stone">Displayed in the top bar of every storefront page.</p></div></div>
              <Field label="Announcement Text"><Input value={settings.announcement ?? ''} onChange={(e) => set('announcement', e.target.value)} placeholder="Complimentary shipping on orders above PKR 15,000" /></Field>
              <Field label="Announcement Link (optional)"><Input value={settings.announcement_link ?? ''} onChange={(e) => set('announcement_link', e.target.value)} placeholder="/shop" /></Field>
            </div>
          )}

          {tab === 'audit' && (
            <div className="card-admin overflow-hidden">
              {logs.length === 0 ? <EmptyState icon={ScrollText} title="No activity yet" text="Admin actions across the platform will be recorded here." /> : (
                <div className="divide-y divide-ink/[0.05]">
                  {logs.map((l) => (
                    <div key={l.id} className="flex items-start justify-between gap-4 px-4 py-3">
                      <div className="flex items-start gap-3">
                        <Badge tone={l.action === 'DELETE' ? 'red' : l.action === 'CREATE' ? 'green' : 'blue'}>{l.action}</Badge>
                        <div><p className="text-[12px] font-medium">{titleCase(l.entity)}{l.entityId ? <span className="ml-1.5 font-normal text-stone">· {l.entityId.slice(0, 8)}</span> : null}</p>{l.metadata && <p className="mt-0.5 break-all text-[11px] text-stone">{l.metadata}</p>}</div>
                      </div>
                      <div className="shrink-0 text-right"><p className="text-[11px] text-stone">{formatDateTime(l.createdAt)}</p>{l.user && <p className="text-[10px] text-stone">{l.user.firstName} {l.user.lastName}</p>}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
