import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function formatPrice(v: number | string | null | undefined) { return `PKR ${Number(v || 0).toLocaleString('en-PK', { maximumFractionDigits: 0 })}`; }
export function formatCompact(v: number | string | null | undefined) {
  const n = Number(v || 0);
  if (n >= 10000000) return `PKR ${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `PKR ${(n / 100000).toFixed(2)} Lac`;
  if (n >= 1000) return `PKR ${(n / 1000).toFixed(1)}k`;
  return `PKR ${n.toLocaleString('en-PK')}`;
}
export function formatDate(v: string | Date | null | undefined) { if (!v) return '—'; return new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
export function formatDateTime(v: string | Date | null | undefined) { if (!v) return '—'; return new Date(v).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
export function titleCase(s: string) { return s.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()); }
export function slugify(s: string) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
export const STORE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
