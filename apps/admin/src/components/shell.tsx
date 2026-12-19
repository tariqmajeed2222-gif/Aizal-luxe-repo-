'use client';
import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Package, Layers, Boxes, ShoppingCart, Users, RotateCcw, FileText, Megaphone,
  BarChart3, Settings, LogOut, Menu, X, ExternalLink, Bell, Search, ChevronRight,
} from 'lucide-react';
import { useAdmin } from './providers';
import { cn, STORE } from '@/lib/utils';

const NAV: { group: string; items: { label: string; href: string; icon: any }[] }[] = [
  { group: 'Overview', items: [{ label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard }] },
  { group: 'Catalog', items: [
    { label: 'Products', href: '/products', icon: Package },
    { label: 'Categories & Collections', href: '/categories', icon: Layers },
    { label: 'Inventory', href: '/inventory', icon: Boxes },
  ] },
  { group: 'Commerce', items: [
    { label: 'Orders', href: '/orders', icon: ShoppingCart },
    { label: 'Customers', href: '/customers', icon: Users },
    { label: 'Returns', href: '/returns', icon: RotateCcw },
  ] },
  { group: 'Growth', items: [
    { label: 'Content (CMS)', href: '/cms', icon: FileText },
    { label: 'Marketing', href: '/marketing', icon: Megaphone },
    { label: 'Reports', href: '/reports', icon: BarChart3 },
  ] },
  { group: 'System', items: [{ label: 'Settings', href: '/settings', icon: Settings }] },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAdmin();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  if (loading) return <div className="flex min-h-screen items-center justify-center text-sm text-stone">Loading workspace…</div>;
  if (!user) return null;

  const current = NAV.flatMap((g) => g.items).find((i) => pathname === i.href || pathname.startsWith(i.href + '/'))?.label || 'Dashboard';

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-ink text-cream/75">
      <div className="flex items-center justify-between px-5 pb-5 pt-6">
        <Link href="/dashboard">
          <p className="font-display text-[23px] leading-none tracking-[0.06em] text-cream">AIZAL LUXE</p>
          <p className="mt-1.5 text-[7.5px] uppercase tracking-[0.36em] text-cream/45">Operations Suite</p>
        </Link>
        <button className="lg:hidden" onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4 no-scrollbar">
        {NAV.map((g) => (
          <div key={g.group} className="mt-5 first:mt-2">
            <p className="px-3 pb-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-cream/35">{g.group}</p>
            <div className="space-y-0.5">
              {g.items.map(({ label, href, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(href + '/');
                return (
                  <Link key={href} href={href} className={cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all', active ? 'bg-wine text-cream shadow-sm' : 'text-cream/65 hover:bg-white/[0.06] hover:text-cream')}>
                    <Icon className="h-[17px] w-[17px]" strokeWidth={1.7} /> {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <a href={STORE} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-lg px-3 py-2.5 text-[12px] text-cream/65 hover:bg-white/[0.06] hover:text-cream"><span className="flex items-center gap-2.5"><ExternalLink className="h-3.5 w-3.5" /> View Storefront</span><ChevronRight className="h-3 w-3" /></a>
        <div className="mt-2 flex items-center gap-3 rounded-xl bg-white/[0.05] p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wine font-display text-base text-cream">{user.firstName[0]}{user.lastName[0]}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-[12px] font-medium text-cream">{user.firstName} {user.lastName}</p><p className="truncate text-[10px] text-cream/45">{user.role === 'ADMIN' ? 'Administrator' : 'Staff'}</p></div>
          <button onClick={() => { logout(); router.replace('/login'); }} title="Sign out" className="text-cream/50 hover:text-cream"><LogOut className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] lg:block"><SidebarContent /></aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[270px] animate-fade-in"><SidebarContent /></div>
        </div>
      )}
      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 border-b border-ink/[0.06] bg-[#F6F3EE]/90 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink/10 bg-white lg:hidden" onClick={() => setMobileOpen(true)}><Menu className="h-4 w-4" /></button>
              <div className="hidden items-center gap-1.5 text-xs text-stone sm:flex"><span>Admin</span><ChevronRight className="h-3 w-3" /><span className="font-medium text-ink">{current}</span></div>
            </div>
            <div className="flex items-center gap-2.5">
              <a href={STORE} target="_blank" rel="noreferrer" className="hidden items-center gap-2 rounded-lg border border-ink/10 bg-white px-3.5 py-2 text-xs font-medium text-stone transition-colors hover:text-ink sm:flex"><ExternalLink className="h-3.5 w-3.5" /> Storefront</a>
              <button className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-ink/10 bg-white text-stone hover:text-ink"><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-wine" /></button>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-wine font-display text-sm text-cream">{user.firstName[0]}{user.lastName[0]}</div>
            </div>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
