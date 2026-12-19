'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAdmin } from '@/components/providers';
import { Button } from '@/components/ui';

const SHOW_DEMO = process.env.NEXT_PUBLIC_SHOW_DEMO === 'true';

export default function LoginPage() {
  const { user, loading, login, toast } = useAdmin();
  const router = useRouter();
  const [email, setEmail] = useState(SHOW_DEMO ? 'admin@aizalluxe.com' : '');
  const [password, setPassword] = useState(SHOW_DEMO ? 'Admin@123' : '');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (!loading && user) router.replace('/dashboard'); }, [user, loading, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitting(true); setError('');
    try { await login(email, password); toast('Welcome back'); router.replace('/dashboard'); }
    catch (err: any) { setError(err.message || 'Sign in failed'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink text-cream lg:block">
        <img src="/images/1509631179647-0177331693ae.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div><p className="font-display text-3xl tracking-[0.06em]">AIZAL LUXE</p><p className="mt-1 text-[9px] uppercase tracking-[0.4em] text-cream/60">Maison de Couture</p></div>
          <div>
            <p className="eyebrow text-gold">Operations Suite</p>
            <h1 className="mt-4 max-w-md font-display text-5xl leading-[1.05]">The atelier, at your fingertips.</h1>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/65">Manage collections, inventory, orders, clients and the storefront — all from one considered workspace.</p>
          </div>
          <p className="text-[11px] text-cream/45">© {new Date().getFullYear()} Aizal Luxe · Internal use only</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><p className="font-display text-3xl tracking-[0.06em]">AIZAL LUXE</p><p className="mt-1 text-[9px] uppercase tracking-[0.35em] text-stone">Operations Suite</p></div>
          <p className="eyebrow">Admin Dashboard</p>
          <h2 className="mt-2 font-display text-4xl">Welcome back.</h2>
          <p className="mt-2 text-sm text-stone">Sign in to manage your store.</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <div><label className="label-admin">Email Address</label><div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" /><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-admin h-11 pl-10" placeholder="admin@aizalluxe.com" /></div></div>
            <div><label className="label-admin">Password</label><div className="relative"><Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" /><input type={showPw ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} className="input-admin h-11 pl-10 pr-10" placeholder="••••••••" /><button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone">{showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></div>
            {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">{error}</p>}
            <Button type="submit" disabled={submitting} className="h-11 w-full text-[13px]">{submitting ? 'Signing in…' : <>Sign In <ArrowRight className="h-3.5 w-3.5" /></>}</Button>
          </form>
          {SHOW_DEMO && (
            <div className="mt-7 rounded-xl border border-ink/[0.07] bg-white p-4 text-xs text-stone">
              <p className="flex items-center gap-2 font-semibold uppercase tracking-wide text-ink"><ShieldCheck className="h-3.5 w-3.5 text-wine" /> Demo credentials</p>
              <p className="mt-2">Admin: <span className="font-medium text-ink">admin@aizalluxe.com</span> / Admin@123</p>
              <p className="mt-1">Staff: <span className="font-medium text-ink">staff@aizalluxe.com</span> / Admin@123</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
