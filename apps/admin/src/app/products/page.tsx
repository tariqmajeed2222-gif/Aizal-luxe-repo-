'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Pencil, Trash2, Eye, Star, Archive, Package, Filter } from 'lucide-react';
import { api } from '@/lib/api';
import type { Category, Collection, Product } from '@/lib/types';
import { formatPrice, cn, slugify, STORE } from '@/lib/utils';
import { Badge, Button, EmptyState, Field, Input, Modal, PageHeader, Select, Spinner, statusTone, Textarea, Switch } from '@/components/ui';

const IMAGE_OPTIONS = [
  '1469334031218-e382a71b716b','1485968579580-b6d095142e6e','1490481651871-ab68de25d43d','1496747611176-843222e1e57c','1509631179647-0177331693ae','1515886657613-9f3515b0c78f','1525507119028-ed4c629a60a3','1529139574466-a303027c1d8b','1539008835657-9e8e9680c956','1539109136881-3be0616acf4b','1551803091-e20673f15770','1558769132-cb1aea458c5e','1566174053879-31528523f8ae','1568252542512-9fe8fe9c87bb','1572804013309-59a88b7e92f1','1581044777550-4cfa60707c03','1583391733956-3750e0ff4e8b','1585487000160-6ebcfceb0d03','1591369822096-ffd140ec948f','1594633312681-425c7b97ccd1','1595777457583-95e059d581b8','1610030469983-98e550d6193c','1612336307429-8a898d10e223','1617019114583-affb34d1b3cd',
].map((id) => `/images/${id}.jpg`);

