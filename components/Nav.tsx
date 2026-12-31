'use client';
import Link from 'next/link';
import { useStore } from '@/lib/store';
const links = [['Home', '/'], ['Our Menu', '/menu'], ['About Us', '/#about'], ['Offers', '/offers'], ['Reservations', '/reservations'], ['Contact', '/contact'], ['Account', '/account']];
export default function Nav() {
  const { cartCount } = useStore();
  return (
    <header className="sticky top-0 z-40 bg-black/90 backdrop-blur border-b border-gold/30">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link href="/" className="font-display text-lg sm:text-2xl font-bold tracking-wide text-gold whitespace-nowrap">THE <span className="text-red-500">CHINESE</span> CLUB</Link>
        <nav className="hidden lg:flex gap-5 text-sm text-neutral-200 ml-auto" aria-label="Main">
          {links.map(([label, href]) => <Link key={href} href={href} className="hover:text-gold transition">{label}</Link>)}
        </nav>
        <Link href="/cart" className="ml-auto lg:ml-4 relative bg-crimson hover:bg-red-700 transition text-white px-4 py-2 rounded-full text-sm font-semibold" aria-label="Cart">
          Cart{cartCount > 0 && <span className="absolute -top-2 -right-2 bg-gold text-black text-xs font-bold rounded-full px-2 py-0.5">{cartCount}</span>}
        </Link>
      </div>
      <nav className="lg:hidden flex gap-4 overflow-x-auto px-4 pb-3 text-sm text-neutral-200" aria-label="Mobile">
        {links.map(([label, href]) => <Link key={href} href={href} className="whitespace-nowrap hover:text-gold">{label}</Link>)}
      </nav>
    </header>
  );
}
