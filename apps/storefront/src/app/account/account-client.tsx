'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { User, Package, MapPin, Heart, LogOut, Plus, Trash2, ChevronRight, RotateCcw, Lock, Eye, EyeOff, Check, Star } from 'lucide-react';
import { api } from '@/lib/api';
import { formatPrice, formatDate, cn } from '@/lib/utils';
import { useStore } from '@/components/providers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Address, Order, Product } from '@/lib/types';
import { ProductCard } from '@/components/product-card';

const SHOW_DEMO = process.env.NEXT_PUBLIC_SHOW_DEMO === 'true';

function statusVariant(status: string): any {
  const map: Record<string, any> = { DELIVERED: 'green', PAID: 'green', SHIPPED: 'blue', CONFIRMED: 'blue', PROCESSING: 'amber', PENDING: 'amber', CANCELLED: 'red', REFUNDED: 'gray', RETURNED: 'gray', FAILED: 'red', REQUESTED: 'amber', APPROVED: 'blue', REJECTED: 'red', COMPLETED: 'green', RECEIVED: 'blue' };
  return map[status] || 'gray';
}

function AccountInner() {
  const { user, authLoading, login, register, logout, addresses, refreshAddresses, wishlist, toast } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<'login' | 'register'>(params.get('mode') === 'register' ? 'register' : 'login');
  const [tab, setTab] = useState(params.get('tab') || 'orders');
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '', phone: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [returnModal, setReturnModal] = useState<Order | null>(null);
  const [returnForm, setReturnForm] = useState({ reason: 'Size does not fit', description: '' });
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [profile, setProfile] = useState({ firstName: '', lastName: '', phone: '' });
  const [addressModal, setAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'Pakistan', isDefault: false });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => { if (user) { setProfile({ firstName: user.firstName, lastName: user.lastName, phone: user.phone || '' }); loadOrders(); } }, [user]);
  useEffect(() => { if (user && tab === 'wishlist') loadWishlist(); }, [tab, user]);
  useEffect(() => { const t = params.get('tab'); if (t) setTab(t); }, [params]);

  const loadOrders = async () => { setOrdersLoading(true); try { setOrders(await api<Order[]>('/orders')); } catch { /* ignore */ } finally { setOrdersLoading(false); } };
  const loadWishlist = async () => {
    if (!wishlist.length) { setWishlistProducts([]); return; }
    try { const res = await api<{ data: Product[] }>('/products?limit=48'); setWishlistProducts(res.data.filter((p) => wishlist.includes(p.id))); } catch { /* ignore */ }
  };

  const submitAuth = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form);
      toast(mode === 'login' ? 'Welcome back to Aizal Luxe' : 'Welcome to Aizal Luxe');
    } catch (err: any) { toast(err.message, 'error'); }
    finally { setLoading(false); }
  };

  const submitReturn = async () => {
    if (!returnModal) return;
    try {
      await api(`/orders/${returnModal.id}/returns`, { method: 'POST', body: JSON.stringify(returnForm) });
      toast('Return request submitted — our team will be in touch');
      setReturnModal(null); loadOrders();
    } catch (e: any) { toast(e.message, 'error'); }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api('/auth/profile', { method: 'PATCH', body: JSON.stringify(profile) }); toast('Profile updated'); } catch (e: any) { toast(e.message, 'error'); }
  };
  const saveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api('/addresses', { method: 'POST', body: JSON.stringify(newAddress) }); await refreshAddresses(); setAddressModal(false); toast('Address saved'); } catch (e: any) { toast(e.message, 'error'); }
  };
  const deleteAddress = async (id?: string) => { if (!id) return; try { await api(`/addresses/${id}`, { method: 'DELETE' }); await refreshAddresses(); toast('Address removed'); } catch (e: any) { toast(e.message, 'error'); } };
  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api('/auth/change-password', { method: 'POST', body: JSON.stringify(pwForm) }); setPwForm({ currentPassword: '', newPassword: '' }); toast('Password changed'); } catch (err: any) { toast(err.message, 'error'); }
  };

  if (authLoading) return <div className="container py-28 text-center text-sm text-stone">Loading your account…</div>;

  if (!user) {
    return (
      <div className="bg-ivory/40 py-14 lg:py-20">
        <div className="container grid max-w-4xl gap-10 lg:grid-cols-2">
          <div className="hidden lg:block">
            <p className="eyebrow">The Aizal Circle</p>
            <h1 className="h-display mt-3 text-5xl leading-[1.05]">A more personal way to shop.</h1>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-stone">Sign in to track orders, save your favourite pieces, manage addresses and check out faster.</p>
            <ul className="mt-8 space-y-3 text-sm">
              {['Order tracking & history', 'Saved wishlist pieces', 'One-tap checkout with saved addresses', 'Early access to new collections'].map((t) => <li key={t} className="flex items-center gap-2.5"><Check className="h-4 w-4 text-wine" /> {t}</li>)}
            </ul>
            <div className="mt-10 relative aspect-[4/3] overflow-hidden"><img src="/images/1539109136881-3be0616acf4b.jpg" alt="Aizal Luxe" className="h-full w-full object-cover" /></div>
          </div>
          <div className="card-luxe p-7 sm:p-9">
            <div className="flex gap-1 border-b border-ink/10">
              {(['login', 'register'] as const).map((m) => <button key={m} onClick={() => setMode(m)} className={cn('border-b-2 px-4 pb-3 text-[11px] font-semibold uppercase tracking-wide2 transition-colors', mode === m ? 'border-wine text-wine' : 'border-transparent text-stone')}>{m === 'login' ? 'Sign In' : 'Create Account'}</button>)}
            </div>
            <form onSubmit={submitAuth} className="mt-7 space-y-4">
              {mode === 'register' && (
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">First Name</label><Input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></div>
                  <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Last Name</label><Input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></div>
                </div>
              )}
              <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Email Address</label><Input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div>
              {mode === 'register' && <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Phone (optional)</label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+92 300 0000000" /></div>}
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Password</label>
                <div className="relative"><Input required type={showPw ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={mode === 'register' ? 'At least 8 characters' : '••••••••'} className="pr-11" /><button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone">{showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create My Account'}</Button>
            </form>
            {SHOW_DEMO && (
              <div className="mt-6 border-t border-ink/10 pt-5 text-xs leading-relaxed text-stone">
                <p className="font-medium text-ink">Demo account</p>
                <p className="mt-1">Customer: <button onClick={() => setForm({ ...form, email: 'ayesha@example.com', password: 'Customer@123' })} className="text-wine underline underline-offset-2">ayesha@example.com</button> / Customer@123</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'orders', label: 'My Orders', icon: Package },
    { key: 'profile', label: 'Profile & Addresses', icon: User },
    { key: 'wishlist', label: 'Wishlist', icon: Heart },
  ];

  return (
    <div className="bg-ivory/40">
      <div className="border-b border-ink/[0.07] bg-cream">
        <div className="container flex flex-wrap items-center justify-between gap-4 py-8">
          <div><p className="eyebrow">My Account</p><h1 className="h-display mt-2 text-4xl">Welcome back, {user.firstName}.</h1></div>
          <button onClick={() => { logout(); toast('Signed out'); }} className="flex items-center gap-2 text-[11px] uppercase tracking-wide2 text-stone hover:text-wine"><LogOut className="h-3.5 w-3.5" /> Sign Out</button>
        </div>
      </div>
      <div className="container grid gap-8 py-10 lg:grid-cols-[240px_1fr]">
        <aside>
          <div className="card-luxe p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-wine-soft font-display text-xl text-wine">{user.firstName[0]}{user.lastName[0]}</div>
            <p className="mt-3 font-medium">{user.firstName} {user.lastName}</p>
            <p className="truncate text-xs text-stone">{user.email}</p>
          </div>
          <nav className="mt-4 space-y-1">
            {tabs.map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => setTab(key)} className={cn('flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors', tab === key ? 'bg-wine text-cream' : 'hover:bg-ink/5')}><Icon className="h-4 w-4" /> {label}</button>
            ))}
          </nav>
          {user.role !== 'CUSTOMER' && <a href={process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3001'} className="btn-outline mt-4 w-full btn-sm">Open Admin Dashboard</a>}
        </aside>

        <div>
          {tab === 'orders' && (
            <div>
              <h2 className="font-display text-3xl">Order History</h2>
              {ordersLoading ? <p className="mt-6 text-sm text-stone">Loading orders…</p> : orders.length === 0 ? (
                <div className="card-luxe mt-6 p-10 text-center"><Package className="mx-auto h-8 w-8 text-stone" /><p className="mt-4 font-display text-2xl">No orders yet</p><p className="mt-1 text-sm text-stone">Your future heirlooms will appear here.</p><Link href="/shop" className="btn-primary mt-5">Start Shopping</Link></div>
              ) : (
                <div className="mt-6 space-y-4">
                  {orders.map((o) => (
                    <div key={o.id} className="card-luxe">
                      <button onClick={() => setExpanded(expanded === o.id ? null : o.id)} className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-left">
                        <div><p className="font-medium">{o.orderNumber}</p><p className="mt-0.5 text-xs text-stone">Placed {formatDate(o.createdAt)} · {o.items.length} item{o.items.length > 1 ? 's' : ''}</p></div>
                        <div className="flex items-center gap-3"><span className="text-sm font-medium">{formatPrice(o.grandTotal)}</span><Badge variant={statusVariant(o.status)}>{o.status}</Badge><ChevronRight className={cn('h-4 w-4 text-stone transition-transform', expanded === o.id && 'rotate-90')} /></div>
                      </button>
                      {expanded === o.id && (
                        <div className="border-t border-ink/10 p-5">
                          <ul className="divide-y divide-ink/[0.06]">
                            {o.items.map((i) => (
                              <li key={i.id} className="flex items-center gap-4 py-3">
                                <div className="h-16 w-14 shrink-0 overflow-hidden bg-ivory">{i.image && <img src={i.image} alt={i.name} className="h-full w-full object-cover" />}</div>
                                <div className="min-w-0 flex-1"><p className="font-display text-lg leading-tight">{i.name}</p><p className="text-[11px] uppercase tracking-wide2 text-stone">Size {i.size} · Qty {i.quantity}</p></div>
                                <span className="text-sm">{formatPrice(Number(i.unitPrice) * i.quantity)}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-4 grid gap-4 border-t border-ink/10 pt-4 text-xs text-stone sm:grid-cols-2">
                            <div><p className="font-semibold uppercase tracking-wide2 text-ink">Shipping Address</p><p className="mt-1.5 whitespace-pre-line leading-relaxed">{o.shippingAddress}</p></div>
                            <div><p className="font-semibold uppercase tracking-wide2 text-ink">Payment & Delivery</p><p className="mt-1.5">Method: {o.paymentMethod} · {o.paymentStatus}</p>{o.shipment && <p className="mt-1">Tracking: <span className="font-medium text-ink">{o.shipment.trackingNumber}</span> ({o.shipment.status})</p>}{o.returnRequests?.length ? <p className="mt-1 text-wine">Return: {o.returnRequests[0].status}</p> : null}</div>
                          </div>
                          <div className="mt-4 flex flex-wrap gap-2.5">
                            {o.shipment && <Link href={`/track?order=${o.orderNumber}`} className="btn-outline btn-sm">Track Parcel</Link>}
                            {['DELIVERED', 'SHIPPED'].includes(o.status) && !o.returnRequests?.some((r) => ['REQUESTED', 'APPROVED', 'RECEIVED'].includes(r.status)) && <button onClick={() => { setReturnModal(o); setReturnForm({ reason: 'Size does not fit', description: '' }); }} className="btn-outline btn-sm"><RotateCcw className="h-3.5 w-3.5" /> Request Return</button>}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <div className="space-y-6">
              <form onSubmit={saveProfile} className="card-luxe p-6">
                <h2 className="font-display text-2xl">Personal Details</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">First Name</label><Input value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} /></div>
                  <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Last Name</label><Input value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} /></div>
                  <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Email</label><Input value={user.email} disabled /></div>
                  <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Phone</label><Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></div>
                </div>
                <Button type="submit" className="mt-5">Save Changes</Button>
              </form>

              <div className="card-luxe p-6">
                <div className="flex items-center justify-between"><h2 className="font-display text-2xl">Saved Addresses</h2><Button variant="outline" size="sm" onClick={() => setAddressModal(true)}><Plus className="h-3.5 w-3.5" /> Add Address</Button></div>
                {addresses.length === 0 ? <p className="mt-4 text-sm text-stone">No saved addresses yet.</p> : (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {addresses.map((a) => (
                      <div key={a.id} className="border border-ink/10 p-4">
                        <div className="flex items-start justify-between"><div><p className="text-sm font-medium">{a.fullName} {a.isDefault && <Badge variant="soft" className="ml-1.5">{a.label}</Badge>}</p><p className="mt-1.5 text-xs leading-relaxed text-stone">{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{a.city}, {a.state} {a.postalCode}<br />{a.country} · {a.phone}</p></div><button onClick={() => deleteAddress(a.id)} className="text-stone hover:text-red-700"><Trash2 className="h-4 w-4" /></button></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form onSubmit={changePassword} className="card-luxe p-6">
                <h2 className="font-display text-2xl">Change Password</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Current Password</label><Input type="password" required value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} /></div>
                  <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">New Password</label><Input type="password" required minLength={8} value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} /></div>
                </div>
                <Button type="submit" variant="dark" className="mt-5"><Lock className="h-3.5 w-3.5" /> Update Password</Button>
              </form>
            </div>
          )}

          {tab === 'wishlist' && (
            <div>
              <h2 className="font-display text-3xl">Saved Pieces</h2>
              {wishlistProducts.length === 0 ? <div className="card-luxe mt-6 p-10 text-center"><Heart className="mx-auto h-8 w-8 text-stone" /><p className="mt-4 font-display text-2xl">Your wishlist is empty</p><p className="mt-1 text-sm text-stone">Tap the heart on any piece to save it for later.</p><Link href="/shop" className="btn-primary mt-5">Explore the Collection</Link></div> : (
                <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">{wishlistProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
              )}
            </div>
          )}
        </div>
      </div>

      {returnModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setReturnModal(null)} />
          <div className="relative w-full max-w-md bg-cream p-7 shadow-2xl">
            <h3 className="font-display text-2xl">Request a Return</h3>
            <p className="mt-1 text-xs text-stone">Order {returnModal.orderNumber}</p>
            <div className="mt-5 space-y-4">
              <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Reason</label><select value={returnForm.reason} onChange={(e) => setReturnForm({ ...returnForm, reason: e.target.value })} className="input-luxe"><option>Size does not fit</option><option>Item damaged or defective</option><option>Received wrong item</option><option>Changed my mind</option><option>Quality not as expected</option></select></div>
              <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Tell us more (optional)</label><textarea rows={3} value={returnForm.description} onChange={(e) => setReturnForm({ ...returnForm, description: e.target.value })} className="input-luxe h-auto py-3" /></div>
            </div>
            <div className="mt-6 flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setReturnModal(null)}>Cancel</Button><Button className="flex-1" onClick={submitReturn}>Submit Request</Button></div>
          </div>
        </div>
      )}

      {addressModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setAddressModal(false)} />
          <form onSubmit={saveAddress} className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto bg-cream p-7 shadow-2xl">
            <h3 className="font-display text-2xl">Add a New Address</h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Label</label><Input value={newAddress.label} onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })} /></div>
              <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Full Name</label><Input required value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} /></div>
              <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Phone</label><Input required value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Street Address</label><Input required value={newAddress.line1} onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })} /></div>
              <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">City</label><Input required value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} /></div>
              <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">State / Province</label><Input value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} /></div>
              <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Postal Code</label><Input value={newAddress.postalCode} onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })} /></div>
              <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Country</label><Input value={newAddress.country} onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })} /></div>
              <label className="sm:col-span-2 flex items-center gap-2 text-xs text-stone"><input type="checkbox" checked={newAddress.isDefault} onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })} className="h-4 w-4 accent-[#6B1F32]" /> Set as default address</label>
            </div>
            <div className="mt-6 flex gap-3"><Button type="button" variant="outline" className="flex-1" onClick={() => setAddressModal(false)}>Cancel</Button><Button type="submit" className="flex-1">Save Address</Button></div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AccountClient() { return <Suspense fallback={<div className="container py-28 text-center text-sm text-stone">Loading…</div>}><AccountInner /></Suspense>; }
