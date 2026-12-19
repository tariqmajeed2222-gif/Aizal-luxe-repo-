import type { MetadataRoute } from 'next';
import { serverApi } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const res = await serverApi<{ data: { slug: string; updatedAt: string }[] }>('/products?limit=48');
  const posts = await serverApi<{ slug: string; updatedAt: string }[]>('/blog');
  const cats = await serverApi<{ slug: string }[]>('/categories');
  const staticPages = ['', '/shop', '/size-guide', '/journal', '/track', '/account', '/pages/our-story', '/pages/craftsmanship', '/pages/shipping-delivery', '/pages/returns-exchanges', '/pages/contact', '/pages/privacy-policy', '/pages/terms-of-service'];
  return [
    ...staticPages.map((p) => ({ url: `${base}${p}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.7 })),
    ...(res?.data || []).map((p) => ({ url: `${base}/product/${p.slug}`, lastModified: new Date(p.updatedAt), changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...(cats || []).map((c) => ({ url: `${base}/shop?category=${c.slug}`, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...(posts || []).map((p) => ({ url: `${base}/journal/${p.slug}`, lastModified: new Date(p.updatedAt), changeFrequency: 'monthly' as const, priority: 0.5 })),
  ];
}
