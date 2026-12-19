'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, Search, ShoppingBag, User, X, Heart, ChevronRight, LogOut, Package, Sparkles } from 'lucide-react';
import { useStore } from './providers';
import { cn } from '@/lib/utils';
import { AizalMark } from './brand';

const NAV = [
  { label: 'New In', href: '/shop?sort=newest' },
  { label: 'Bridal', href: '/shop?category=bridal-couture' },
  { label: 'Formals', href: '/shop?category=formal-edit' },
  { label: 'Luxury Pret', href: '/shop?category=luxury-pret' },
  { label: 'Festive', href: '/shop?category=festive-nights' },
  { label: 'The House', href: '/pages/our-story' },
];

export function Header() {
  const { cart, setCartOpen, user, logout, wishlist } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === '/';
  const transparent = isHome && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setMobileOpen(false); setSearchOpen(false); setAccountOpen(false); }, [pathname]);
  useEffect(() => { document.body.style.overflow = mobileOpen ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [mobileOpen]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/shop?search=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false); setQuery('');
  };

  return (
    <>
      <div className="bg-wine px-4 py-2 text-center text-[10px] font-medium uppercase tracking-luxe text-cream/90">
        Complimentary express shipping on orders over PKR 15,000
      </div>
      <header className={cn('sticky top-0 z-50 transition-all duration-500', transparent ? 'bg-transparent text-cream' : 'border-b border-ink/[0.07] bg-cream/95 text-ink backdrop-blur-md')}>
        <div className="container relative flex h-[68px] items-center justify-between gap-4 lg:h-[76px]">
          <button className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <nav className="hidden items-center gap-7 lg:flex">
            {NAV.slice(0, 4).map((n) => (
              <Link key={n.label} href={n.href} className="link-underline text-[11px] font-medium uppercase tracking-wide2 opacity-90 hover:opacity-100">{n.label}</Link>
            ))}
          </nav>
          <Link href="/" className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 text-center">
            <AizalMark className="hidden h-9 w-9 shrink-0 sm:block" />
            <span className="flex flex-col items-center whitespace-nowrap">
              <span className="block font-display text-[20px] font-medium leading-none tracking-[0.06em] sm:text-[26px] lg:text-[30px]">AIZAL LUXE</span>
              <span className={cn('mt-1 block text-[7px] uppercase tracking-[0.42em]', transparent ? 'text-cream/70' : 'text-stone')}>Maison de Couture</span>
            </span>
          </Link>
          <div className="flex items-center gap-4 sm:gap-5">
            <button onClick={() => setSearchOpen((v) => !v)} aria-label="Search" className="hover:opacity-60"><Search className="h-[18px] w-[18px]" /></button>
            <Link href="/account?tab=wishlist" aria-label="Wishlist" className="relative hidden hover:opacity-60 sm:block">
              <Heart className="h-[18px] w-[18px]" />
              {wishlist.length > 0 && <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[8px] font-semibold text-white">{wishlist.length}</span>}
            </Link>
            <div className="relative hidden sm:block">
              <button onClick={() => (user ? setAccountOpen((v) => !v) : router.push('/account'))} aria-label="Account" className="hover:opacity-60"><User className="h-[18px] w-[18px]" /></button>
              {user && accountOpen && (
                <div className="absolute right-0 top-9 w-56 border border-ink/10 bg-cream p-2 text-ink shadow-2xl">
                  <div className="border-b border-ink/10 px-3 py-2.5">
                    <p className="text-sm font-medium">{user.firstName} {user.lastName}</p>
                    <p className="truncate text-[11px] text-stone">{user.email}</p>
                  </div>
                  <Link href="/account" className="flex items-center gap-2.5 px-3 py-2.5 text-xs hover:bg-ink/5"><Package className="h-3.5 w-3.5" /> My Orders</Link>
                  <Link href="/account?tab=profile" className="flex items-center gap-2.5 px-3 py-2.5 text-xs hover:bg-ink/5"><User className="h-3.5 w-3.5" /> Profile & Addresses</Link>
                  {user.role !== 'CUSTOMER' && <a href={process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3001'} className="flex items-center gap-2.5 px-3 py-2.5 text-xs hover:bg-ink/5"><Sparkles className="h-3.5 w-3.5" /> Admin Dashboard</a>}
                  <button onClick={() => { logout(); setAccountOpen(false); router.push('/'); }} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs text-red-700 hover:bg-red-50"><LogOut className="h-3.5 w-3.5" /> Sign Out</button>
                </div>
              )}
            </div>
            <button onClick={() => setCartOpen(true)} aria-label="Shopping bag" className="relative hover:opacity-60">
              <ShoppingBag className="h-[18px] w-[18px]" />
              {cart.count > 0 && <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[8px] font-semibold text-white">{cart.count}</span>}
            </button>
          </div>
        </div>
        {searchOpen && (
          <div className="absolute inset-x-0 top-full border-b border-ink/10 bg-cream p-4 text-ink shadow-xl">
            <form onSubmit={submitSearch} className="container flex items-center gap-3">
              <Search className="h-5 w-5 text-stone" />
              <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search bridal, formals, pret…" className="h-11 flex-1 bg-transparent text-base focus:outline-none" />
              <button type="button" onClick={() => setSearchOpen(false)}><X className="h-5 w-5" /></button>
            </form>
          </div>
        )}
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm animate-fade-in flex-col bg-cream">
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <span className="flex items-center gap-2"><AizalMark className="h-8 w-8" /><span className="font-display text-2xl tracking-[0.06em]">AIZAL LUXE</span></span>
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
            </div>
            <nav className="flex-1 overflow-y-auto px-6 py-4">
              {NAV.map((n) => (
                <Link key={n.label} href={n.href} className="flex items-center justify-between border-b border-ink/[0.07] py-4 font-display text-2xl">
                  {n.label} <ChevronRight className="h-4 w-4 text-stone" />
                </Link>
              ))}
              <Link href="/track" className="flex items-center justify-between border-b border-ink/[0.07] py-4 font-display text-2xl">Track Order <ChevronRight className="h-4 w-4 text-stone" /></Link>
              <Link href="/journal" className="flex items-center justify-between border-b border-ink/[0.07] py-4 font-display text-2xl">Journal <ChevronRight className="h-4 w-4 text-stone" /></Link>
            </nav>
            <div className="border-t border-ink/10 p-6">
              {user ? (
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium">{user.firstName} {user.lastName}</p><p className="text-[11px] text-stone">{user.email}</p></div>
                  <Link href="/account" className="btn-outline btn-sm">Account</Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/account" className="btn-outline btn-sm">Sign In</Link>
                  <Link href="/account?mode=register" className="btn-primary btn-sm">Join Us</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
