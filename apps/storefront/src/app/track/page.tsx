import type { Metadata } from 'next';
import { TrackClient } from './track-client';

export const metadata: Metadata = { title: 'Track Your Order', description: 'Track the delivery status of your Aizal Luxe order in real time.' };

export default function TrackPage() {
  return <TrackClient />;
}
