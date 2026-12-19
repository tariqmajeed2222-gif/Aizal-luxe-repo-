'use client';
import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from './providers';
import { formatPrice } from '@/lib/utils';
import { Button } from './ui/button';

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateCartItem, removeCartItem } = useStore();
  if (!cartOpen) return null;
  const freeShippingRemaining = Math.max(0, 15000 - cart.subtotal);

  return (
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 animate-fade-in bg-ink/50 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-[440px] animate-fade-in flex-col bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
          <div className="flex items-baseline gap-2">
            <h2 className="font-display text-2xl">Your Shopping Bag</h2>
            <span className="text-xs text-stone">({cart.count})</span>
          </div>
          <button onClick={() => setCartOpen(false)} aria-label="Close bag"><X className="h-5 w-5" /></button>
        </div>

        {cart.items.length > 0 && (
          <div className="border-b border-ink/10 bg-wine-soft/60 px-6 py-3 text-center text-[11px] tracking-wide text-wine">
            {freeShippingRemaining > 0 ? <>You are <strong>{formatPrice(freeShippingRemaining)}</strong> away from complimentary shipping</> : <>You have unlocked <strong>complimentary express shipping</strong></>}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-ink/[0.05]"><ShoppingBag className="h-8 w-8 text-stone" /></div>
              <h3 className="mt-5 font-display text-2xl">Your bag is empty</h3>
              <p className="mt-2 max-w-[260px] text-sm leading-relaxed text-stone">Discover hand-embroidered couture and elevated essentials made in our Lahore atelier.</p>
              <Link href="/shop" onClick={() => setCartOpen(false)} className="btn-primary mt-6">Explore the Collection</Link>
            </div>
          ) : (
            <ul className="space-y-5">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-4">
                  <Link href={`/product/${item.slug}`} onClick={() => setCartOpen(false)} className="block h-28 w-[88px] shrink-0 overflow-hidden bg-ink/5">
                    {item.image ? <img src={item.image} alt={item.name} className="h-28 w-[88px] object-cover" /> : null}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <div>
                        <Link href={`/product/${item.slug}`} onClick={() => setCartOpen(false)} className="font-display text-lg leading-tight hover:text-wine">{item.name}</Link>
                        <p className="mt-1 text-[11px] uppercase tracking-wide2 text-stone">Size {item.size}</p>
                      </div>
                      <button onClick={() => removeCartItem(item.id)} aria-label="Remove item" className="h-6 text-stone hover:text-wine"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-ink/15">
                        <button onClick={() => updateCartItem(item.id, Math.max(1, item.quantity - 1))} className="flex h-8 w-8 items-center justify-center hover:bg-ink/5"><Minus className="h-3 w-3" /></button>
                        <span className="w-7 text-center text-xs">{item.quantity}</span>
                        <button onClick={() => updateCartItem(item.id, item.quantity + 1)} className="flex h-8 w-8 items-center justify-center hover:bg-ink/5"><Plus className="h-3 w-3" /></button>
                      </div>
                      <span className="text-sm font-medium">{formatPrice(item.total)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t border-ink/10 bg-white/50 px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="uppercase tracking-wide2 text-stone">Subtotal</span>
              <span className="font-display text-2xl">{formatPrice(cart.subtotal)}</span>
            </div>
            <p className="mt-1 text-[11px] text-stone">Shipping and discounts calculated at checkout.</p>
            <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn-primary mt-4 w-full">Proceed to Checkout</Link>
            <button onClick={() => setCartOpen(false)} className="mt-3 w-full text-center text-[11px] uppercase tracking-wide2 text-stone underline-offset-4 hover:text-ink hover:underline">Continue Shopping</button>
          </div>
        )}
      </aside>
    </div>
  );
}
