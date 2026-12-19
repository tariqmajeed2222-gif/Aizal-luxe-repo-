'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, getToken } from '@/lib/api';
import type { Address, Cart, User } from '@/lib/types';

type Toast = { id: number; message: string; tone?: 'success' | 'error' };
type StoreCtx = {
  user: User | null; authLoading: boolean; login: (email: string, password: string) => Promise<void>; register: (payload: any) => Promise<void>; logout: () => void; refreshUser: () => Promise<void>;
  cart: Cart; cartOpen: boolean; setCartOpen: (v: boolean) => void; cartLoading: boolean; addToCart: (variantId: string, quantity?: number, open?: boolean) => Promise<boolean>; updateCartItem: (id: string, quantity: number) => Promise<void>; removeCartItem: (id: string) => Promise<void>; refreshCart: () => Promise<void>;
  wishlist: string[]; toggleWishlist: (id: string) => void;
  addresses: Address[]; refreshAddresses: () => Promise<void>;
  toasts: Toast[]; toast: (message: string, tone?: 'success' | 'error') => void;
};

const emptyCart: Cart = { items: [], subtotal: 0, count: 0 };
const Ctx = createContext<StoreCtx | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);

  const refreshCart = useCallback(async () => {
    try { setCart(await api<Cart>('/cart')); } catch { /* ignore */ }
  }, []);

  const refreshAddresses = useCallback(async () => {
    if (!getToken()) { setAddresses([]); return; }
    try { setAddresses(await api<Address[]>('/addresses')); } catch { setAddresses([]); }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!getToken()) { setUser(null); setAuthLoading(false); return; }
    try {
      const res = await api<{ user: User; addresses: Address[] }>('/auth/me');
      setUser(res.user); setAddresses(res.addresses || []);
    } catch { localStorage.removeItem('aizal_token'); setUser(null); }
    finally { setAuthLoading(false); }
  }, []);

  useEffect(() => {
    setAuthLoading(true);
    refreshUser();
    refreshCart();
    try { const w = localStorage.getItem('aizal_wishlist'); if (w) setWishlist(JSON.parse(w)); } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    localStorage.setItem('aizal_token', res.token);
    setUser(res.user);
    await Promise.all([refreshCart(), refreshAddresses()]);
  }, [refreshAddresses, refreshCart]);

  const register = useCallback(async (payload: any) => {
    const res = await api<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    localStorage.setItem('aizal_token', res.token);
    setUser(res.user);
    await Promise.all([refreshCart(), refreshAddresses()]);
  }, [refreshAddresses, refreshCart]);

  const logout = useCallback(() => {
    localStorage.removeItem('aizal_token');
    setUser(null); setAddresses([]);
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(async (variantId: string, quantity = 1, open = true): Promise<boolean> => {
    setCartLoading(true);
    try {
      const updated = await api<Cart>('/cart/items', { method: 'POST', body: JSON.stringify({ variantId, quantity }) });
      setCart(updated);
      if (open) setCartOpen(true);
      toast('Added to your shopping bag');
      return true;
    } catch (e: any) { toast(e.message || 'Could not add to bag', 'error'); return false; }
    finally { setCartLoading(false); }
  }, [toast]);

  const updateCartItem = useCallback(async (id: string, quantity: number) => {
    try { setCart(await api<Cart>(`/cart/items/${id}`, { method: 'PATCH', body: JSON.stringify({ quantity }) })); }
    catch (e: any) { toast(e.message, 'error'); refreshCart(); }
  }, [refreshCart, toast]);

  const removeCartItem = useCallback(async (id: string) => {
    try { setCart(await api<Cart>(`/cart/items/${id}`, { method: 'DELETE' })); }
    catch (e: any) { toast(e.message, 'error'); }
  }, [toast]);

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem('aizal_wishlist', JSON.stringify(next));
      toast(prev.includes(id) ? 'Removed from wishlist' : 'Saved to wishlist');
      return next;
    });
  }, [toast]);

  const value = useMemo<StoreCtx>(() => ({ user, authLoading, login, register, logout, refreshUser, cart, cartOpen, setCartOpen, cartLoading, addToCart, updateCartItem, removeCartItem, refreshCart, wishlist, toggleWishlist, addresses, refreshAddresses, toasts, toast }), [user, authLoading, login, register, logout, refreshUser, cart, cartOpen, cartLoading, addToCart, updateCartItem, removeCartItem, refreshCart, wishlist, toggleWishlist, addresses, refreshAddresses, toasts, toast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore must be used inside Providers');
  return ctx;
}
