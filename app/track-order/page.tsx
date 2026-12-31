'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { inr, ORDER_STATUSES } from '@/lib/data';
function Inner() {
  const { orders, settings } = useStore();
  const params = useSearchParams();
  const [id, setId] = useState(params.get('id') || '');
  const order = orders.find(o => o.id.toLowerCase() === id.trim().toLowerCase()) || orders[0];
  const step = order ? Math.max(0, ORDER_STATUSES.indexOf(order.status)) : 0;
  return <div className="max-w-3xl mx-auto px-4 py-10">
    <h1 className="font-display text-4xl text-gold">Track Your Order</h1>
    <div className="flex gap-2 mt-6"><input value={id} onChange={e=>setId(e.target.value)} placeholder="Enter Order ID, e.g. TCC12345678" className="flex-1 rounded-full px-5 py-3 min-w-0" /></div>
    {!order ? <p className="text-neutral-400 py-14 text-center">No order found yet. Place an order first.</p> : <div className="bg-coal rounded-3xl p-6 mt-6 border border-gold/30">
      <p className="flex justify-between"><span>Order <b>{order.id}</b></span><span className="text-gold font-bold">{order.status}</span></p>
      <div className="flex mt-6">{ORDER_STATUSES.slice(0,5).map((s,i)=><div key={s} className="flex-1 text-center"><div className={`mx-auto w-8 h-8 rounded-full flex items-center justify-center font-bold ${i<=step?'bg-crimson':'bg-white/10'}`}>{i+1}</div><p className="text-[11px] mt-2 text-neutral-300">{s}</p></div>)}</div>
      <hr className="border-white/10 my-5"/>
      {order.items.map(i=><p key={i.id} className="flex justify-between text-sm mt-1"><span>{i.qty} × {i.name}</span><span>{inr(i.qty*i.price)}</span></p>)}
      <p className="flex justify-between font-bold mt-4"><span>Total ({order.paymentStatus})</span><span className="text-gold">{inr(order.total)}</span></p>
      <p className="text-sm text-neutral-400 mt-3">Estimated time: 30–45 minutes · {order.type}{order.table?` · Table ${order.table}`:''}</p>
      <p className="text-sm mt-2">Need help? Call {settings.phone}</p>
    </div>}
  </div>;
}
export default function Page(){return <Suspense fallback={<p className="p-10">Loading…</p>}><Inner/></Suspense>;}
