'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Users, ArrowRight, Mail, Phone, MapPin } from 'lucide-react';
import { api } from '@/lib/api';
import type { Customer } from '@/lib/types';
import { formatPrice, formatDate } from '@/lib/utils';
import { Badge, Button, EmptyState, PageHeader, Spinner } from '@/components/ui';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (q = '') => {
    setLoading(true);
    try { setCustomers(await api<Customer[]>(`/admin/customers${q ? `?search=${encodeURIComponent(q)}` : ''}`)); } catch {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const totalSpent = customers.reduce((s, c) => s + Number(c.totalSpent), 0);
  const totalOrders = customers.reduce((s, c) => s + c.orderCount, 0);

  return (
    <div>
      <PageHeader title="Customers" subtitle={`${customers.length} registered clients`} />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Total Customers</p><p className="mt-2 font-display text-3xl">{customers.length}</p></div>
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Lifetime Revenue</p><p className="mt-2 font-display text-3xl">{formatPrice(totalSpent)}</p></div>
        <div className="card-admin p-5"><p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">Total Orders</p><p className="mt-2 font-display text-3xl">{totalOrders}</p></div>
      </div>

      <div className="card-admin mt-5 overflow-hidden">
        <div className="border-b border-ink/[0.06] p-3">
          <form onSubmit={(e) => { e.preventDefault(); load(search); }} className="relative max-w-sm"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email…" className="input-admin pl-9" /></form>
        </div>
        {loading ? <div className="flex justify-center py-20"><Spinner className="h-6 w-6 text-wine" /></div> : customers.length === 0 ? <EmptyState icon={Users} title="No customers found" text="Customers appear here once they create an account." /> : (
          <div className="overflow-x-auto">
            <table className="table-admin w-full min-w-[760px]">
              <thead><tr className="bg-ink/[0.015]"><th>Customer</th><th>Contact</th><th>Orders</th><th>Lifetime Spend</th><th>Joined</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-wine-soft font-display text-sm text-wine">{c.firstName[0]}{c.lastName[0]}</div><div><p className="font-medium">{c.firstName} {c.lastName}</p><p className="text-[11px] text-stone">{c.addresses?.[0]?.city || '—'}</p></div></div></td>
                    <td><p className="flex items-center gap-1.5 text-xs"><Mail className="h-3 w-3 text-stone" /> {c.email}</p>{c.phone && <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-stone"><Phone className="h-3 w-3" /> {c.phone}</p>}</td>
                    <td className="font-medium">{c.orderCount}</td>
                    <td className="font-medium">{formatPrice(c.totalSpent)}</td>
                    <td className="text-xs text-stone">{formatDate(c.createdAt)}</td>
                    <td><Badge tone={c.isActive ? 'green' : 'red'}>{c.isActive ? 'Active' : 'Disabled'}</Badge></td>
                    <td><Link href={`/customers/${c.id}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-stone hover:bg-ink/5 hover:text-ink"><ArrowRight className="h-4 w-4" /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
