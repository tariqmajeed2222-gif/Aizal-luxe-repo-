import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { serverApi } from '@/lib/api';
import type { BlogPost } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'The Journal', description: 'Stories on craft, silhouette and the art of dressing well from the Aizal Luxe atelier.' };
export const dynamic = 'force-dynamic';

export default async function JournalPage() {
  const posts = (await serverApi<BlogPost[]>('/blog')) || [];
  const [featured, ...rest] = posts;
  return (
    <div>
      <section className="border-b border-ink/[0.07] bg-ivory/60">
        <div className="container py-12 lg:py-16">
          <p className="eyebrow">The Journal</p>
          <h1 className="h-display mt-3 text-4xl md:text-5xl lg:text-6xl">Notes from the atelier.</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone">Stories on craft, silhouette and the art of dressing well — written by the people who make your clothes.</p>
        </div>
      </section>
      <div className="container py-12 lg:py-16">
        {featured ? (
          <>
            <Link href={`/journal/${featured.slug}`} className="group grid items-center gap-8 border-b border-ink/10 pb-12 lg:grid-cols-2">
              <div className="relative aspect-[16/11] overflow-hidden bg-ivory">
                {featured.image && <img src={featured.image} alt={featured.title} className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.05]" />}
              </div>
              <div>
                <p className="eyebrow">{formatDate(featured.publishedAt)} · {featured.author}</p>
                <h2 className="h-display mt-3 text-4xl leading-[1.08] transition-colors group-hover:text-wine lg:text-5xl">{featured.title}</h2>
                <p className="mt-4 text-[15px] leading-relaxed text-stone">{featured.excerpt}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide2">Read the story <ArrowUpRight className="h-3.5 w-3.5" /></span>
              </div>
            </Link>
            {rest.length > 0 && (
              <div className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((p) => (
                  <Link key={p.id} href={`/journal/${p.slug}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-ivory">{p.image && <img src={p.image} alt={p.title} className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.05]" />}</div>
                    <p className="mt-4 text-[10px] uppercase tracking-luxe text-stone">{formatDate(p.publishedAt)}</p>
                    <h3 className="mt-2 font-display text-[26px] leading-tight transition-colors group-hover:text-wine">{p.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-stone">{p.excerpt}</p>
                  </Link>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-stone">Journal stories are on their way.</p>
        )}
      </div>
    </div>
  );
}
