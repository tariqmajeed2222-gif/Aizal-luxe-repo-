import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { serverApi } from '@/lib/api';
import type { BlogPost } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

async function getPost(slug: string) { return (await serverApi<BlogPost>(`/blog/${slug}`)) || null; }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return { title: 'Story Not Found' };
  return { title: p.title, description: p.excerpt, openGraph: { title: p.title, description: p.excerpt, images: p.image ? [p.image] : [] } };
}

export default async function JournalPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  return (
    <article>
      <section className="border-b border-ink/[0.07] bg-ivory/60">
        <div className="container max-w-3xl py-12 lg:py-16">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide2 text-stone"><Link href="/" className="hover:text-ink">Home</Link><ChevronRight className="h-3 w-3" /><Link href="/journal" className="hover:text-ink">Journal</Link></div>
          <p className="eyebrow mt-6">{formatDate(post.publishedAt)} · {post.author}</p>
          <h1 className="h-display mt-3 text-4xl leading-[1.06] md:text-5xl lg:text-6xl">{post.title}</h1>
          <p className="mt-5 text-base leading-relaxed text-stone">{post.excerpt}</p>
        </div>
      </section>
      {post.image && <div className="container max-w-5xl pt-10"><div className="aspect-[16/9] overflow-hidden bg-ivory"><img src={post.image} alt={post.title} className="h-full w-full object-cover" /></div></div>}
      <div className="container max-w-3xl py-12 lg:py-16">
        <div className="luxe-prose" dangerouslySetInnerHTML={{ __html: post.content }} />
        <div className="mt-12 border-t border-ink/10 pt-8"><Link href="/journal" className="btn-outline">Back to the Journal</Link></div>
      </div>
    </article>
  );
}
