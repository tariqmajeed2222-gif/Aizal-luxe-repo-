'use client';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatPrice, cn } from '@/lib/utils';
import { useStore } from './providers';

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { wishlist, toggleWishlist } = useStore();
  const price = Number(product.price);
  const compare = product.compareAtPrice ? Number(product.compareAtPrice) : 0;
  const discount = compare > price ? Math.round(((compare - price) / compare) * 100) : 0;
  const img1 = product.images?.[0]?.url;
  const img2 = product.images?.[1]?.url || img1;
  const stock = product.inventory?.quantity ?? 0;
  const saved = wishlist.includes(product.id);

  return (
    <div className="group relative" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}>
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-ivory">
          {img1 && (
            <img src={img1} alt={product.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-all duration-[900ms] ease-out group-hover:scale-[1.04] group-hover:opacity-0" />
          )}
          {img2 && (
            <img src={img2} alt={`${product.name} alternate view`} loading="lazy" className="absolute inset-0 h-full w-full scale-[1.02] object-cover opacity-0 transition-all duration-[900ms] ease-out group-hover:scale-100 group-hover:opacity-100" />
          )}
          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {product.badge && <span className="bg-cream/95 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide2 text-ink backdrop-blur">{product.badge}</span>}
            {discount > 0 && <span className="bg-wine px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide2 text-cream">-{discount}%</span>}
            {stock === 0 && <span className="bg-ink/85 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide2 text-cream">Sold Out</span>}
            {stock > 0 && stock <= 5 && <span className="bg-gold px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide2 text-white">Only {stock} Left</span>}
          </div>
        </div>
      </Link>
      <button
        onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
        aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
        className={cn('absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-cream/90 backdrop-blur transition-all hover:bg-cream', saved ? 'text-wine' : 'text-ink/70')}
      >
        <Heart className={cn('h-4 w-4', saved && 'fill-current')} />
      </button>
      <div className="pt-4">
        <p className="text-[10px] uppercase tracking-wide2 text-stone">{product.category?.name || 'Aizal Luxe'}</p>
        <Link href={`/product/${product.slug}`} className="mt-1 block font-display text-[21px] leading-[1.15] transition-colors group-hover:text-wine">{product.name}</Link>
        <div className="mt-2 flex items-center gap-2.5">
          <span className="text-sm font-medium">{formatPrice(price)}</span>
          {compare > price && <span className="text-xs text-stone line-through">{formatPrice(compare)}</span>}
        </div>
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div>
      <div className="aspect-[3/4] animate-pulse bg-ink/[0.06]" />
      <div className="mt-4 h-2.5 w-16 animate-pulse bg-ink/[0.06]" />
      <div className="mt-3 h-5 w-3/4 animate-pulse bg-ink/[0.06]" />
      <div className="mt-3 h-3.5 w-24 animate-pulse bg-ink/[0.06]" />
    </div>
  );
}
