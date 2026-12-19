import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Sparkles, Truck, ShieldCheck, Scissors, Gem } from 'lucide-react';
import { serverApi } from '@/lib/api';
import type { Banner, Category, Collection, Product } from '@/lib/types';
import { HomeHero } from '@/components/home-hero';
import { ProductCard } from '@/components/product-card';
import { Reveal } from '@/components/reveal';

export const dynamic = 'force-dynamic';

const FALLBACK_BANNERS: Banner[] = [
  { id: 'h1', eyebrow: 'The Bridal Atelier · 2026', title: 'A bridal story,\nwritten by hand.', subtitle: 'Heirloom craftsmanship meets contemporary couture. Discover the Noor Bridal Edit, made to be remembered.', ctaLabel: 'Explore Bridal Couture', ctaUrl: '/shop?category=bridal-couture', image: '/images/1509631179647-0177331693ae.jpg', placement: 'hero' },
];

export default async function HomePage() {
  const [bannersRes, featuredRes, newRes, bestRes, catsRes, colsRes] = await Promise.all([
    serverApi<Banner[]>('/banners'),
    serverApi<{ data: Product[] }>('/products?featured=true&limit=8'),
    serverApi<{ data: Product[] }>('/products?newArrival=true&limit=4'),
    serverApi<{ data: Product[] }>('/products?bestSeller=true&limit=4'),
    serverApi<Category[]>('/categories'),
    serverApi<Collection[]>('/collections'),
  ]);

  const banners = bannersRes?.length ? bannersRes : FALLBACK_BANNERS;
  const featured = featuredRes?.data?.length ? featuredRes.data : (newRes?.data || []);
  const newArrivals = newRes?.data || [];
  const bestSellers = bestRes?.data || [];
  const categories = catsRes || [];
  const collections = colsRes || [];
  const hero = banners[0];

  return (
    <>
      <HomeHero banners={banners} />

      {/* Value props */}
      <section className="border-b border-ink/[0.07] bg-cream">
        <div className="container grid grid-cols-2 gap-6 py-10 md:grid-cols-4">
          {[
            { icon: Scissors, title: 'Handcrafted in Lahore', text: 'Every piece finished by master karigars' },
            { icon: Truck, title: 'Complimentary Shipping', text: 'On all orders over PKR 15,000' },
            { icon: ShieldCheck, title: 'Secure Checkout', text: 'Encrypted payments, every time' },
            { icon: Gem, title: 'Made to Be Kept', text: 'Limited runs, considered fabrics' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-wine" strokeWidth={1.4} />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide2">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-stone">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories editorial */}
      {categories.length > 0 && (
        <section className="container py-20 lg:py-28">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="eyebrow">The Collections</p>
                <h2 className="h-display mt-3 text-4xl md:text-5xl lg:text-[54px]">Find your signature.</h2>
              </div>
              <Link href="/shop" className="link-underline flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide2">View all pieces <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
            {categories.slice(0, 5).map((c, i) => (
              <Reveal key={c.id} delay={i * 70} className={i === 0 ? 'col-span-2 lg:col-span-2 lg:row-span-2' : 'col-span-1'}>
                <Link href={`/shop?category=${c.slug}`} className={`group relative block overflow-hidden bg-ivory ${i === 0 ? 'aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[560px]' : 'aspect-[4/5]'}`}>
                  {c.image && <img src={c.image} alt={c.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-cream lg:p-6">
                    <p className="text-[9px] uppercase tracking-luxe text-cream/70">{c._count?.products ?? 0} pieces</p>
                    <h3 className={`mt-1.5 font-display leading-tight ${i === 0 ? 'text-3xl lg:text-4xl' : 'text-xl lg:text-2xl'}`}>{c.name}</h3>
                    {i === 0 && c.description && <p className="mt-2 hidden max-w-sm text-[13px] leading-relaxed text-cream/75 sm:block">{c.description}</p>}
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide2 text-cream/90">Discover <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Featured / signature edit */}
      {featured.length > 0 && (
        <section className="bg-ivory/60 py-20 lg:py-28">
          <div className="container">
            <Reveal>
              <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="eyebrow">The Signature Edit</p>
                  <h2 className="h-display mt-3 text-4xl md:text-5xl lg:text-[54px]">Pieces to be remembered.</h2>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone">Hand-embroidered couture and modern heirlooms — selected by our atelier for their craft, silhouette and quiet presence.</p>
                </div>
                <Link href="/shop" className="link-underline flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide2">Shop all <ArrowRight className="h-3.5 w-3.5" /></Link>
              </div>
            </Reveal>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
              {featured.slice(0, 8).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* Editorial split banner */}
      <section className="relative overflow-hidden bg-ink text-cream">
        <div className="container grid items-center gap-0 lg:grid-cols-2 lg:gap-12">
          <div className="order-2 py-14 lg:order-1 lg:py-28">
            <Reveal>
              <p className="eyebrow text-gold">The Atelier</p>
              <h2 className="h-display mt-4 text-4xl leading-[1.05] text-cream md:text-5xl lg:text-[60px]">Slow made.<br />Quietly extraordinary.</h2>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-cream/65">From the first hand-drawn sketch to the final hand-stitched hem, every Aizal Luxe piece passes through the hands of at least seven artisans. A single bridal lehenga can take over 400 hours — because some things simply cannot be rushed.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/pages/craftsmanship" className="btn-light">Discover Our Craft</Link>
                <Link href="/pages/our-story" className="inline-flex h-12 items-center gap-2 px-6 text-[11px] font-medium uppercase tracking-wide2 text-cream/80 hover:text-cream">Our Story <ArrowRight className="h-3.5 w-3.5" /></Link>
              </div>
            </Reveal>
          </div>
          <div className="relative order-1 h-[340px] overflow-hidden lg:order-2 lg:h-[620px]">
            <img src="/images/1581044777550-4cfa60707c03.jpg" alt="Aizal Luxe atelier craftsmanship" className="h-full w-full object-cover" />
            <div className="absolute bottom-5 left-5 border border-cream/20 bg-ink/70 px-5 py-4 backdrop-blur-md">
              <p className="font-display text-4xl text-gold">400+</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-luxe text-cream/70">Hours per bridal piece</p>
            </div>
          </div>
        </div>
      </section>

      {/* New arrivals */}
      {newArrivals.length > 0 && (
        <section className="container py-20 lg:py-28">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="eyebrow">Just In</p>
                <h2 className="h-display mt-3 text-4xl md:text-5xl lg:text-[54px]">New arrivals.</h2>
              </div>
              <Link href="/shop?sort=newest" className="link-underline flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide2">Shop new in <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
            {newArrivals.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </section>
      )}

      {/* Collections strip */}
      {collections.length > 0 && (
        <section className="bg-wine-soft/50 py-20 lg:py-28">
          <div className="container">
            <Reveal>
              <div className="text-center">
                <p className="eyebrow">Curated Stories</p>
                <h2 className="h-display mt-3 text-4xl md:text-5xl">Explore the collections.</h2>
              </div>
            </Reveal>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {collections.slice(0, 3).map((c, i) => (
                <Reveal key={c.id} delay={i * 80}>
                  <Link href={`/shop?collection=${c.slug}`} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
                      {c.image && <img src={c.image} alt={c.name} className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.05]" />}
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-6 text-cream">
                        <p className="text-[9px] uppercase tracking-luxe text-cream/70">{c._count?.products ?? 0} pieces</p>
                        <h3 className="mt-1.5 font-display text-3xl">{c.name}</h3>
                        <p className="mt-1 text-[12px] text-cream/70">{c.description}</p>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Best sellers */}
      {bestSellers.length > 0 && (
        <section className="container py-20 lg:py-28">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="eyebrow">Most Loved</p>
                <h2 className="h-display mt-3 text-4xl md:text-5xl lg:text-[54px]">The pieces you keep coming back to.</h2>
              </div>
              <Link href="/shop?sort=popular" className="link-underline flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide2">Shop bestsellers <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
            {bestSellers.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="border-y border-ink/[0.07] bg-ivory/50 py-20">
        <div className="container">
          <Reveal>
            <div className="text-center">
              <p className="eyebrow">Client Stories</p>
              <h2 className="h-display mt-3 text-4xl md:text-5xl">Worn &amp; loved.</h2>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { quote: 'I wore this for my nikkah and received compliments all night. The handwork is extraordinary — you can feel the care in every stitch.', name: 'Ayesha R.', piece: 'Noor Bridal Lehenga' },
              { quote: 'The satin is so luxurious and the cowl neck sits beautifully. True to size and delivered in two days.', name: 'Fatima A.', piece: 'Sahar Champagne Dress' },
              { quote: 'The chikankari is so delicate and the fabric is breathable. I have already ordered it in another colour.', name: 'Maham T.', piece: 'Inaya Kurta Set' },
            ].map((t, i) => (
              <Reveal key={t.name} delay={i * 80}>
                <figure className="flex h-full flex-col border border-ink/[0.07] bg-cream p-7">
                  <div className="flex gap-1 text-gold">{Array.from({ length: 5 }).map((_, s) => <Sparkles key={s} className="h-3.5 w-3.5 fill-current" />)}</div>
                  <blockquote className="mt-4 flex-1 font-display text-[22px] leading-[1.35] text-ink">“{t.quote}”</blockquote>
                  <figcaption className="mt-5 border-t border-ink/10 pt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wide2">{t.name}</p>
                    <p className="mt-0.5 text-[11px] text-stone">on {t.piece}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA / Journal teaser */}
      <section className="container py-20 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <div>
              <p className="eyebrow">The Journal</p>
              <h2 className="h-display mt-3 text-4xl md:text-5xl">Notes from the atelier.</h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-stone">Stories on craft, silhouette and the art of dressing well — written by the people who make your clothes.</p>
              <Link href="/journal" className="btn-outline mt-7">Read the Journal</Link>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <Link href="/journal" className="group relative block aspect-[16/10] overflow-hidden bg-ivory">
              <img src="/images/1581044777550-4cfa60707c03.jpg" alt="Aizal Luxe Journal" className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.05]" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-cream">
                <p className="text-[9px] uppercase tracking-luxe text-cream/70">Craft · 6 min read</p>
                <h3 className="mt-2 font-display text-3xl">The Art of Zardozi: A 400-Year Legacy</h3>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
