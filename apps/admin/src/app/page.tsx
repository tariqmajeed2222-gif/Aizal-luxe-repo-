'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/components/providers';

export default function Home() {
  const { user, loading } = useAdmin();
  const router = useRouter();
  useEffect(() => { if (!loading) router.replace(user ? '/dashboard' : '/login'); }, [user, loading, router]);
  return <div className="flex min-h-screen items-center justify-center text-sm text-stone">Loading…</div>;
}
