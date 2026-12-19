import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container flex flex-col items-center py-28 text-center lg:py-36">
      <p className="eyebrow">Error 404</p>
      <h1 className="h-display mt-4 text-6xl md:text-8xl">A page off the atelier floor.</h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-stone">The page you are looking for has moved or no longer exists. Let us guide you back to something beautiful.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Return Home</Link>
        <Link href="/shop" className="btn-outline">Explore the Collection <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
    </div>
  );
}
