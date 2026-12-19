import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { serverApi } from '@/lib/api';
import type { Product } from '@/lib/types';
import { ProductDetail } from './product-detail';

export const dynamic = 'force-dynamic';

async function getProduct(slug: string) {
  const res = await serverApi<{ data: Product }>(`/products/${slug}`);
  return res?.data || null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: 'Product Not Found' };
  return {
    title: p.name,
    description: p.shortDescription || p.description.slice(0, 155),
    openGraph: { title: `${p.name} | Aizal Luxe`, description: p.shortDescription, images: p.images?.map((i) => i.url) || [] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: product.name, description: product.shortDescription,
    sku: product.sku, brand: { '@type': 'Brand', name: 'Aizal Luxe' }, image: product.images?.map((i) => i.url),
    offers: { '@type': 'Offer', priceCurrency: 'PKR', price: Number(product.price), availability: (product.inventory?.quantity || 0) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetail product={product} />
    </>
  );
}
