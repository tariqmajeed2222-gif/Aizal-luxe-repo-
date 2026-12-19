'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Heart, Minus, Plus, Star, Truck, ShieldCheck, RotateCcw, Scissors, Check, ChevronDown, Ruler } from 'lucide-react';
import type { Product } from '@/lib/types';
import { api } from '@/lib/api';
import { formatPrice, formatDate, cn } from '@/lib/utils';
import { useStore } from '@/components/providers';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const SIZE_GUIDE = [
  ['XS', '32', '24', '34'], ['S', '34', '26', '36'], ['M', '36', '28', '38'], ['L', '38', '30', '40'], ['XL', '40', '32', '42'],
];

export function ProductDetail({ product }: { product: Product }) {
  const { addToCart, cartLoading, wishlist, toggleWishlist, user, toast } = useStore();
  const [activeImg, setActiveImg] = useState(0);
  const [size, setSize] = useState<string | null>(product.variants?.length === 1 ? product.variants[0].size : null);
  const [qty, setQty] = useState(1);
  const [openSection, setOpenSection] = useState<string | null>('details');
  const [sizeGuide, setSizeGuide] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' });
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviews, setReviews] = useState(product.reviews || []);

  const stock = product.inventory?.quantity ?? 0;
  const price = Number(product.price);
  const compare = product.compareAtPrice ? Number(product.compareAtPrice) : 0;
  const discount = compare > price ? Math.round(((compare - price) / compare) * 100) : 0;
  const selectedVariant = product.variants?.find((v) => v.size === size);
  const saved = wishlist.includes(product.id);
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 5;

  const handleAdd = async (buyNow = false) => {
    if (!selectedVariant) { toast('Please select a size first', 'error'); return; }
    const ok = await addToCart(selectedVariant.id, qty, !buyNow);
    if (buyNow && ok) window.location.href = '/checkout';
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast('Please sign in to write a review', 'error'); return; }
    setReviewLoading(true);
    try {
      const created = await api(`/products/${product.id}/reviews`, { method: 'POST', body: JSON.stringify(reviewForm) });
      setReviews((r) => [created, ...r]);
      setReviewForm({ rating: 5, title: '', body: '' }); setReviewOpen(false);
      toast('Thank you — your review has been published');
    } catch (err: any) { toast(err.message, 'error'); }
    finally { setReviewLoading(false); }
  };

  const sections = [
    { key: 'details', title: 'Details & Fabric', content: <div className="space-y-3 text-sm leading-relaxed text-stone"><p>{product.description}</p>{product.fabric && <p><span className="font-medium text-ink">Fabric:</span> {product.fabric}</p>}{product.color && <p><span className="font-medium text-ink">Colour:</span> {product.color}</p>}{product.careInstructions && <p><span className="font-medium text-ink">Care:</span> {product.careInstructions}</p>}</div> },
    { key: 'shipping', title: 'Shipping & Delivery', content: <div className="space-y-2 text-sm leading-relaxed text-stone"><p>Complimentary express shipping on orders over PKR 15,000. Standard delivery in Pakistan takes 3–5 working days.</p><p>Bridal couture is made to order and delivered within 10–14 days with a dedicated client concierge.</p><p>International shipping via DHL Express, 5–9 working days. Duties may apply on arrival.</p></div> },
    { key: 'returns', title: 'Returns & Exchanges', content: <div className="space-y-2 text-sm leading-relaxed text-stone"><p>Ready-to-wear pieces can be returned or exchanged within 7 days of delivery, unworn with tags attached. Bridal couture and custom pieces are final sale.</p><p>Start a return from your account, or write to care@aizalluxe.com and our team will arrange collection.</p></div> },
  ];

  return (
    <div>
      <div className="border-b border-ink/[0.07] bg-ivory/50">
        <div className="container flex items-center gap-2 py-4 text-[11px] uppercase tracking-wide2 text-stone">
          <Link href="/" className="hover:text-ink">Home</Link><ChevronRight className="h-3 w-3" />
          <Link href="/shop" className="hover:text-ink">Shop</Link><ChevronRight className="h-3 w-3" />
          {product.category && <><Link href={`/shop?category=${product.category.slug}`} className="hover:text-ink">{product.category.name}</Link><ChevronRight className="h-3 w-3" /></>}
          <span className="truncate text-ink/70">{product.name}</span>
        </div>
      </div>

      <div className="container py-8 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] xl:gap-16">
          {/* Gallery */}
          <div className="grid gap-3 sm:grid-cols-[84px_1fr]">
            <div className="order-2 flex gap-3 overflow-x-auto sm:order-1 sm:flex-col sm:overflow-visible">
              {product.images?.map((img, i) => (
                <button key={img.id} onClick={() => setActiveImg(i)} className={cn('relative aspect-[3/4] w-[74px] shrink-0 overflow-hidden bg-ivory ring-offset-2 transition-all', activeImg === i ? 'ring-1 ring-wine' : 'opacity-70 hover:opacity-100')}>
                  <img src={img.url} alt={img.alt || product.name} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <div className="relative order-1 aspect-[4/5] overflow-hidden bg-ivory sm:order-2">
              {product.images?.[activeImg] && <img src={product.images[activeImg].url} alt={product.images[activeImg].alt || product.name} className="h-full w-full object-cover" />}
              <div className="absolute left-4 top-4 flex flex-col gap-2">
                {product.badge && <span className="bg-cream/95 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-wide2 backdrop-blur">{product.badge}</span>}
                {discount > 0 && <span className="bg-wine px-3 py-1.5 text-[9px] font-semibold uppercase tracking-wide2 text-cream">-{discount}%</span>}
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            {product.category && <p className="eyebrow">{product.category.name}</p>}
            <h1 className="h-display mt-2 text-4xl leading-[1.05] md:text-5xl">{product.name}</h1>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex gap-0.5 text-gold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={cn('h-3.5 w-3.5', i < Math.round(avgRating) && 'fill-current')} />)}</div>
              <span className="text-xs text-stone">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>
              <span className="text-stone/40">·</span>
              <span className="text-[11px] uppercase tracking-wide2 text-stone">SKU {product.sku}</span>
            </div>
            <p className="mt-5 text-[15px] leading-relaxed text-stone">{product.shortDescription}</p>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-display text-4xl">{formatPrice(price)}</span>
              {compare > price && <><span className="text-lg text-stone line-through">{formatPrice(compare)}</span><span className="bg-wine-soft px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-wine">Save {formatPrice(compare - price)}</span></>}
            </div>
            <p className="mt-1.5 text-[11px] text-stone">Inclusive of all taxes · Complimentary shipping over PKR 15,000</p>

            {stock > 0 && stock <= 5 && <p className="mt-4 inline-flex items-center gap-2 bg-gold/15 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-gold"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" /> Only {stock} left in the atelier</p>}
            {stock === 0 && <p className="mt-4 inline-flex bg-ink/5 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-stone">Sold out — join the waitlist below</p>}

            {/* Size */}
            {product.variants && product.variants.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-luxe">Select Size {size && <span className="ml-2 font-normal normal-case tracking-normal text-stone">— {size}</span>}</p>
                  {product.variants.length > 1 && <button onClick={() => setSizeGuide(true)} className="flex items-center gap-1.5 text-[11px] text-stone underline-offset-4 hover:text-ink hover:underline"><Ruler className="h-3.5 w-3.5" /> Size Guide</button>}
                </div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {product.variants.map((v) => (
                    <button key={v.id} disabled={stock === 0} onClick={() => setSize(v.size)} className={cn('h-12 min-w-[58px] border px-4 text-xs font-medium uppercase tracking-wide transition-all', size === v.size ? 'border-wine bg-wine text-cream' : 'border-ink/20 hover:border-ink', stock === 0 && 'cursor-not-allowed opacity-40')}>{v.size}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + CTA */}
            <div className="mt-7 flex flex-wrap items-stretch gap-3">
              <div className="flex h-[50px] items-center border border-ink/20">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-12 w-12 items-center justify-center hover:bg-ink/5" aria-label="Decrease quantity"><Minus className="h-3.5 w-3.5" /></button>
                <span className="w-10 text-center text-sm font-medium">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(Math.max(1, stock), q + 1))} className="flex h-12 w-12 items-center justify-center hover:bg-ink/5" aria-label="Increase quantity"><Plus className="h-3.5 w-3.5" /></button>
              </div>
              <Button onClick={() => handleAdd(false)} disabled={cartLoading || stock === 0} className="h-[50px] flex-1 px-6">{stock === 0 ? 'Sold Out' : cartLoading ? 'Adding…' : 'Add to Shopping Bag'}</Button>
              <button onClick={() => toggleWishlist(product.id)} aria-label="Wishlist" className={cn('flex h-[50px] w-[50px] items-center justify-center border transition-colors', saved ? 'border-wine bg-wine-soft text-wine' : 'border-ink/20 hover:border-ink')}><Heart className={cn('h-[18px] w-[18px]', saved && 'fill-current')} /></button>
            </div>
            {stock > 0 && <Button onClick={() => handleAdd(true)} disabled={cartLoading} variant="dark" className="mt-3 h-[50px] w-full">Buy It Now</Button>}
            {stock === 0 && <form onSubmit={(e) => { e.preventDefault(); toast('You are on the waitlist — we will be in touch.'); }} className="mt-3 flex gap-2"><Input required type="email" placeholder="Email for restock alert" /><Button type="submit" variant="dark">Notify Me</Button></form>}

            {/* Trust row */}
            <div className="mt-7 grid grid-cols-3 gap-3 border-y border-ink/10 py-5">
              {[{ icon: Truck, t: 'Express Shipping', s: '3–5 working days' }, { icon: Scissors, t: 'Made by Hand', s: 'In our Lahore atelier' }, { icon: RotateCcw, t: '7-Day Returns', s: 'On ready-to-wear' }].map(({ icon: Icon, t, s }) => (
                <div key={t} className="flex flex-col items-center gap-1.5 text-center">
                  <Icon className="h-5 w-5 text-wine" strokeWidth={1.4} />
                  <p className="text-[10px] font-semibold uppercase tracking-wide">{t}</p>
                  <p className="text-[10px] text-stone">{s}</p>
                </div>
              ))}
            </div>

            {/* Accordions */}
            <div className="mt-2">
              {sections.map((s) => (
                <div key={s.key} className="border-b border-ink/10">
                  <button onClick={() => setOpenSection(openSection === s.key ? null : s.key)} className="flex w-full items-center justify-between py-4 text-left text-[11px] font-semibold uppercase tracking-luxe">
                    {s.title} <ChevronDown className={cn('h-4 w-4 transition-transform', openSection === s.key && 'rotate-180')} />
                  </button>
                  {openSection === s.key && <div className="pb-5">{s.content}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-20 border-t border-ink/10 pt-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Client Reviews</p>
              <h2 className="h-display mt-2 text-3xl md:text-4xl">Worn &amp; reviewed.</h2>
              <div className="mt-3 flex items-center gap-3"><div className="flex gap-0.5 text-gold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={cn('h-4 w-4', i < Math.round(avgRating) && 'fill-current')} />)}</div><span className="text-sm text-stone">{avgRating.toFixed(1)} out of 5 · {reviews.length} reviews</span></div>
            </div>
            <Button variant="outline" onClick={() => setReviewOpen((v) => !v)}>Write a Review</Button>
          </div>
          {reviewOpen && (
            <form onSubmit={submitReview} className="card-luxe mt-6 grid gap-4 p-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wide2">Rating</label>
                <div className="flex gap-1.5">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} onClick={() => setReviewForm((f) => ({ ...f, rating: n }))} className={cn('h-9 w-9', n <= reviewForm.rating ? 'text-gold' : 'text-ink/20')}><Star className="h-6 w-6 fill-current" /></button>)}</div>
              </div>
              <div><label className="mb-2 block text-[11px] font-semibold uppercase tracking-wide2">Title</label><Input required value={reviewForm.title} onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))} placeholder="Sum up your experience" /></div>
              <div className="md:col-span-2"><label className="mb-2 block text-[11px] font-semibold uppercase tracking-wide2">Your Review</label><Textarea required value={reviewForm.body} onChange={(e) => setReviewForm((f) => ({ ...f, body: e.target.value }))} placeholder="Tell us about the fit, fabric and craftsmanship…" /></div>
              <div className="md:col-span-2 flex items-center gap-3"><Button type="submit" disabled={reviewLoading}>{reviewLoading ? 'Publishing…' : 'Publish Review'}</Button>{!user && <span className="text-xs text-stone">You will need to sign in first.</span>}</div>
            </form>
          )}
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {reviews.length === 0 ? <p className="text-sm text-stone">Be the first to review this piece.</p> : reviews.map((r) => (
              <article key={r.id} className="card-luxe p-6">
                <div className="flex items-center justify-between"><div className="flex gap-0.5 text-gold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={cn('h-3.5 w-3.5', i < r.rating && 'fill-current')} />)}</div><span className="text-[11px] text-stone">{formatDate(r.createdAt)}</span></div>
                <h3 className="mt-3 font-display text-xl">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">{r.body}</p>
                <p className="mt-4 text-[11px] font-medium uppercase tracking-wide2">{r.user ? `${r.user.firstName} ${r.user.lastName.charAt(0)}.` : 'Verified Client'} <span className="ml-1 font-normal normal-case tracking-normal text-emerald-700">· Verified Buyer</span></p>
              </article>
            ))}
          </div>
        </section>

        {/* Related */}
        {product.related && product.related.length > 0 && (
          <section className="mt-20 border-t border-ink/10 pt-14">
            <p className="eyebrow">You May Also Love</p>
            <h2 className="h-display mt-2 text-3xl md:text-4xl">Complete the look.</h2>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
              {product.related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </section>
        )}
      </div>

      {sizeGuide && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setSizeGuide(false)} />
          <div className="relative w-full max-w-md bg-cream p-7 shadow-2xl">
            <h3 className="font-display text-2xl">Size Guide</h3>
            <p className="mt-1 text-xs text-stone">Body measurements in inches. Our pieces fit true to size; size up for a relaxed fit.</p>
            <table className="mt-5 w-full text-left text-sm">
              <thead><tr className="border-b border-ink/15 text-[10px] uppercase tracking-wide2 text-stone"><th className="py-2.5">Size</th><th className="py-2.5">Bust</th><th className="py-2.5">Waist</th><th className="py-2.5">Hip</th></tr></thead>
              <tbody>{SIZE_GUIDE.map(([s, b, w, h]) => <tr key={s} className="border-b border-ink/[0.07]"><td className="py-3 font-medium">{s}</td><td className="py-3 text-stone">{b}"</td><td className="py-3 text-stone">{w}"</td><td className="py-3 text-stone">{h}"</td></tr>)}</tbody>
            </table>
            <Button variant="dark" className="mt-6 w-full" onClick={() => setSizeGuide(false)}>Got It</Button>
            <Link href="/size-guide" className="mt-3 block text-center text-[11px] text-stone underline-offset-4 hover:text-ink hover:underline">View the full Pakistani size guide →</Link>
          </div>
        </div>
      )}
    </div>
  );
}
