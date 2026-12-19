'use client';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X, ChevronDown, Search } from 'lucide-react';
import { api } from '@/lib/api';
import type { Category, Collection, Product } from '@/lib/types';
import { ProductCard, ProductCardSkeleton } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Filters = { colors: { color: string; colorHex: string }[]; categories: Category[]; collections: Collection[] };
const SORTS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'popular', label: 'Most Loved' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name', label: 'Alphabetical' },
];

function ShopInner() {
  const params = useSearchParams();
  const router = useRouter();
  const qs = params.toString();
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 12, totalPages: 1 });
  const [filters, setFilters] = useState<Filters>({ colors: [], categories: [], collections: [] });
  const [loading, setLoading] = useState(true);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [search, setSearch] = useState(params.get('search') || '');

  const get = useCallback((k: string) => params.get(k) || '', [params]);
  const category = get('category');
  const collection = get('collection');
  const sort = get('sort') || 'newest';
  const size = get('size');
  const color = get('color');
  const searchQ = get('search');
  const minPrice = get('minPrice');
  const maxPrice = get('maxPrice');
  const page = Number(get('page') || 1);

  const setParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(qs);
    for (const [k, v] of Object.entries(updates)) { if (v) next.set(k, v); else next.delete(k); }
    if (!('page' in updates)) next.delete('page');
    router.push(`/shop?${next.toString()}`, { scroll: false });
  };

  useEffect(() => {
    api<Filters>('/products/filters').then(setFilters).catch(() => {});
  }, []);

  useEffect(() => {
    setSearch(searchQ);
    let cancelled = false;
    setLoading(true);
    const query = new URLSearchParams({ page: String(page), limit: '12', sort });
    for (const k of ['category', 'collection', 'size', 'color', 'search', 'minPrice', 'maxPrice']) {
      const v = params.get(k); if (v) query.set(k, v);
    }
    api<{ data: Product[]; meta: any }>(`/products?${query.toString()}`)
      .then((res) => { if (!cancelled) { setProducts(res.data); setMeta(res.meta); } })
      .catch(() => { if (!cancelled) { setProducts([]); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [params, page, sort]);

  const activeCat = filters.categories.find((c) => c.slug === category);
  const activeCol = filters.collections.find((c) => c.slug === collection);
  const heading = searchQ ? `Search: “${searchQ}”` : activeCat?.name || activeCol?.name || 'The Collection';
  const subheading = activeCat?.description || activeCol?.description || 'Hand-embroidered couture, sculpted formals and elevated essentials — made by hand in Lahore.';
  const activeFilterCount = [category, collection, size, color, minPrice, maxPrice].filter(Boolean).length;

  const FilterPanel = () => (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-luxe">Categories</p>
        <div className="mt-4 space-y-2.5">
          <button onClick={() => setParam({ category: null })} className={cn('block text-left text-sm transition-colors hover:text-wine', !category ? 'font-medium text-wine' : 'text-stone')}>All Pieces</button>
          {filters.categories.map((c) => (
            <button key={c.id} onClick={() => setParam({ category: c.slug })} className={cn('flex w-full items-center justify-between text-left text-sm transition-colors hover:text-wine', category === c.slug ? 'font-medium text-wine' : 'text-stone')}>
              {c.name} <span className="text-[11px] opacity-60">{c._count?.products ?? ''}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="border-t border-ink/10 pt-7">
        <p className="text-[11px] font-semibold uppercase tracking-luxe">Collections</p>
        <div className="mt-4 space-y-2.5">
          {filters.collections.map((c) => (
            <button key={c.id} onClick={() => setParam({ collection: collection === c.slug ? null : c.slug })} className={cn('block text-left text-sm transition-colors hover:text-wine', collection === c.slug ? 'font-medium text-wine' : 'text-stone')}>{c.name}</button>
          ))}
        </div>
      </div>
      <div className="border-t border-ink/10 pt-7">
        <p className="text-[11px] font-semibold uppercase tracking-luxe">Size</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {['XS', 'S', 'M', 'L', 'XL', 'One Size'].map((s) => (
            <button key={s} onClick={() => setParam({ size: size === s ? null : s })} className={cn('h-10 min-w-[46px] border px-3 text-[11px] uppercase tracking-wide transition-colors', size === s ? 'border-wine bg-wine text-cream' : 'border-ink/15 text-ink hover:border-ink')}>{s}</button>
          ))}
        </div>
      </div>
      <div className="border-t border-ink/10 pt-7">
        <p className="text-[11px] font-semibold uppercase tracking-luxe">Colour</p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {filters.colors.map((c) => (
            <button key={c.color} onClick={() => setParam({ color: color === c.color ? null : c.color })} title={c.color} aria-label={c.color} className={cn('h-7 w-7 rounded-full border-2 transition-transform hover:scale-110', color === c.color ? 'border-wine ring-2 ring-wine ring-offset-2' : 'border-ink/15')} style={{ backgroundColor: c.colorHex || '#ccc' }} />
          ))}
        </div>
      </div>
      <div className="border-t border-ink/10 pt-7">
        <p className="text-[11px] font-semibold uppercase tracking-luxe">Price (PKR)</p>
        <form className="mt-4 flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); setParam({ minPrice: String(fd.get('min') || ''), maxPrice: String(fd.get('max') || '') }); }}>
          <input name="min" defaultValue={minPrice} placeholder="Min" inputMode="numeric" className="input-luxe h-10 px-3 text-xs" />
          <span className="text-stone">–</span>
          <input name="max" defaultValue={maxPrice} placeholder="Max" inputMode="numeric" className="input-luxe h-10 px-3 text-xs" />
          <button type="submit" className="h-10 shrink-0 bg-ink px-3 text-[10px] uppercase tracking-wide text-cream hover:bg-wine">Go</button>
        </form>
      </div>
      {activeFilterCount > 0 && <button onClick={() => router.push(searchQ ? `/shop?search=${encodeURIComponent(searchQ)}` : '/shop')} className="text-[11px] uppercase tracking-wide2 text-wine underline underline-offset-4">Clear all filters ({activeFilterCount})</button>}
    </div>
  );

  return (
    <div>
      <section className="border-b border-ink/[0.07] bg-ivory/60">
        <div className="container py-12 lg:py-16">
          <p className="eyebrow">Aizal Luxe · {meta.total} pieces</p>
          <h1 className="h-display mt-3 text-4xl md:text-5xl lg:text-6xl">{heading}</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone">{subheading}</p>
        </div>
      </section>

      <div className="container py-8 lg:py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <form onSubmit={(e) => { e.preventDefault(); setParam({ search: search || null }); }} className="flex w-full max-w-sm items-center border-b border-ink/20 pb-1">
            <Search className="h-4 w-4 text-stone" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search the collection…" className="h-9 flex-1 bg-transparent px-3 text-sm focus:outline-none" />
            {search && <button type="button" onClick={() => { setSearch(''); setParam({ search: null }); }}><X className="h-4 w-4 text-stone" /></button>}
          </form>
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileFilters(true)} className="flex h-10 items-center gap-2 border border-ink/20 px-4 text-[11px] uppercase tracking-wide2 lg:hidden"><SlidersHorizontal className="h-3.5 w-3.5" /> Filters {activeFilterCount > 0 && `(${activeFilterCount})`}</button>
            <div className="relative">
              <button onClick={() => setSortOpen((v) => !v)} className="flex h-10 items-center gap-2 border border-ink/20 px-4 text-[11px] uppercase tracking-wide2">{SORTS.find((s) => s.value === sort)?.label} <ChevronDown className="h-3.5 w-3.5" /></button>
              {sortOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setSortOpen(false)} />
                  <div className="absolute right-0 top-11 z-20 w-56 border border-ink/10 bg-cream p-1.5 shadow-xl">
                    {SORTS.map((s) => <button key={s.value} onClick={() => { setParam({ sort: s.value }); setSortOpen(false); }} className={cn('block w-full px-3 py-2.5 text-left text-xs hover:bg-ink/5', sort === s.value && 'font-medium text-wine')}>{s.label}</button>)}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-[240px_1fr] xl:gap-14">
          <aside className="hidden lg:block"><FilterPanel /></aside>
          <div>
            {activeFilterCount > 0 && (
              <div className="mb-6 flex flex-wrap gap-2">
                {category && <button onClick={() => setParam({ category: null })} className="flex items-center gap-1.5 border border-wine/30 bg-wine-soft px-3 py-1.5 text-[10px] uppercase tracking-wide text-wine">{activeCat?.name || category} <X className="h-3 w-3" /></button>}
                {collection && <button onClick={() => setParam({ collection: null })} className="flex items-center gap-1.5 border border-wine/30 bg-wine-soft px-3 py-1.5 text-[10px] uppercase tracking-wide text-wine">{activeCol?.name || collection} <X className="h-3 w-3" /></button>}
                {size && <button onClick={() => setParam({ size: null })} className="flex items-center gap-1.5 border border-wine/30 bg-wine-soft px-3 py-1.5 text-[10px] uppercase tracking-wide text-wine">Size {size} <X className="h-3 w-3" /></button>}
                {color && <button onClick={() => setParam({ color: null })} className="flex items-center gap-1.5 border border-wine/30 bg-wine-soft px-3 py-1.5 text-[10px] uppercase tracking-wide text-wine">{color} <X className="h-3 w-3" /></button>}
                {(minPrice || maxPrice) && <button onClick={() => setParam({ minPrice: null, maxPrice: null })} className="flex items-center gap-1.5 border border-wine/30 bg-wine-soft px-3 py-1.5 text-[10px] uppercase tracking-wide text-wine">Price filter <X className="h-3 w-3" /></button>}
              </div>
            )}
            {loading ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">{Array.from({ length: 9 }).map((_, i) => <ProductCardSkeleton key={i} />)}</div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center border border-dashed border-ink/15 py-24 text-center">
                <p className="font-display text-3xl">Nothing matches just yet.</p>
                <p className="mt-2 max-w-xs text-sm text-stone">Try removing a filter or exploring the full collection.</p>
                <button onClick={() => router.push('/shop')} className="btn-primary mt-6">View All Pieces</button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">
                  {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
                </div>
                {meta.totalPages > 1 && (
                  <div className="mt-14 flex items-center justify-center gap-2">
                    <button disabled={page <= 1} onClick={() => setParam({ page: String(page - 1) })} className="h-10 border border-ink/15 px-4 text-[11px] uppercase tracking-wide disabled:opacity-40">Previous</button>
                    {Array.from({ length: meta.totalPages }).map((_, i) => (
                      <button key={i} onClick={() => setParam({ page: String(i + 1) })} className={cn('h-10 w-10 text-xs', page === i + 1 ? 'bg-wine text-cream' : 'border border-ink/15 hover:border-ink')}>{i + 1}</button>
                    ))}
                    <button disabled={page >= meta.totalPages} onClick={() => setParam({ page: String(page + 1) })} className="h-10 border border-ink/15 px-4 text-[11px] uppercase tracking-wide disabled:opacity-40">Next</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {mobileFilters && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setMobileFilters(false)} />
          <div className="absolute inset-y-0 left-0 w-[88%] max-w-sm overflow-y-auto bg-cream p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl">Refine Selection</h2>
              <button onClick={() => setMobileFilters(false)}><X className="h-5 w-5" /></button>
            </div>
            <FilterPanel />
            <button onClick={() => setMobileFilters(false)} className="btn-primary mt-8 w-full">Show {meta.total} Pieces</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function ShopClient() {
  return <Suspense fallback={<div className="container py-20"><div className="grid grid-cols-2 gap-6 md:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}</div></div>}><ShopInner /></Suspense>;
}
