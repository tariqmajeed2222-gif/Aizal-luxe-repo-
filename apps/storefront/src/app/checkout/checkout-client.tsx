'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, CreditCard, Truck, Check, ChevronLeft, ShieldCheck, MapPin, Tag, X, Loader2, Banknote, Landmark } from 'lucide-react';
import { api } from '@/lib/api';
import { formatPrice, cn } from '@/lib/utils';
import { useStore } from '@/components/providers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Coupon = { code: string; description?: string; discount: number; freeShipping: boolean };

const emptyAddress = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'Pakistan' };

export function CheckoutClient() {
  const { cart, user, addresses, refreshCart, toast, cartLoading } = useStore();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState({ ...emptyAddress });
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [saveAddress, setSaveAddress] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<'CARD' | 'COD'>('CARD');
  const [card, setCard] = useState({ number: '4242 4242 4242 4242', name: '', expiry: '12/28', cvc: '123' });
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [note, setNote] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    if (user) { setEmail(user.email); setAddress((a) => ({ ...a, fullName: `${user.firstName} ${user.lastName}`, phone: user.phone || '' })); }
    if (addresses.length > 0 && !selectedAddressId) setSelectedAddressId(addresses.find((a) => a.isDefault)?.id || addresses[0].id || null);
  }, [user, addresses, selectedAddressId]);

  const subtotal = cart.subtotal;
  const discount = coupon?.discount || 0;
  const shipping = coupon?.freeShipping || subtotal >= 15000 ? 0 : 1200;
  const total = Math.max(0, subtotal - discount) + shipping;

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    try {
      const res = await api<Coupon>('/coupons/validate', { method: 'POST', body: JSON.stringify({ code: couponInput, subtotal }) });
      setCoupon(res); toast(`Code ${res.code} applied`); setCouponInput('');
    } catch (e: any) { toast(e.message, 'error'); }
    finally { setCouponLoading(false); }
  };

  const goToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user && !email) { toast('Please enter your email', 'error'); return; }
    if (!selectedAddressId) {
      if (!address.fullName || !address.phone || !address.line1 || !address.city) { toast('Please complete your shipping address', 'error'); return; }
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const placeOrder = async () => {
    setPlacing(true);
    try {
      let shippingAddressId = selectedAddressId;
      if (!shippingAddressId && user && saveAddress) {
        try {
          const created = await api('/addresses', { method: 'POST', body: JSON.stringify({ ...address, label: 'Home' }) });
          shippingAddressId = created.id;
        } catch { /* continue with inline address */ }
      }
      const res = await api('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify({
          email: email || user?.email,
          shippingAddressId: shippingAddressId || undefined,
          shippingAddress: shippingAddressId ? undefined : address,
          paymentMethod,
          couponCode: coupon?.code,
          customerNote: note || undefined,
          cardLast4: paymentMethod === 'CARD' ? card.number.replace(/\s/g, '').slice(-4) : undefined,
        }),
      });
      await refreshCart();
      router.push(`/order-confirmation/${res.data.orderNumber}`);
    } catch (e: any) { toast(e.message || 'Could not place order', 'error'); setPlacing(false); }
  };

  if (mounted && cart.items.length === 0) {
    return (
      <div className="container flex flex-col items-center py-28 text-center">
        <h1 className="h-display text-4xl">Your shopping bag is empty.</h1>
        <p className="mt-3 max-w-sm text-sm text-stone">Add a piece to your bag to continue to checkout.</p>
        <Link href="/shop" className="btn-primary mt-7">Explore the Collection</Link>
      </div>
    );
  }

  return (
    <div className="bg-ivory/40">
      <div className="container py-8 lg:py-12">
        <Link href="/shop" className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wide2 text-stone hover:text-ink"><ChevronLeft className="h-3.5 w-3.5" /> Continue Shopping</Link>
        <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="eyebrow">Secure Checkout</p><h1 className="h-display mt-2 text-4xl md:text-5xl">Complete your order.</h1></div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide2 text-stone"><Lock className="h-3.5 w-3.5 text-wine" /> 256-bit SSL encrypted</div>
        </div>

        <div className="mt-9 grid gap-8 lg:grid-cols-[1fr_400px] xl:gap-12">
          <div>
            {/* Steps */}
            <div className="mb-7 flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide2">
              <span className={cn('flex h-7 w-7 items-center justify-center rounded-full border', step >= 1 ? 'border-wine bg-wine text-cream' : 'border-ink/20 text-stone')}>1</span>
              <span className={step >= 1 ? 'text-ink' : 'text-stone'}>Information</span>
              <span className="mx-2 h-px flex-1 bg-ink/15" />
              <span className={cn('flex h-7 w-7 items-center justify-center rounded-full border', step >= 2 ? 'border-wine bg-wine text-cream' : 'border-ink/20 text-stone')}>2</span>
              <span className={step >= 2 ? 'text-ink' : 'text-stone'}>Payment</span>
            </div>

            {step === 1 && (
              <form onSubmit={goToPayment} className="space-y-6">
                <div className="card-luxe p-6">
                  <h2 className="font-display text-2xl">Contact</h2>
                  {!user && <p className="mt-1 text-xs text-stone">Already have an account? <Link href="/account" className="text-wine underline underline-offset-4">Sign in</Link> for faster checkout.</p>}
                  <div className="mt-4"><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Email Address *</label><Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
                </div>

                <div className="card-luxe p-6">
                  <h2 className="font-display text-2xl">Shipping Address</h2>
                  {user && addresses.length > 0 && (
                    <div className="mt-4 space-y-2.5">
                      {addresses.map((a) => (
                        <button type="button" key={a.id} onClick={() => setSelectedAddressId(a.id!)} className={cn('flex w-full items-start gap-3 border p-4 text-left transition-colors', selectedAddressId === a.id ? 'border-wine bg-wine-soft/40' : 'border-ink/15 hover:border-ink/40')}>
                          <span className={cn('mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border', selectedAddressId === a.id ? 'border-wine bg-wine text-cream' : 'border-ink/30')}>{selectedAddressId === a.id && <Check className="h-2.5 w-2.5" />}</span>
                          <span className="text-sm"><span className="block font-medium">{a.fullName} {a.isDefault && <span className="ml-1 bg-wine-soft px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-wine">Default</span>}</span><span className="mt-1 block text-stone">{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city} {a.postalCode} · {a.phone}</span></span>
                        </button>
                      ))}
                      <button type="button" onClick={() => setSelectedAddressId(null)} className={cn('flex w-full items-center gap-3 border p-4 text-left text-sm transition-colors', !selectedAddressId ? 'border-wine bg-wine-soft/40' : 'border-ink/15 hover:border-ink/40')}>
                        <span className={cn('flex h-4 w-4 items-center justify-center rounded-full border', !selectedAddressId ? 'border-wine bg-wine text-cream' : 'border-ink/30')}>{!selectedAddressId && <Check className="h-2.5 w-2.5" />}</span>
                        <span className="font-medium">Ship to a new address</span>
                      </button>
                    </div>
                  )}

                  {!selectedAddressId && (
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2"><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Full Name *</label><Input required value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} placeholder="Your full name" /></div>
                      <div className="sm:col-span-2"><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Phone Number *</label><Input required value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} placeholder="+92 300 0000000" /></div>
                      <div className="sm:col-span-2"><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Street Address *</label><Input required value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} placeholder="House, street, block" /></div>
                      <div className="sm:col-span-2"><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Apartment, suite (optional)</label><Input value={address.line2} onChange={(e) => setAddress({ ...address, line2: e.target.value })} /></div>
                      <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">City *</label><Input required value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} placeholder="Lahore" /></div>
                      <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Province / State</label><Input value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} placeholder="Punjab" /></div>
                      <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Postal Code</label><Input value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} placeholder="54000" /></div>
                      <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Country</label><Input value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} /></div>
                      {user && <label className="sm:col-span-2 flex items-center gap-2.5 text-xs text-stone"><input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="h-4 w-4 accent-[#6B1F32]" /> Save this address to my account</label>}
                    </div>
                  )}
                </div>

                <div className="card-luxe p-6">
                  <h2 className="font-display text-2xl">Order Notes <span className="text-sm text-stone">(optional)</span></h2>
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Delivery instructions, gift message…" className="input-luxe mt-4 h-auto py-3" />
                </div>
                <Button type="submit" size="lg" className="w-full">Continue to Payment</Button>
              </form>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="card-luxe p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div><p className="text-[11px] font-semibold uppercase tracking-wide2 text-stone">Deliver To</p><p className="mt-1 text-sm">{selectedAddressId ? (() => { const a = addresses.find((x) => x.id === selectedAddressId); return `${a?.fullName}, ${a?.line1}, ${a?.city}`; })() : `${address.fullName}, ${address.line1}, ${address.city}`}</p></div>
                    <button onClick={() => setStep(1)} className="text-[11px] uppercase tracking-wide2 text-wine underline underline-offset-4">Change</button>
                  </div>
                </div>

                <div className="card-luxe p-6">
                  <h2 className="font-display text-2xl">Payment Method</h2>
                  <p className="mt-1 text-xs text-stone">All transactions are secure and encrypted.</p>
                  <div className="mt-5 space-y-3">
                    <button type="button" onClick={() => setPaymentMethod('CARD')} className={cn('flex w-full items-center justify-between border p-4 text-left transition-colors', paymentMethod === 'CARD' ? 'border-wine bg-wine-soft/40' : 'border-ink/15 hover:border-ink/40')}>
                      <span className="flex items-center gap-3 text-sm font-medium"><CreditCard className="h-4 w-4" /> Debit / Credit Card</span>
                      <span className="flex gap-1 text-[9px] font-semibold tracking-wide text-stone">VISA · MASTER · AMEX</span>
                    </button>
                    {paymentMethod === 'CARD' && (
                      <div className="space-y-4 border border-t-0 border-ink/10 bg-white/60 p-5">
                        <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Card Number</label><Input value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} placeholder="4242 4242 4242 4242" inputMode="numeric" /></div>
                        <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Name on Card</label><Input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} placeholder="As printed on card" /></div>
                        <div className="grid grid-cols-2 gap-4">
                          <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">Expiry</label><Input value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} placeholder="MM/YY" /></div>
                          <div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide2">CVC</label><Input value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value })} placeholder="123" /></div>
                        </div>
                        <p className="flex items-center gap-1.5 text-[11px] text-stone"><ShieldCheck className="h-3.5 w-3.5 text-emerald-700" /> Demo mode: use any test details. Card payments are simulated — connect a live gateway before launch.</p>
                      </div>
                    )}
                    <button type="button" onClick={() => setPaymentMethod('COD')} className={cn('flex w-full items-center justify-between border p-4 text-left transition-colors', paymentMethod === 'COD' ? 'border-wine bg-wine-soft/40' : 'border-ink/15 hover:border-ink/40')}>
                      <span className="flex items-center gap-3 text-sm font-medium"><Banknote className="h-4 w-4" /> Cash on Delivery</span>
                      <span className="text-[11px] text-stone">Pay when it arrives</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 border border-ink/10 bg-cream p-4 text-xs leading-relaxed text-stone"><Truck className="mt-0.5 h-4 w-4 shrink-0 text-wine" /> Orders placed before 2pm PKT are packed the same day. You will receive tracking details by email as soon as your parcel leaves our Lahore atelier.</div>

                <Button size="lg" className="w-full" disabled={placing} onClick={placeOrder}>
                  {placing ? <><Loader2 className="h-4 w-4 animate-spin" /> Placing Your Order…</> : <><Lock className="h-3.5 w-3.5" /> Place Order · {formatPrice(total)}</>}
                </Button>
                <p className="text-center text-[11px] text-stone">By placing your order you agree to our <Link href="/pages/terms-of-service" className="underline underline-offset-4">Terms</Link> and <Link href="/pages/privacy-policy" className="underline underline-offset-4">Privacy Policy</Link>.</p>
              </div>
            )}
          </div>

          {/* Order summary */}
          <aside className="h-fit lg:sticky lg:top-28">
            <div className="card-luxe p-6">
              <h2 className="font-display text-2xl">Order Summary <span className="text-base text-stone">({cart.count})</span></h2>
              <ul className="mt-5 max-h-[340px] space-y-4 overflow-y-auto pr-1">
                {cart.items.map((i) => (
                  <li key={i.id} className="flex gap-3.5">
                    <div className="relative h-[86px] w-[68px] shrink-0 overflow-hidden bg-ivory">
                      {i.image && <img src={i.image} alt={i.name} className="h-full w-full object-cover" />}
                      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[9px] font-semibold text-cream">{i.quantity}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[17px] leading-tight">{i.name}</p>
                      <p className="mt-1 text-[11px] uppercase tracking-wide2 text-stone">Size {i.size}</p>
                      <p className="mt-1.5 text-sm">{formatPrice(i.total)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-ink/10 pt-5">
                {coupon ? (
                  <div className="flex items-center justify-between bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800"><span className="flex items-center gap-2"><Tag className="h-3.5 w-3.5" /> {coupon.code} applied</span><button onClick={() => setCoupon(null)}><X className="h-3.5 w-3.5" /></button></div>
                ) : (
                  <div className="flex gap-2">
                    <Input value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} placeholder="Discount code" className="h-11 text-xs uppercase" />
                    <Button type="button" variant="outline" onClick={applyCoupon} disabled={couponLoading} className="h-11 shrink-0 px-5">{couponLoading ? '…' : 'Apply'}</Button>
                  </div>
                )}
                <p className="mt-2 text-[10px] text-stone">Try <button type="button" onClick={() => setCouponInput('WELCOME10')} className="font-medium text-wine underline underline-offset-2">WELCOME10</button> for 10% off your first order.</p>
              </div>
              <dl className="mt-5 space-y-2.5 border-t border-ink/10 pt-5 text-sm">
                <div className="flex justify-between"><dt className="text-stone">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
                {discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd>− {formatPrice(discount)}</dd></div>}
                <div className="flex justify-between"><dt className="text-stone">Shipping</dt><dd>{shipping === 0 ? <span className="font-medium text-emerald-700">Complimentary</span> : formatPrice(shipping)}</dd></div>
                <div className="flex justify-between border-t border-ink/10 pt-3.5 font-display text-2xl"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
              </dl>
              <div className="mt-5 flex items-center justify-center gap-2 border-t border-ink/10 pt-4 text-[10px] uppercase tracking-wide2 text-stone"><ShieldCheck className="h-3.5 w-3.5 text-wine" /> Secure &amp; protected checkout</div>
            </div>
            <div className="mt-4 flex items-center gap-3 border border-ink/10 bg-cream p-4 text-xs text-stone"><MapPin className="h-4 w-4 shrink-0 text-wine" /> Hand-wrapped in signature Aizal Luxe packaging and shipped from Lahore.</div>
          </aside>
        </div>
      </div>
    </div>
  );
}
