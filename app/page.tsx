'use client';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { inr } from '@/lib/data';
export default function Home() {
  const { dishes, add } = useStore();
  const best = dishes.filter(d => d.bestseller && d.available).slice(0, 4);
  return (
    <div>
      <section className="relative pattern">
        <img src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1800&q=80" alt="Chinese restaurant dining" className="absolute inset-0 w-full h-full object-cover opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 py-24 sm:py-36 text-center">
          <p className="text-gold tracking-[0.35em] text-xs sm:text-sm">PREMIUM CHINESE KITCHEN</p>
          <h1 className="font-display text-5xl sm:text-7xl font-bold mt-4">THE <span className="text-red-500">CHINESE</span> CLUB</h1>
          <p className="mt-5 text-neutral-200 max-w-xl mx-auto">Wok-fired noodles, hand-folded dim sum and fiery Sichuan specials — delivered hot, or served at your table.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/menu" className="bg-crimson hover:bg-red-700 transition px-7 py-3 rounded-full font-semibold">Order Now</Link>
            <Link href="/reservations" className="border border-gold text-gold hover:bg-gold hover:text-black transition px-7 py-3 rounded-full font-semibold">Book a Table</Link>
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 py-14">
        <h2 className="font-display text-3xl text-gold">Bestsellers</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
          {best.map(d => (
            <article key={d.id} className="bg-coal rounded-2xl overflow-hidden border border-white/10 hover:border-gold/60 hover:-translate-y-1 transition">
              <img src={d.image} alt={d.name} loading="lazy" className="h-44 w-full object-cover" />
              <div className="p-4"><span className="text-xs bg-gold text-black font-bold px-2 py-0.5 rounded-full">BESTSELLER</span>
                <h3 className="font-semibold mt-2">{d.name}</h3><p className="text-sm text-neutral-400 line-clamp-2">{d.description}</p>
                <div className="flex justify-between items-center mt-3"><span className="text-gold font-bold">{inr(d.price)}</span>
                <button onClick={() => add(d)} className="bg-crimson px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-red-700">Add +</button></div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="about" className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-8 items-center">
        <img src="https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=1200&q=80" alt="Chef tossing a wok" loading="lazy" className="rounded-3xl h-80 w-full object-cover" />
        <div><h2 className="font-display text-3xl text-gold">About Us</h2>
          <p className="text-neutral-300 mt-4 leading-relaxed">Edit this story in Admin → Settings. Every dish is cooked to order in a screaming-hot wok, with sauces made in-house daily. Scan the QR on your table to order without waiting, join Chinese Club Rewards, and earn points on every meal.</p>
          <Link href="/rewards" className="inline-block mt-5 text-gold underline">Join Rewards →</Link></div>
      </section>
      <section className="max-w-7xl mx-auto px-4 py-10">
        <h2 className="font-display text-3xl text-gold">From our kitchen</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          {['photo-1496116218417-1a781b1c416c','photo-1585032226651-759b368d7246','photo-1565557623262-b51c2513a641','photo-1512058564366-18510be2db19'].map(id => (
            <img key={id} src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`} alt="Chinese dish" loading="lazy" className="rounded-2xl h-44 w-full object-cover hover:scale-[1.02] transition" />
          ))}
        </div>
        <p className="text-sm text-neutral-400 mt-3">Connect your Instagram in Admin → Settings to show your real gallery here.</p>
      </section>
    </div>
  );
}
