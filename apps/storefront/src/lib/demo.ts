import demo from './demo-data.json';
import type { Banner, BlogPost, Category, Collection, PageContent, Product } from './types';

type Stamped = { createdAt: string; updatedAt?: string };
type DemoProduct = Product & Stamped;
type DemoDetail = Omit<Product, 'related'> & Stamped & { related: string[] };
type DemoBlog = BlogPost & { updatedAt?: string };

const data = demo as unknown as {
  products: DemoProduct[];
  details: Record<string, DemoDetail>;
  categories: Category[];
  collections: Collection[];
  banners: Banner[];
  blog: DemoBlog[];
  posts: Record<string, DemoBlog>;
  pages: Record<string, PageContent>;
  filters: { colors: { color: string; colorHex: string }[]; categories: Category[]; collections: Collection[] };
};

const bySlug = (list: Product[]) => new Map(list.map((p) => [p.slug, p]));
const productIndex = bySlug(data.products);

function matches(p: Product, q: Record<string, string>) {
  if (q.category && p.category?.slug !== q.category) return false;
  if (q.collection && p.collection?.slug !== q.collection) return false;
  if (q.featured === 'true' && !p.isFeatured) return false;
  if (q.newArrival === 'true' && !p.isNewArrival) return false;
  if (q.bestSeller === 'true' && !p.isBestSeller) return false;
  if (q.color && (p.color || '').toLowerCase() !== q.color.toLowerCase()) return false;
  if (q.size && !p.variants?.some((v) => v.size === q.size)) return false;
  if (q.minPrice && Number(p.price) < Number(q.minPrice)) return false;
  if (q.maxPrice && Number(p.price) > Number(q.maxPrice)) return false;
  if (q.search) {
    const s = q.search.toLowerCase();
    const hay = `${p.name} ${p.description} ${p.shortDescription} ${p.sku}`.toLowerCase();
    if (!hay.includes(s)) return false;
  }
  return true;
}

function sortProducts(list: DemoProduct[], sort?: string) {
  const arr = [...list];
  if (sort === 'price_asc') arr.sort((a, b) => Number(a.price) - Number(b.price));
  else if (sort === 'price_desc') arr.sort((a, b) => Number(b.price) - Number(a.price));
  else if (sort === 'name') arr.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === 'popular') arr.sort((a, b) => (b._count?.reviews || 0) - (a._count?.reviews || 0));
  else arr.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return arr;
}

export function demoListProducts(params: URLSearchParams) {
  const q: Record<string, string> = {};
  for (const [k, v] of params.entries()) if (v) q[k] = v;
  const page = Math.max(1, Number(q.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(q.limit) || 12));
  const all = sortProducts(data.products.filter((p) => matches(p, q)), q.sort);
  const total = all.length;
  return {
    data: all.slice((page - 1) * limit, page * limit),
    meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export function demoProduct(slug: string) {
  const detail = data.details[slug];
  if (!detail) return null;
  const related = (detail.related || [])
    .map((s) => productIndex.get(s))
    .filter((p): p is Product => Boolean(p));
  return { data: { ...detail, related } };
}

export function demoFilters() {
  return data.filters;
}

export function demoCategories() {
  return data.categories;
}

export function demoCollections() {
  return data.collections;
}

export function demoBanners() {
  return data.banners;
}

export function demoBlog() {
  return data.blog;
}

export function demoPost(slug: string) {
  return data.posts[slug] || null;
}

export function demoPage(slug: string) {
  return data.pages[slug] || null;
}

export function demoSocials() {
  return [];
}

export function demoProductSlugs() {
  return data.products.map((p) => ({ slug: p.slug, updatedAt: p.updatedAt }));
}

export function demoPostSlugs() {
  return data.blog.map((p) => ({ slug: p.slug, updatedAt: p.updatedAt }));
}

// Resolves a GET API path against the baked-in catalog. Returns `undefined`
// for non-catalog endpoints or unknown slugs so callers behave as before.
export function demoResolve(path: string): unknown {
  const [rawPath, rawQuery = ''] = path.split('?');
  const clean = rawPath.replace(/^\/+|\/+$/g, '');
  const params = new URLSearchParams(rawQuery);
  const parts = clean.split('/');

  if (clean === 'products') return demoListProducts(params);
  if (clean === 'products/filters') return demoFilters();
  if (parts[0] === 'products' && parts[1]) return demoProduct(parts[1]);
  if (clean === 'categories') return demoCategories();
  if (clean === 'collections') return demoCollections();
  if (clean === 'banners') return demoBanners();
  if (clean === 'socials') return demoSocials();
  if (clean === 'blog') return demoBlog();
  if (parts[0] === 'blog' && parts[1]) return demoPost(parts[1]);
  if (parts[0] === 'pages' && parts[1]) return demoPage(parts[1]);
  return undefined;
}
