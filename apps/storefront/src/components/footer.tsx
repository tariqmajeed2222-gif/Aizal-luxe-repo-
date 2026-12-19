'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Instagram, Facebook, Youtube, ArrowRight, Check, MessageCircle, Music2, Pin, Twitter, Linkedin, Ghost, Globe } from 'lucide-react';
import { api } from '@/lib/api';
import { whatsappLink } from '@/lib/whatsapp';
import type { SocialLink } from '@/lib/types';
import { AizalMark } from './brand';

const SOCIAL_ICONS: Record<string, typeof Instagram> = {
  instagram: Instagram, facebook: Facebook, youtube: Youtube, tiktok: Music2,
  pinterest: Pin, x: Twitter, linkedin: Linkedin, whatsapp: MessageCircle, snapchat: Ghost,
};
const SOCIAL_LABELS: Record<string, string> = {
  instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', tiktok: 'TikTok',
  pinterest: 'Pinterest', x: 'X', linkedin: 'LinkedIn', whatsapp: 'WhatsApp', snapchat: 'Snapchat', other: 'Website',
};

function socialHref(s: SocialLink) {
  if (s.platform === 'whatsapp') return `https://wa.me/${s.url.replace(/[^\d]/g, '')}`;
  return s.url;
}

export function Footer() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socials, setSocials] = useState<SocialLink[]>([]);

  useEffect(() => { api<SocialLink[]>('/socials').then((list) => setSocials(Array.isArray(list) ? list : [])).catch(() => {}); }, []);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try { await api('/newsletter', { method: 'POST', body: JSON.stringify({ email }) }); setDone(true); setEmail(''); }
    catch { /* handled visually */ }
    finally { setLoading(false); }
  };

  return (
    <footer className="mt-24 bg-ink text-cream/80">
      <div className="border-b border-cream/10">
        <div className="container flex flex-col items-center gap-8 py-16 text-center lg:flex-row lg:justify-between lg:text-left">
          <div className="max-w-lg">
            <p className="eyebrow text-gold">The Aizal Circle</p>
            <h3 className="h-display mt-3 text-4xl text-cream md:text-5xl">Private previews, atelier stories &amp; early access.</h3>
          </div>
          {done ? (
            <div className="flex items-center gap-3 border border-gold/40 px-6 py-4 text-sm text-cream"><Check className="h-4 w-4 text-gold" /> Welcome to the circle. Look out for our next letter.</div>
          ) : (
            <form onSubmit={subscribe} className="flex w-full max-w-md border-b border-cream/30">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" className="h-12 flex-1 bg-transparent text-sm text-cream placeholder:text-cream/40 focus:outline-none" />
              <button disabled={loading} className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide2 text-cream hover:text-gold disabled:opacity-50">{loading ? 'Joining…' : 'Subscribe'} <ArrowRight className="h-4 w-4" /></button>
            </form>
          )}
        </div>
      </div>
      <div className="container grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-4 lg:grid-cols-5">
        <div className="col-span-2 lg:col-span-1">
          <span className="flex items-center gap-2.5 text-cream"><AizalMark className="h-9 w-9" /><span className="font-display text-2xl tracking-[0.06em]">AIZAL LUXE</span></span>
          <p className="mt-4 max-w-[240px] text-[13px] leading-relaxed text-cream/60">A modern South Asian atelier devoted to handcraft, patience and pieces made to be kept.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {socials.filter((s) => s.platform !== 'whatsapp').map((s) => {
              const Icon = SOCIAL_ICONS[s.platform] ?? Globe;
              return <a key={`${s.platform}-${s.url}`} href={socialHref(s)} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL_LABELS[s.platform] ?? s.platform} className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 hover:border-gold hover:text-gold"><Icon className="h-3.5 w-3.5" /></a>;
            })}
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 hover:border-gold hover:text-gold"><MessageCircle className="h-3.5 w-3.5" /></a>
          </div>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-luxe text-cream/50">Shop</p>
          <ul className="mt-4 space-y-2.5 text-[13px]">
            <li><Link href="/shop?category=bridal-couture" className="hover:text-cream">Bridal Couture</Link></li>
            <li><Link href="/shop?category=formal-edit" className="hover:text-cream">Formal Edit</Link></li>
            <li><Link href="/shop?category=luxury-pret" className="hover:text-cream">Luxury Pret</Link></li>
            <li><Link href="/shop?category=festive-nights" className="hover:text-cream">Festive Nights</Link></li>
            <li><Link href="/shop?sort=newest" className="hover:text-cream">New Arrivals</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-luxe text-cream/50">Client Care</p>
          <ul className="mt-4 space-y-2.5 text-[13px]">
            <li><Link href="/pages/contact" className="hover:text-cream">Contact Us</Link></li>
            <li><Link href="/pages/shipping-delivery" className="hover:text-cream">Shipping &amp; Delivery</Link></li>
            <li><Link href="/pages/returns-exchanges" className="hover:text-cream">Returns &amp; Exchanges</Link></li>
            <li><Link href="/size-guide" className="hover:text-cream">Size Guide</Link></li>
            <li><Link href="/track" className="hover:text-cream">Track Your Order</Link></li>
            <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hover:text-cream">WhatsApp Us</a></li>
            <li><Link href="/account" className="hover:text-cream">My Account</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-luxe text-cream/50">The House</p>
          <ul className="mt-4 space-y-2.5 text-[13px]">
            <li><Link href="/pages/our-story" className="hover:text-cream">Our Story</Link></li>
            <li><Link href="/pages/craftsmanship" className="hover:text-cream">Craftsmanship</Link></li>
            <li><Link href="/journal" className="hover:text-cream">The Journal</Link></li>
            <li><Link href="/pages/privacy-policy" className="hover:text-cream">Privacy Policy</Link></li>
            <li><Link href="/pages/terms-of-service" className="hover:text-cream">Terms of Service</Link></li>
          </ul>
        </div>
        <div className="col-span-2 lg:col-span-1">
          <p className="text-[10px] font-semibold uppercase tracking-luxe text-cream/50">Atelier</p>
          <p className="mt-4 text-[13px] leading-relaxed text-cream/60">18 Gulberg Boulevard<br />Lahore, Pakistan</p>
          <p className="mt-3 text-[13px] leading-relaxed text-cream/60">care@aizalluxe.com<br />+92 42 111 000 222</p>
          <p className="mt-3 text-[12px] text-cream/40">Mon–Sat · 10am–7pm PKT</p>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="container flex flex-col items-center justify-between gap-3 py-6 text-[11px] text-cream/45 sm:flex-row">
          <p>© {new Date().getFullYear()} Aizal Luxe. All rights reserved.</p>
          <p className="tracking-wide2 uppercase">Crafted by hand in Lahore</p>
        </div>
      </div>
    </footer>
  );
}
