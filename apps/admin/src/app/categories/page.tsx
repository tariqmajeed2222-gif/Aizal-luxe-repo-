'use client';
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Layers, Trash, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import type { Category, Collection } from '@/lib/types';
import { cn, slugify } from '@/lib/utils';
import { Badge, Button, EmptyState, Field, Input, Modal, PageHeader, Spinner, Textarea, Switch } from '@/components/ui';

const GALLERY = ['1469334031218-e382a71b716b','1485968579580-b6d095142e6e','1490481651871-ab68de25d43d','1509631179647-0177331693ae','1515886657613-9f3515b0c78f','1525507119028-ed4c629a60a3','1539008835657-9e8e9680c956','1539109136881-3be0616acf4b','1551803091-e20673f15770','1568252542512-9fe8fe9c87bb','1572804013309-59a88b7e92f1','1581044777550-4cfa60707c03','1583391733956-3750e0ff4e8b','1591369822096-ffd140ec948f','1595777457583-95e059d581b8','1610030469983-98e550d6193c'].map((i) => `/images/${i}.jpg`);

export default function CategoriesPage() {
  const [cats, setCats] = useState<Category[]>([]);
  const [cols, setCols] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [catModal, setCatModal] = useState(false);
  const [colModal, setColModal] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catForm, setCatForm] = useState({ name: '', description: '', image: GALLERY[0], sortOrder: 0, isActive: true });
  const [colForm, setColForm] = useState({ name: '', description: '', image: GALLERY[1], isFeatured: true });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { const [c, k] = await Promise.all([api<Category[]>('/admin/categories'), api<Collection[]>('/admin/collections')]); setCats(c); setCols(k); } catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const saveCat = async () => {
    setSaving(true);
    try {
      if (editingCat) await api(`/admin/categories/${editingCat.id}`, { method: 'PATCH', body: JSON.stringify(catForm) });
      else await api('/admin/categories', { method: 'POST', body: JSON.stringify({ ...catForm, slug: slugify(catForm.name) }) });
      setCatModal(false); setEditingCat(null); await load();
    } catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };
  const saveCol = async () => {
    setSaving(true);
    try { await api('/admin/collections', { method: 'POST', body: JSON.stringify({ ...colForm, slug: slugify(colForm.name) }) }); setColModal(false); await load(); }
    catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };
  const toggleCat = async (c: Category) => { try { await api(`/admin/categories/${c.id}`, { method: 'PATCH', body: JSON.stringify({ isActive: !c.isActive }) }); await load(); } catch (e: any) { alert(e.message); } };
  const deleteCat = async (c: Category) => { if (!confirm(`Delete category "${c.name}"?`)) return; try { await api(`/admin/categories/${c.id}`, { method: 'DELETE' }); await load(); } catch (e: any) { alert(e.message); } };
  const deleteCol = async (c: Collection) => { if (!confirm(`Delete collection "${c.name}"?`)) return; try { await api(`/admin/collections/${c.id}`, { method: 'DELETE' }); await load(); } catch (e: any) { alert(e.message); } };

  if (loading) return <div className="flex justify-center py-24"><Spinner className="h-6 w-6 text-wine" /></div>;

  return (
    <div>
      <PageHeader title="Categories & Collections" subtitle="Organise how your catalog appears across the storefront." actions={<Button onClick={() => { setEditingCat(null); setCatForm({ name: '', description: '', image: GALLERY[0], sortOrder: cats.length, isActive: true }); setCatModal(true); }}><Plus className="h-4 w-4" /> Add Category</Button>} />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cats.map((c) => (
          <div key={c.id} className="card-admin overflow-hidden">
            <div className="relative h-32 bg-ivory">{c.image && <img src={c.image} alt={c.name} className="h-full w-full object-cover" />}<div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" /><div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-cream"><div><p className="font-display text-2xl leading-tight">{c.name}</p><p className="text-[10px] uppercase tracking-wide text-cream/70">{c._count?.products ?? 0} products</p></div><Badge tone={c.isActive ? 'green' : 'gray'}>{c.isActive ? 'Active' : 'Hidden'}</Badge></div></div>
            <p className="line-clamp-2 px-4 py-3 text-xs leading-relaxed text-stone">{c.description || 'No description'}</p>
            <div className="flex items-center justify-between border-t border-ink/[0.06] px-2 py-1.5">
              <div className="flex gap-1">
                <button onClick={() => { setEditingCat(c); setCatForm({ name: c.name, description: c.description || '', image: c.image || GALLERY[0], sortOrder: c.sortOrder, isActive: c.isActive }); setCatModal(true); }} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-ink/5 hover:text-ink"><Pencil className="h-3.5 w-3.5" /></button>
                <button onClick={() => toggleCat(c)} className="h-8 rounded-lg px-2.5 text-[11px] font-medium text-stone hover:bg-ink/5 hover:text-ink">{c.isActive ? 'Hide' : 'Publish'}</button>
              </div>
              <button onClick={() => deleteCat(c)} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <div className="mb-4 flex items-end justify-between"><div><h2 className="font-display text-[28px]">Curated Collections</h2><p className="mt-1 text-sm text-stone">Editorial groupings shown on the homepage and shop filters.</p></div><Button variant="outline" onClick={() => setColModal(true)}><Plus className="h-4 w-4" /> Add Collection</Button></div>
        {cols.length === 0 ? <div className="card-admin"><EmptyState icon={Layers} title="No collections yet" text="Create a collection to group pieces editorially." /></div> : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cols.map((c) => (
              <div key={c.id} className="card-admin flex items-center gap-4 p-4">
                <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-ivory">{c.image && <img src={c.image} alt="" className="h-full w-full object-cover" />}</div>
                <div className="min-w-0 flex-1"><p className="flex items-center gap-1.5 truncate font-medium">{c.name}{c.isFeatured && <Sparkles className="h-3 w-3 text-gold" />}</p><p className="text-[11px] text-stone">{c._count?.products ?? 0} products</p></div>
                <button onClick={() => deleteCol(c)} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-red-50 hover:text-red-600"><Trash className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={catModal} onClose={() => setCatModal(false)} title={editingCat ? 'Edit Category' : 'New Category'} footer={<><Button variant="outline" onClick={() => setCatModal(false)}>Cancel</Button><Button onClick={saveCat} disabled={saving}>{saving ? 'Saving…' : 'Save Category'}</Button></>}>
        <div className="space-y-4">
          <Field label="Category Name"><Input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} placeholder="e.g. Bridal Couture" /></Field>
          <Field label="Description"><Textarea value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} /></Field>
          <Field label="Cover Image"><div className="grid grid-cols-8 gap-1.5">{GALLERY.map((url) => <button key={url} onClick={() => setCatForm({ ...catForm, image: url })} className={cn('aspect-[3/4] overflow-hidden rounded border-2', catForm.image === url ? 'border-wine' : 'border-transparent opacity-70 hover:opacity-100')}><img src={url} alt="" className="h-full w-full object-cover" /></button>)}</div></Field>
          <div className="grid grid-cols-2 gap-4"><Field label="Sort Order"><Input type="number" value={catForm.sortOrder} onChange={(e) => setCatForm({ ...catForm, sortOrder: Number(e.target.value) })} /></Field><div className="pt-6"><Switch checked={catForm.isActive} onChange={(v) => setCatForm({ ...catForm, isActive: v })} label="Visible on storefront" /></div></div>
        </div>
      </Modal>

      <Modal open={colModal} onClose={() => setColModal(false)} title="New Collection" footer={<><Button variant="outline" onClick={() => setColModal(false)}>Cancel</Button><Button onClick={saveCol} disabled={saving}>{saving ? 'Saving…' : 'Create Collection'}</Button></>}>
        <div className="space-y-4">
          <Field label="Collection Name"><Input value={colForm.name} onChange={(e) => setColForm({ ...colForm, name: e.target.value })} placeholder="e.g. The Noor Bridal Edit" /></Field>
          <Field label="Description"><Textarea value={colForm.description} onChange={(e) => setColForm({ ...colForm, description: e.target.value })} /></Field>
          <Field label="Cover Image"><div className="grid grid-cols-8 gap-1.5">{GALLERY.map((url) => <button key={url} onClick={() => setColForm({ ...colForm, image: url })} className={cn('aspect-[3/4] overflow-hidden rounded border-2', colForm.image === url ? 'border-wine' : 'border-transparent opacity-70 hover:opacity-100')}><img src={url} alt="" className="h-full w-full object-cover" /></button>)}</div></Field>
          <Switch checked={colForm.isFeatured} onChange={(v) => setColForm({ ...colForm, isFeatured: v })} label="Feature this collection" />
        </div>
      </Modal>
    </div>
  );
}
