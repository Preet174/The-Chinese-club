'use client';
import { useStore } from '@/lib/store';
import { inr } from '@/lib/data';
export default function Offers(){const{coupons}=useStore();return <div className="max-w-5xl mx-auto px-4 py-10"><h1 className="font-display text-4xl text-gold">Offers & Promotions</h1>
<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">{coupons.filter(c=>c.active).map(c=><div key={c.code} className="bg-gradient-to-br from-red-950 to-coal border border-gold/50 rounded-3xl p-6"><p className="font-display text-2xl text-gold">{c.code}</p><p className="mt-2 text-neutral-200">{c.description}</p><p className="text-sm text-neutral-400 mt-2">Minimum order {inr(c.minOrder)}</p><button onClick={()=>navigator.clipboard?.writeText(c.code)} className="mt-4 bg-crimson px-4 py-2 rounded-full text-sm font-semibold">Copy Code</button></div>)}</div>
<p className="text-sm text-neutral-400 mt-6">Manage offers in Admin → Coupons.</p></div>;}
