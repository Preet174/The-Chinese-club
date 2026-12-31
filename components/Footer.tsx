'use client';
import Link from 'next/link';
import { useStore } from '@/lib/store';
export default function Footer() {
  const { settings } = useStore();
  return (
    <footer className="border-t border-gold/30 bg-black mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid sm:grid-cols-3 gap-8 text-sm text-neutral-300">
        <div><p className="font-display text-xl text-gold font-bold">THE CHINESE CLUB</p><p className="mt-2">{settings.address}</p><p>{settings.hours}</p></div>
        <div><p className="text-gold font-semibold mb-2">Explore</p><div className="grid gap-1"><Link href="/menu">Menu</Link><Link href="/offers">Offers</Link><Link href="/reservations">Reservations</Link><Link href="/rewards">Rewards</Link><Link href="/track-order">Track Order</Link></div></div>
        <div><p className="text-gold font-semibold mb-2">Contact</p><p>{settings.phone}</p><p>{settings.email}</p>{settings.instagram && <a href={settings.instagram} target="_blank" rel="noreferrer">Instagram</a>}</div>
      </div>
    </footer>
  );
}