const emptyForm: any = {
  name: '', sku: '', price: '', compareAtPrice: '', costPrice: '', categoryId: '', collectionId: '', description: '', shortDescription: '',
  fabric: '', careInstructions: 'Dry clean only.', color: '', colorHex: '#8B1E2D', badge: '', status: 'ACTIVE', isFeatured: false, isNewArrival: false, isBestSeller: false,
  stock: 0, reorderLevel: 5, sizes: ['XS', 'S', 'M', 'L', 'XL'], images: [IMAGE_OPTIONS[9]],
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [cats, setCats] = useState<Category[]>([]);
  const [cols, setCols] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<{ open: boolean; editing: Product | null }>({ open: false, editing: null });
  const [form, setForm] = useState<any>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const q = new URLSearchParams({ page: String(page), limit: '20' });
    if (search) q.set('search', search);
    if (status) q.set('status', status);
    try { const res = await api<{ data: Product[]; meta: any }>(`/admin/products?${q}`); setProducts(res.data); setMeta(res.meta); } catch {}
    finally { setLoading(false); }
  }, [page, search, status]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { api<Category[]>('/admin/categories').then(setCats).catch(() => {}); api<Collection[]>('/admin/collections').then(setCols).catch(() => {}); }, []);

  const openCreate = () => { setForm({ ...emptyForm, categoryId: cats[0]?.id || '' }); setModal({ open: true, editing: null }); };
  const openEdit = (p: Product) => {
    setForm({
      name: p.name, sku: p.sku, price: String(p.price), compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '', costPrice: p.costPrice ? String(p.costPrice) : '',
      categoryId: p.categoryId || p.category?.id || '', collectionId: p.collectionId || '', description: p.description, shortDescription: p.shortDescription,
      fabric: p.fabric || '', careInstructions: p.careInstructions || '', color: p.color || '', colorHex: p.colorHex || '#8B1E2D', badge: p.badge || '',
      status: p.status, isFeatured: p.isFeatured, isNewArrival: p.isNewArrival, isBestSeller: p.isBestSeller, stock: p.inventory?.quantity ?? 0, reorderLevel: p.inventory?.reorderLevel ?? 5,
      sizes: p.variants.filter((v) => v.isActive).map((v) => v.size), images: p.images.map((i) => i.url),
    });
    setModal({ open: true, editing: p });
  };

  const save = async () => {
    if (!form.name || !form.sku || !form.price || !form.categoryId) return;
    setSaving(true);
    try {
      if (modal.editing) await api(`/admin/products/${modal.editing.id}`, { method: 'PATCH', body: JSON.stringify(form) });
      else await api('/admin/products', { method: 'POST', body: JSON.stringify(form) });
      setModal({ open: false, editing: null }); await load();
    } catch (e: any) { alert(e.message); }
    finally { setSaving(false); }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    try { await api(`/admin/products/${deleteTarget.id}`, { method: 'DELETE' }); setDeleteTarget(null); await load(); }
    catch (e: any) { alert(e.message); }
  };

  const toggleField = async (p: Product, field: 'isFeatured' | 'isNewArrival' | 'isBestSeller') => {
    try { await api(`/admin/products/${p.id}`, { method: 'PATCH', body: JSON.stringify({ [field]: !p[field] }) }); await load(); } catch (e: any) { alert(e.message); }
  };

  const toggleSize = (s: string) => setForm((f: any) => ({ ...f, sizes: f.sizes.includes(s) ? f.sizes.filter((x: string) => x !== s) : [...f.sizes, s] }));
  const toggleImage = (url: string) => setForm((f: any) => ({ ...f, images: f.images.includes(url) ? (f.images.length > 1 ? f.images.filter((x: string) => x !== url) : f.images) : [...f.images, url] }));

  return (
    <div>
      <PageHeader title="Products" subtitle={`${meta.total} pieces in your catalog`} actions={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Product</Button>} />

      <div className="card-admin mb-4 flex flex-wrap items-center gap-2.5 p-3">
        <div className="relative min-w-[200px] flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or SKU…" className="input-admin pl-9" /></div>
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-auto min-w-[150px]"><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="DRAFT">Draft</option><option value="ARCHIVED">Archived</option></Select>
      </div>

      <div className="card-admin overflow-hidden">
        {loading ? <div className="flex justify-center py-20"><Spinner className="h-6 w-6 text-wine" /></div> : products.length === 0 ? (
          <EmptyState icon={Package} title="No products found" text="Adjust your filters or add your first piece." action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Product</Button>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table-admin w-full min-w-[860px]">
                <thead><tr className="bg-ink/[0.015]"><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Flags</th><th className="text-right">Actions</th></tr></thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-10 shrink-0 overflow-hidden rounded bg-ivory">{p.images?.[0] && <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />}</div>
                          <div className="min-w-0"><p className="truncate font-medium">{p.name}</p><p className="text-[11px] text-stone">{p.sku}</p></div>
                        </div>
                      </td>
                      <td className="text-xs text-stone">{p.category?.name}</td>
                      <td><p className="font-medium">{formatPrice(p.price)}</p>{p.compareAtPrice && <p className="text-[11px] text-stone line-through">{formatPrice(p.compareAtPrice)}</p>}</td>
                      <td><span className={cn('text-sm font-medium', (p.inventory?.quantity ?? 0) === 0 ? 'text-red-600' : (p.inventory?.quantity ?? 0) <= 10 ? 'text-amber-600' : '')}>{p.inventory?.quantity ?? 0}</span></td>
                      <td><Badge tone={statusTone(p.status)}>{p.status}</Badge></td>
                      <td>
                        <div className="flex gap-1">
                          <button onClick={() => toggleField(p, 'isFeatured')} title="Featured" className={cn('flex h-6 w-6 items-center justify-center rounded', p.isFeatured ? 'bg-wine text-white' : 'bg-ink/[0.05] text-stone hover:text-ink')}><Star className="h-3 w-3" /></button>
                          <button onClick={() => toggleField(p, 'isNewArrival')} title="New arrival" className={cn('rounded px-1.5 py-1 text-[9px] font-semibold uppercase', p.isNewArrival ? 'bg-gold text-white' : 'bg-ink/[0.05] text-stone')}>New</button>
                          <button onClick={() => toggleField(p, 'isBestSeller')} title="Best seller" className={cn('rounded px-1.5 py-1 text-[9px] font-semibold uppercase', p.isBestSeller ? 'bg-emerald-600 text-white' : 'bg-ink/[0.05] text-stone')}>Best</button>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`${STORE}/product/${p.slug}`} target="_blank" className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-ink/5 hover:text-ink" title="View on storefront"><Eye className="h-4 w-4" /></Link>
                          <button onClick={() => openEdit(p)} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-ink/5 hover:text-ink" title="Edit"><Pencil className="h-4 w-4" /></button>
                          <button onClick={() => setDeleteTarget(p)} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-red-50 hover:text-red-600" title="Archive / delete"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {meta.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-ink/[0.06] px-4 py-3 text-xs text-stone">
                <span>Page {meta.page} of {meta.totalPages}</span>
                <div className="flex gap-2"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button><Button variant="outline" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage(page + 1)}>Next</Button></div>
              </div>
            )}
          </>
        )}
      </div>

      <Modal open={modal.open} onClose={() => setModal({ open: false, editing: null })} title={modal.editing ? 'Edit Product' : 'Add Product'} description={modal.editing ? modal.editing.sku : 'Create a new piece for your catalog'} size="xl" footer={<><Button variant="outline" onClick={() => setModal({ open: false, editing: null })}>Cancel</Button><Button onClick={save} disabled={saving}>{saving ? 'Saving…' : modal.editing ? 'Save Changes' : 'Create Product'}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product Name" className="sm:col-span-2"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, ...(!modal.editing ? { slug: slugify(e.target.value) } : {}) })} placeholder="e.g. Noor Bridal Lehenga" /></Field>
          <Field label="SKU"><Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })} placeholder="AL-BR-010" /></Field>
          <Field label="Status"><Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="ACTIVE">Active</option><option value="DRAFT">Draft</option><option value="ARCHIVED">Archived</option></Select></Field>
          <Field label="Price (PKR)"><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
          <Field label="Compare-at Price (PKR)"><Input type="number" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} placeholder="Optional" /></Field>
          <Field label="Cost Price (PKR)" hint="Used for profit reporting"><Input type="number" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} placeholder="Optional" /></Field>
          <Field label="Stock Quantity"><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></Field>
          <Field label="Category"><Select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}><option value="">Select category</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
          <Field label="Collection"><Select value={form.collectionId} onChange={(e) => setForm({ ...form, collectionId: e.target.value })}><option value="">None</option>{cols.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
          <Field label="Short Description" className="sm:col-span-2"><Input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} placeholder="One-line summary shown on cards" /></Field>
          <Field label="Full Description" className="sm:col-span-2"><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Fabric, fit, craftsmanship and styling notes" /></Field>
          <Field label="Fabric"><Input value={form.fabric} onChange={(e) => setForm({ ...form, fabric: e.target.value })} placeholder="e.g. Raw silk, organza" /></Field>
          <Field label="Care Instructions"><Input value={form.careInstructions} onChange={(e) => setForm({ ...form, careInstructions: e.target.value })} /></Field>
          <Field label="Colour Name"><Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} placeholder="e.g. Crimson" /></Field>
          <Field label="Colour Swatch"><div className="flex gap-2"><input type="color" value={form.colorHex} onChange={(e) => setForm({ ...form, colorHex: e.target.value })} className="h-10 w-14 cursor-pointer rounded-lg border border-ink/10 bg-white p-1" /><Input value={form.colorHex} onChange={(e) => setForm({ ...form, colorHex: e.target.value })} /></div></Field>
          <Field label="Badge"><Input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} placeholder="e.g. Atelier Icon, New, Limited" /></Field>
          <Field label="Reorder Level"><Input type="number" value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })} /></Field>
          <div className="sm:col-span-2">
            <label className="label-admin">Available Sizes</label>
            <div className="flex flex-wrap gap-2">{(['XS', 'S', 'M', 'L', 'XL', 'One Size'] as const).map((s) => <button type="button" key={s} onClick={() => toggleSize(s)} className={cn('h-9 rounded-lg border px-3.5 text-xs font-medium transition-colors', form.sizes.includes(s) ? 'border-wine bg-wine text-white' : 'border-ink/12 bg-white text-stone hover:border-ink/30')}>{s}</button>)}</div>
          </div>
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between"><label className="label-admin mb-0">Product Images</label><button type="button" onClick={() => setGalleryOpen((v) => !v)} className="text-[11px] font-medium text-wine hover:underline">{galleryOpen ? 'Hide gallery' : 'Choose from gallery'}</button></div>
            <div className="mt-2 flex flex-wrap gap-2">
              {form.images.map((url: string) => (
                <div key={url} className="relative h-20 w-16 overflow-hidden rounded-lg border border-ink/10"><img src={url} alt="" className="h-full w-full object-cover" /><button type="button" onClick={() => setForm({ ...form, images: form.images.filter((x: string) => x !== url) })} className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-ink/80 text-[10px] text-white">×</button></div>
              ))}
            </div>
            {galleryOpen && <div className="mt-3 grid grid-cols-6 gap-1.5 sm:grid-cols-8">{IMAGE_OPTIONS.map((url) => <button type="button" key={url} onClick={() => toggleImage(url)} className={cn('relative aspect-[3/4] overflow-hidden rounded border-2', form.images.includes(url) ? 'border-wine' : 'border-transparent opacity-75 hover:opacity-100')}><img src={url} alt="" className="h-full w-full object-cover" /></button>)}</div>}
          </div>
          <div className="sm:col-span-2 flex flex-wrap gap-5 rounded-lg bg-ink/[0.02] p-3">
            <Switch checked={form.isFeatured} onChange={(v) => setForm({ ...form, isFeatured: v })} label="Featured" />
            <Switch checked={form.isNewArrival} onChange={(v) => setForm({ ...form, isNewArrival: v })} label="New Arrival" />
            <Switch checked={form.isBestSeller} onChange={(v) => setForm({ ...form, isBestSeller: v })} label="Best Seller" />
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Remove this product?" description={deleteTarget?.name} size="sm" footer={<><Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" onClick={remove}>Archive / Delete</Button></>}>
        <p className="text-sm leading-relaxed text-stone">Products with existing orders are archived instead of deleted to preserve order history. This cannot be undone for products with no sales.</p>
      </Modal>
    </div>
  );
}
