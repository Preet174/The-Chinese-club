'use client';
import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { Dish, inr } from '@/lib/data';
import { supabase } from '@/lib/supabase';

function MenuInner() {
  const { dishes, add, cart, setQty } = useStore();
  const params = useSearchParams();
  const table = params.get('table') || '';
  const [q, setQ] = useState(''); const [cat, setCat] = useState('All'); const [veg, setVeg] = useState('all');
  const [maxPrice, setMaxPrice] = useState(1000); const [bestOnly, setBestOnly] = useState(false); const [sort, setSort] = useState('popular');
  const [detail, setDetail] = useState<Dish | null>(null); const [billMsg, setBillMsg] = useState('');
  const list = useMemo(() => {
    let l = dishes.filter(d => d.available && (cat === 'All' || d.category === cat) && (veg === 'all' || (veg === 'veg') === d.veg) && d.price <= maxPrice && (!bestOnly || d.bestseller) && d.name.toLowerCase().includes(q.toLowerCase()));
    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price);
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [dishes, q, cat, veg, maxPrice, bestOnly, sort]);
  const qtyOf = (id: string) => cart.find(l => l.dish.id === id)?.qty || 0;
  const requestBill = async () => {
    if (supabase) await supabase.from('bill_requests').insert({ table_no: table });
    setBillMsg(`Bill requested for Table ${table}. Our staff will bring it shortly.`);
  };
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="font-display text-4xl text-gold">Our Menu</h1>
      {table && <div className="mt-4 bg-red-950 border border-gold/50 rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between">
        <p>🍽️ You are ordering for <b>Table {table}</b>. Add dishes, then checkout as Dine-in.</p>
        <button onClick={requestBill} className="bg-gold text-black font-semibold px-4 py-2 rounded-full">Request Bill</button>
        {billMsg && <p className="w-full text-green-400 text-sm">{billMsg}</p>}
      </div>}
      <div className="mt-6 grid gap-3 md:grid-cols-[1fr_auto_auto_auto] items-center">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search dishes…" aria-label="Search dishes" className="rounded-full px-5 py-3 w-full" />
        <select value={veg} onChange={e => setVeg(e.target.value)} aria-label="Veg filter" className="rounded-full px-4 py-3"><option value="all">Veg + Non-veg</option><option value="veg">Veg only</option><option value="nonveg">Non-veg only</option></select>
        <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort" className="rounded-full px-4 py-3"><option value="popular">Sort: Popular</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option></select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={bestOnly} onChange={e => setBestOnly(e.target.checked)} /> Bestsellers only</label>
      </div>
      <div className="flex gap-2 overflow-x-auto mt-5 pb-1">
        {['All', ...Array.from(new Set(dishes.map(d => d.category)))].map(c => <button key={c} onClick={() => setCat(c)} className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-semibold ${cat === c ? 'bg-crimson text-white' : 'bg-coal border border-white/15'}`}>{c}</button>)}
      </div>
      <label className="text-sm text-neutral-300 mt-4 block">Max price: {inr(maxPrice)} <input type="range" min={100} max={1000} step={50} value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))} className="align-middle" /></label>
      {list.length === 0 ? <p className="text-neutral-400 py-16 text-center">No dishes match. Try clearing filters.</p> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mt-6">
          {list.map(d => (
            <article key={d.id} className="bg-coal rounded-2xl overflow-hidden border border-white/10 hover:border-gold/60 transition">
              <button onClick={() => setDetail(d)} className="block w-full text-left">
                <img src={d.image} alt={d.name} loading="lazy" className="h-44 w-full object-cover" />
              </button>
              <div className="p-4">
                <div className="flex gap-2">{d.bestseller && <span className="text-xs bg-gold text-black font-bold px-2 py-0.5 rounded-full">BESTSELLER</span>}
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${d.veg ? 'bg-green-700' : 'bg-red-800'}`}>{d.veg ? 'VEG' : 'NON-VEG'}</span>
                {d.spice > 0 && <span className="text-xs">{'🌶️'.repeat(d.spice)}</span>}</div>
                <h3 className="font-semibold mt-2">{d.name}</h3><p className="text-sm text-neutral-400 line-clamp-2">{d.description}</p>
                <div className="flex justify-between items-center mt-3"><span className="text-gold font-bold">{inr(d.price)}</span>
                  {d.soldOut ? <span className="text-red-400 text-sm font-semibold">Sold out</span> : qtyOf(d.id) === 0
                    ? <button onClick={() => add(d)} className="bg-crimson px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-red-700">Add to Cart</button>
                    : <span className="flex items-center gap-2"><button aria-label="Decrease" onClick={() => setQty(d.id, qtyOf(d.id) - 1)} className="bg-white/10 w-8 h-8 rounded-full">−</button>{qtyOf(d.id)}<button aria-label="Increase" onClick={() => add(d)} className="bg-crimson w-8 h-8 rounded-full">+</button></span>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {detail && <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-4" role="dialog" aria-modal="true">
        <div className="bg-coal rounded-3xl max-w-md w-full overflow-hidden">
          <img src={detail.image} alt={detail.name} className="h-56 w-full object-cover" />
          <div className="p-5"><h3 className="text-xl font-bold">{detail.name}</h3><p className="text-neutral-300 mt-2">{detail.description}</p>
            <p className="text-gold font-bold text-lg mt-3">{inr(detail.price)}</p>
            <div className="flex gap-3 mt-4"><button onClick={() => { add(detail); setDetail(null); }} className="flex-1 bg-crimson py-3 rounded-full font-semibold">Add to Cart</button>
            <button onClick={() => setDetail(null)} className="flex-1 border border-white/25 py-3 rounded-full">Close</button></div>
          </div>
        </div>
      </div>}
      <Link href="/cart" className="fixed bottom-5 right-5 bg-gold text-black font-bold px-6 py-3 rounded-full shadow-xl">View Cart →</Link>
    </div>
  );
}
export default function MenuPage() { return <Suspense fallback={<p className="p-10">Loading menu…</p>}><MenuInner /></Suspense>; }
