import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { serverApi } from '@/lib/api';
import type { PageContent } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function getPage(slug: string) {
  return (await serverApi<PageContent>(`/pages/${slug}`)) || null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return { title: 'Page Not Found' };
  return { title: page.metaTitle || page.title, description: page.metaDescription || undefined };
}

export default async function ContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) notFound();

  return (
    <div>
      <section className="border-b border-ink/[0.07] bg-ivory/60">
        <div className="container py-12 lg:py-16">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide2 text-stone"><Link href="/" className="hover:text-ink">Home</Link><ChevronRight className="h-3 w-3" /><span className="text-ink/70">{page.title}</span></div>
          <h1 className="h-display mt-4 text-4xl md:text-5xl lg:text-6xl">{page.title}</h1>
        </div>
      </section>
      <article className="container max-w-3xl py-12 lg:py-16">
        <div className="luxe-prose" dangerouslySetInnerHTML={{ __html: page.content }} />
        {/* content is CMS-authored (admin-only write access) */}
        <div className="mt-12 border-t border-ink/10 pt-8">
          <p className="eyebrow">Need something else?</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary">Explore the Collection</Link>
            <Link href="/pages/contact" className="btn-outline">Contact Client Care</Link>
          </div>
        </div>
      </article>
    </div>
  );
}
