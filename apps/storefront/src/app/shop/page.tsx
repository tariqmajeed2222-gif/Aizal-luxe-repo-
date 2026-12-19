import type { Metadata } from 'next';
import { ShopClient } from './shop-client';

export const metadata: Metadata = { title: 'Shop All — Bridal, Formals & Luxury Pret', description: 'Explore hand-embroidered bridal couture, sculpted formals, festive eveningwear and elevated luxury pret from Aizal Luxe.' };

export default function ShopPage() {
  return <ShopClient />;
}
