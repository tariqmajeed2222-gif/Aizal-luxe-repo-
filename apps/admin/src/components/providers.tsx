'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, getToken } from '@/lib/api';
import type { AdminUser } from '@/lib/types';

type Toast = { id: number; message: string; tone: 'success' | 'error' };
type AdminCtx = {
  user: AdminUser | null; loading: boolean; login: (email: string, password: string) => Promise<void>; logout: () => void;
  toasts: Toast[]; toast: (message: string, tone?: 'success' | 'error') => void;
};
const Ctx = createContext<AdminCtx | null>(null);

export function AdminProviders({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  useEffect(() => {
    if (!getToken()) { setLoading(false); return; }
    api<{ user: AdminUser }>('/auth/me')
      .then((res) => { if (['ADMIN', 'STAFF'].includes(res.user.role)) setUser(res.user); else { localStorage.removeItem('aizal_admin_token'); setUser(null); } })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api<{ token: string; user: AdminUser }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    if (!['ADMIN', 'STAFF'].includes(res.user.role)) throw new Error('This account does not have dashboard access.');
    localStorage.setItem('aizal_admin_token', res.token);
    setUser(res.user);
  }, []);

  const logout = useCallback(() => { localStorage.removeItem('aizal_admin_token'); setUser(null); }, []);
  const value = useMemo(() => ({ user, loading, login, logout, toasts, toast }), [user, loading, login, logout, toasts, toast]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className={`pointer-events-auto flex animate-fade-up items-center gap-2.5 rounded-xl border px-4 py-3 text-xs shadow-xl ${t.tone === 'error' ? 'border-red-200 bg-white text-red-700' : 'border-ink/10 bg-ink text-cream'}`}>
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${t.tone === 'error' ? 'bg-red-500' : 'bg-gold'}`} />{t.message}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProviders');
  return ctx;
}
