'use client';
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, FileText, Image as ImageIcon, Newspaper, Eye, EyeOff } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDate, cn, slugify, STORE } from '@/lib/utils';
import { Badge, Button, EmptyState, Field, Input, Modal, PageHeader, Select, Spinner, Switch, Tabs, Textarea } from '@/components/ui';

const GALLERY = ['1509631179647-0177331693ae','1581044777550-4cfa60707c03','1539109136881-3be0616acf4b','1490481651871-ab68de25d43d','1583391733956-3750e0ff4e8b','1551803091-e20673f15770','1610030469983-98e550d6193c','1591369822096-ffd140ec948f'].map((i) => `/images/${i}.jpg`);

export default function CmsPage() {
  const [tab, setTab] = useState('banners');
  const [banners, setBanners] = useState<any[]>([]);
  const [pages, setPages] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ type: 'banner' | 'page' | 'post'; editing: any } | null>(null);
  const [saving, setSaving] = useState(false);
  const [bannerForm, setBannerForm] = useState({ title: '', eyebrow: '', subtitle: '', ctaLabel: '', ctaUrl: '/shop', image: GALLERY[0], placement: 'hero', sortOrder: 0, isActive: true });
  const [pageForm, setPageForm] = useState({ title: '', slug: '', content: '', metaTitle: '', metaDescription: '', isPublished: true });
  const [postForm, setPostForm] = useState({ title: '', slug: '', excerpt: '', content: '', image: GALLERY[1], author: 'Aizal Luxe Atelier', isPublished: true });

  const load = async () => {
    setLoading(true);
    try { const [b, p, n] = await Promise.all([api<any[]>('/admin/banners'), api<any[]>('/admin/pages'), api<any[]>('/admin/blog')]); setBanners(b); setPages(p); setPosts(n); } catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const saveBanner = async () => { setSaving(true); try { if (modal?.editing) await api(`/admin/banners/${modal.editing.id}`, { method: 'PATCH', body: JSON.stringify(bannerForm) }); else await api('/admin/banners', { method: 'POST', body: JSON.stringify(bannerForm) }); setModal(null); await load(); } catch (e: any) { alert(e.message); } finally { setSaving(false); } };
  const savePage = async () => { setSaving(true); try { if (modal?.editing) await api(`/admin/pages/${modal.editing.id}`, { method: 'PATCH', body: JSON.stringify(pageForm) }); else await api('/admin/pages', { method: 'POST', body: JSON.stringify(pageForm) }); setModal(null); await load(); } catch (e: any) { alert(e.message); } finally { setSaving(false); } };
  const savePost = async () => { setSaving(true); try { if (modal?.editing) await api(`/admin/blog/${modal.editing.id}`, { method: 'PATCH', body: JSON.stringify(postForm) }); else await api('/admin/blog', { method: 'POST', body: JSON.stringify(postForm) }); setModal(null); await load(); } catch (e: any) { alert(e.message); } finally { setSaving(false); } };

  const remove = async (type: string, item: any) => {
    if (!confirm(`Delete "${item.title}"?`)) return;
    const path = type === 'banner' ? 'banners' : type === 'page' ? 'pages' : 'blog';
    try { await api(`/admin/${path}/${item.id}`, { method: 'DELETE' }); await load(); } catch (e: any) { alert(e.message); }
  };
  const togglePublish = async (item: any) => {
    try { await api(`/admin/pages/${item.id}`, { method: 'PATCH', body: JSON.stringify({ isPublished: !item.isPublished }) }); await load(); } catch (e: any) { alert(e.message); }
  };

  const openBanner = (b?: any) => {
    if (b) setBannerForm({ title: b.title, eyebrow: b.eyebrow || '', subtitle: b.subtitle || '', ctaLabel: b.ctaLabel || '', ctaUrl: b.ctaUrl || '/shop', image: b.image, placement: b.placement, sortOrder: b.sortOrder, isActive: b.isActive });
    else setBannerForm({ title: '', eyebrow: '', subtitle: '', ctaLabel: '', ctaUrl: '/shop', image: GALLERY[0], placement: 'hero', sortOrder: banners.length, isActive: true });
    setModal({ type: 'banner', editing: b || null });
  };
  const openPage = (p?: any) => {
    if (p) setPageForm({ title: p.title, slug: p.slug, content: p.content, metaTitle: p.metaTitle || '', metaDescription: p.metaDescription || '', isPublished: p.isPublished });
    else setPageForm({ title: '', slug: '', content: '', metaTitle: '', metaDescription: '', isPublished: true });
    setModal({ type: 'page', editing: p || null });
  };
  const openPost = (p?: any) => {
    if (p) setPostForm({ title: p.title, slug: p.slug, excerpt: p.excerpt, content: p.content, image: p.image || GALLERY[1], author: p.author, isPublished: p.isPublished });
    else setPostForm({ title: '', slug: '', excerpt: '', content: '', image: GALLERY[1], author: 'Aizal Luxe Atelier', isPublished: true });
    setModal({ type: 'post', editing: p || null });
  };

  return (
    <div>
      <PageHeader title="Content" subtitle="Manage the stories and imagery across your storefront." actions={
        tab === 'banners' ? <Button onClick={() => openBanner()}><Plus className="h-4 w-4" /> Add Banner</Button> : tab === 'pages' ? <Button onClick={() => openPage()}><Plus className="h-4 w-4" /> Add Page</Button> : <Button onClick={() => openPost()}><Plus className="h-4 w-4" /> Write Post</Button>
      } />
      <div className="card-admin overflow-hidden">
        <div className="px-4 pt-3"><Tabs tabs={[{ key: 'banners', label: 'Hero Banners', count: banners.length }, { key: 'pages', label: 'Pages', count: pages.length }, { key: 'posts', label: 'Journal', count: posts.length }]} active={tab} onChange={setTab} /></div>
        {loading ? <div className="flex justify-center py-20"><Spinner className="h-6 w-6 text-wine" /></div> : (
          <>
            {tab === 'banners' && (banners.length === 0 ? <EmptyState icon={ImageIcon} title="No banners" text="Add a hero banner to your homepage." /> : <div className="grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-3">{banners.map((b) => (
              <div key={b.id} className="overflow-hidden rounded-xl border border-ink/[0.07]">
                <div className="relative h-36 bg-ivory"><img src={b.image} alt="" className="h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" /><div className="absolute inset-x-0 bottom-0 p-3 text-cream"><p className="text-[9px] uppercase tracking-wide text-cream/75">{b.eyebrow}</p><p className="font-display text-lg leading-tight">{b.title}</p></div><div className="absolute right-2 top-2"><Badge tone={b.isActive ? 'green' : 'gray'}>{b.isActive ? 'Live' : 'Hidden'}</Badge></div></div>
                <div className="flex items-center justify-between px-2 py-1.5"><span className="px-1 text-[11px] text-stone">{b.placement} · order {b.sortOrder}</span><div className="flex"><button onClick={() => openBanner(b)} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-ink/5 hover:text-ink"><Pencil className="h-3.5 w-3.5" /></button><button onClick={() => remove('banner', b)} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button></div></div>
              </div>
            ))}</div>)}
            {tab === 'pages' && (pages.length === 0 ? <EmptyState icon={FileText} title="No pages" text="Create your first content page." /> : <div className="overflow-x-auto"><table className="table-admin w-full min-w-[520px]"><thead><tr className="bg-ink/[0.015]"><th>Page</th><th>URL</th><th>Status</th><th>Updated</th><th className="text-right">Actions</th></tr></thead><tbody>{pages.map((p) => (
              <tr key={p.id}><td className="font-medium">{p.title}</td><td className="text-xs text-stone">/pages/{p.slug}</td><td><button onClick={() => togglePublish(p)}><Badge tone={p.isPublished ? 'green' : 'gray'}>{p.isPublished ? 'Published' : 'Draft'}</Badge></button></td><td className="text-xs text-stone">{formatDate(p.updatedAt)}</td><td><div className="flex justify-end gap-1"><a href={`${STORE}/pages/${p.slug}`} target="_blank" className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-ink/5 hover:text-ink"><Eye className="h-3.5 w-3.5" /></a><button onClick={() => openPage(p)} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-ink/5 hover:text-ink"><Pencil className="h-3.5 w-3.5" /></button><button onClick={() => remove('page', p)} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button></div></td></tr>
            ))}</tbody></table></div>)}
            {tab === 'posts' && (posts.length === 0 ? <EmptyState icon={Newspaper} title="No journal posts" text="Write your first atelier story." /> : <div className="divide-y divide-ink/[0.05]">{posts.map((p) => (
              <div key={p.id} className="flex items-center gap-4 p-4"><div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-ivory">{p.image && <img src={p.image} alt="" className="h-full w-full object-cover" />}</div><div className="min-w-0 flex-1"><p className="truncate font-medium">{p.title}</p><p className="truncate text-[11px] text-stone">{p.excerpt}</p><p className="mt-0.5 text-[10px] uppercase tracking-wide text-stone/70">{p.author} · {formatDate(p.publishedAt)}</p></div><Badge tone={p.isPublished ? 'green' : 'gray'}>{p.isPublished ? 'Published' : 'Draft'}</Badge><div className="flex gap-1"><a href={`${STORE}/journal/${p.slug}`} target="_blank" className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-ink/5 hover:text-ink"><Eye className="h-3.5 w-3.5" /></a><button onClick={() => openPost(p)} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-ink/5 hover:text-ink"><Pencil className="h-3.5 w-3.5" /></button><button onClick={() => remove('post', p)} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button></div></div>
            ))}</div>)}
          </>
        )}
      </div>

      <Modal open={modal?.type === 'banner'} onClose={() => setModal(null)} title={modal?.editing ? 'Edit Banner' : 'New Hero Banner'} size="lg" footer={<><Button variant="outline" onClick={() => setModal(null)}>Cancel</Button><Button onClick={saveBanner} disabled={saving}>{saving ? 'Saving…' : 'Save Banner'}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow"><Input value={bannerForm.eyebrow} onChange={(e) => setBannerForm({ ...bannerForm, eyebrow: e.target.value })} placeholder="e.g. New Arrivals" /></Field>
          <Field label="Headline" hint="Use line breaks for multi-line titles"><Input value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} /></Field>
          <Field label="Subtitle" className="sm:col-span-2"><Textarea value={bannerForm.subtitle} onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })} /></Field>
          <Field label="CTA Label"><Input value={bannerForm.ctaLabel} onChange={(e) => setBannerForm({ ...bannerForm, ctaLabel: e.target.value })} /></Field>
          <Field label="CTA URL"><Input value={bannerForm.ctaUrl} onChange={(e) => setBannerForm({ ...bannerForm, ctaUrl: e.target.value })} /></Field>
          <Field label="Placement"><Select value={bannerForm.placement} onChange={(e) => setBannerForm({ ...bannerForm, placement: e.target.value })}><option value="hero">Homepage Hero</option><option value="promo">Promo Strip</option></Select></Field>
          <Field label="Sort Order"><Input type="number" value={bannerForm.sortOrder} onChange={(e) => setBannerForm({ ...bannerForm, sortOrder: Number(e.target.value) })} /></Field>
          <div className="sm:col-span-2"><Field label="Background Image"><div className="grid grid-cols-8 gap-1.5">{GALLERY.map((url) => <button key={url} onClick={() => setBannerForm({ ...bannerForm, image: url })} className={cn('aspect-[4/3] overflow-hidden rounded border-2', bannerForm.image === url ? 'border-wine' : 'border-transparent opacity-70 hover:opacity-100')}><img src={url} alt="" className="h-full w-full object-cover" /></button>)}</div></Field></div>
          <Switch checked={bannerForm.isActive} onChange={(v) => setBannerForm({ ...bannerForm, isActive: v })} label="Banner is live" />
        </div>
      </Modal>

      <Modal open={modal?.type === 'page'} onClose={() => setModal(null)} title={modal?.editing ? 'Edit Page' : 'New Page'} size="lg" footer={<><Button variant="outline" onClick={() => setModal(null)}>Cancel</Button><Button onClick={savePage} disabled={saving}>{saving ? 'Saving…' : 'Save Page'}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Page Title"><Input value={pageForm.title} onChange={(e) => setPageForm({ ...pageForm, title: e.target.value, ...(!modal?.editing ? { slug: slugify(e.target.value) } : {}) })} /></Field>
          <Field label="Slug"><Input value={pageForm.slug} onChange={(e) => setPageForm({ ...pageForm, slug: slugify(e.target.value) })} /></Field>
          <Field label="Meta Title" className="sm:col-span-2"><Input value={pageForm.metaTitle} onChange={(e) => setPageForm({ ...pageForm, metaTitle: e.target.value })} /></Field>
          <Field label="Meta Description" className="sm:col-span-2"><Input value={pageForm.metaDescription} onChange={(e) => setPageForm({ ...pageForm, metaDescription: e.target.value })} /></Field>
          <Field label="Content (HTML)" className="sm:col-span-2"><Textarea rows={10} value={pageForm.content} onChange={(e) => setPageForm({ ...pageForm, content: e.target.value })} className="font-mono text-xs" /></Field>
          <Switch checked={pageForm.isPublished} onChange={(v) => setPageForm({ ...pageForm, isPublished: v })} label="Published" />
        </div>
      </Modal>

      <Modal open={modal?.type === 'post'} onClose={() => setModal(null)} title={modal?.editing ? 'Edit Journal Post' : 'New Journal Post'} size="lg" footer={<><Button variant="outline" onClick={() => setModal(null)}>Cancel</Button><Button onClick={savePost} disabled={saving}>{saving ? 'Saving…' : 'Save Post'}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Post Title" className="sm:col-span-2"><Input value={postForm.title} onChange={(e) => setPostForm({ ...postForm, title: e.target.value, ...(!modal?.editing ? { slug: slugify(e.target.value) } : {}) })} /></Field>
          <Field label="Slug"><Input value={postForm.slug} onChange={(e) => setPostForm({ ...postForm, slug: slugify(e.target.value) })} /></Field>
          <Field label="Author"><Input value={postForm.author} onChange={(e) => setPostForm({ ...postForm, author: e.target.value })} /></Field>
          <Field label="Excerpt" className="sm:col-span-2"><Textarea value={postForm.excerpt} onChange={(e) => setPostForm({ ...postForm, excerpt: e.target.value })} /></Field>
          <Field label="Content (HTML)" className="sm:col-span-2"><Textarea rows={8} value={postForm.content} onChange={(e) => setPostForm({ ...postForm, content: e.target.value })} className="font-mono text-xs" /></Field>
          <div className="sm:col-span-2"><Field label="Cover Image"><div className="grid grid-cols-8 gap-1.5">{GALLERY.map((url) => <button key={url} onClick={() => setPostForm({ ...postForm, image: url })} className={cn('aspect-[4/3] overflow-hidden rounded border-2', postForm.image === url ? 'border-wine' : 'border-transparent opacity-70 hover:opacity-100')}><img src={url} alt="" className="h-full w-full object-cover" /></button>)}</div></Field></div>
          <Switch checked={postForm.isPublished} onChange={(v) => setPostForm({ ...postForm, isPublished: v })} label="Published" />
        </div>
      </Modal>
    </div>
  );
}
