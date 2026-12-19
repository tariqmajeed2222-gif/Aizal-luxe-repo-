import { demoResolve } from './demo';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
// When the NestJS API is unreachable (e.g. static Vercel deploy), catalog reads
// fall back to the catalog baked in at build time so the storefront is never empty.
const DEMO_FALLBACK = process.env.NEXT_PUBLIC_DEMO_FALLBACK !== 'false';

function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('aizal_cart_session');
  if (!id) {
    id = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `sess-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem('aizal_cart_session', id);
  }
  return id;
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('aizal_token');
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(options.headers as Record<string, string> || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  headers['x-cart-session'] = getSessionId();
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...options, headers, cache: 'no-store' });
  } catch (err) {
    if (DEMO_FALLBACK && method === 'GET') {
      const demo = demoResolve(path);
      if (demo !== undefined) return demo as T;
    }
    throw err;
  }
  let data: any = null;
  const text = await res.text();
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) {
    const msg = Array.isArray(data?.message) ? data.message.join(', ') : data?.message || 'Something went wrong. Please try again.';
    throw new ApiError(msg, res.status);
  }
  return data as T;
}

export async function serverApi<T = any>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: 'no-store' });
    if (res.ok) return (await res.json()) as T;
    if (DEMO_FALLBACK) {
      const demo = demoResolve(path);
      if (demo !== undefined) return demo as T;
    }
    return null;
  } catch {
    if (DEMO_FALLBACK) {
      const demo = demoResolve(path);
      if (demo !== undefined) return demo as T;
    }
    return null;
  }
}
