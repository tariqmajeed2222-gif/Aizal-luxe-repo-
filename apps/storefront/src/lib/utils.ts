import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function formatPrice(value: number | string | null | undefined) {
  const n = Number(value || 0);
  return `PKR ${n.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`;
}
export function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
export function formatDateTime(value: string | Date) {
  return new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
export function slugToTitle(s: string) { return s.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '); }
