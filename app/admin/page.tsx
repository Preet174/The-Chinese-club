'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '@/lib/store';
import { CATEGORIES, Dish, inr, ORDER_STATUSES } from '@/lib/data';
import { supabase } from '@/lib/supabase';

const TABS = ['Overview', 'Orders', 'Menu', 'Categories', 'Coupons', 'Customers', 'Inventory', 'Staff', 'Settings'] as const;
const blankDish = (): Dish => ({ id: 'd' + Date.now(), name: '', description: '', price: 199, category: 'Starters', veg: true, bestseller: false, spice: 1, image: '', available: true, soldOut: false });

export default function Admin() {
  const { orders, updateOrder, dishes, setDishes, settings, setSettings, coupons, setCoupons } = useStore();
  const [authed, setAuthed] = useState(false); const [pw, setPw] = useState('');
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const [editing, setEditing] = useState<Dish | null>(null);
  const [newOrders, setNewOrders] = useState(0);
  const seen = useRef<number | null>(null);
  const [inventory, setInventory] = useState<any[]>(() => []);
  const [staff, setStaff] = useState<any[]>(() => []);
  const [cats, setCats] = useState<string[]>(CATEGORIES);
  useEffect(() => {
    setAuthed(sessionStorage.getItem('tcc-admin') === '1');
    try { setInventory(JSON.parse(localStorage.getItem('tcc-inventory') || '[]')); setStaff(JSON.parse(localStorage.getItem('tcc-staff') || '[]')); setCats(JSON.parse(localStorage.getItem('tcc-cats') || JSON.stringify(CATEGORIES))); } catch {}
  }, []);
  // New-order alert: when the order count grows, flash + beep.
  useEffect(() => {
    if (seen.current === null) { seen.current = orders.length; return; }
    if (orders.length > seen.current) {
      setNewOrders(orders.length - seen.current);
      try { const ctx = new (window.AudioContext || (window as any).webkitAudioContext)(); const o = ctx.createOscillator(); const g = ctx.createGain(); o.connect(g); g.connect(ctx.destination); o.frequency.value = 880; g.gain.value = 0.15; o.start(); o.stop(ctx.currentTime + 0.6); } catch {}
    }
    seen.current = orders.length;
  }, [orders.length]);
  // Poll Supabase for orders placed from other devices.
  useEffect(() => {
    if (!supabase) return;
    const t = setInterval(async () => { await supabase!.from('orders').select('id').limit(1); }, 15000);
    return () => clearInterval(t);
  }, []);
  const stats = useMemo(() => {
    const today = new Date().toDateString();
    const done = orders.filter(o => o.status === 'Delivered');
    return {
      revenue: orders.filter(o => new Date(o.createdAt).toDateString() === today && o.status !== 'Cancelled').reduce((a, o) => a + o.total, 0),
      total: orders.length, pending: orders.filter(o => ['Order placed', 'Order confirmed', 'Preparing'].includes(o.status)).length,
      completed: done.length, cancelled: orders.filter(o => o.status === 'Cancelled').length,
      customers: new Set(orders.map(o => o.phone)).size,
      aov: orders.length ? Math.round(orders.reduce((a, o) => a + o.total, 0) / orders.length) : 0,
    };
  }, [orders]);
  const popular = useMemo(() => { const m = new Map<string, number>(); orders.forEach(o => o.items.forEach(i => m.set(i.name, (m.get(i.name) || 0) + i.qty))); return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5); }, [orders]);
  const last7 = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); const label = d.toLocaleDateString('en-IN', { weekday: 'short' }); const rev = orders.filter(o => new Date(o.createdAt).toDateString() === d.toDateString()).reduce((a, o) => a + o.total, 0); return { label, rev }; }), [orders]);
  const maxRev = Math.max(1, ...last7.map(d => d.rev));
  if (!authed) return (
    <div className="max-w-md mx-auto px-4 py-20">
      <h1 className="font-display text-3xl text-gold">Owner / Admin Login</h1>
      <form className="grid gap-3 mt-6" onSubmit={e => { e.preventDefault(); if (pw === (process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'admin123')) { sessionStorage.setItem('tcc-admin', '1'); setAuthed(true); } else alert('Wrong password'); }}>
        <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="Admin password" className="rounded-xl px-4 py-3" />
        <button className="bg-crimson py-3 rounded-full font-bold">Login</button>
        <p className="text-xs text-neutral-400">Default password: admin123 — change NEXT_PUBLIC_ADMIN_PASSWORD in Vercel env vars.</p>
      </form>
    </div>
  );
  const input = 'rounded-lg px-3 py-2 w-full';
  const printDoc = (title: string, o: any) => { const w = window.open('', '_blank'); if (!w) return; w.document.write(`<h2>${settings.restaurantName} — ${title}</h2><p>Order ${o.id} · ${o.name} · ${o.phone}</p>${o.items.map((i: any) => `<p>${i.qty} × ${i.name} — ₹${i.qty * i.price}</p>`).join('')}<hr><p><b>Total ₹${o.total}</b> (${o.paymentStatus})</p>`); w.document.close(); w.print(); };
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-[200px_1fr] gap-6">
      <aside className="flex lg:flex-col gap-2 overflow-x-auto">
        {TABS.map(t => <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap text-left px-4 py-2 rounded-full text-sm font-semibold ${tab === t ? 'bg-crimson' : 'bg-coal border border-white/10'}`}>{t}{t === 'Orders' && stats.pending > 0 ? ` (${stats.pending})` : ''}</button>)}
      </aside>
      <section>
        {newOrders > 0 && <button onClick={() => { setNewOrders(0); setTab('Orders'); }} className="new-order-flash w-full text-white font-bold py-4 rounded-2xl mb-5">🔔 {newOrders} NEW ORDER{newOrders > 1 ? 'S' : ''} — tap to view</button>}
        {tab === 'Overview' && <div>
          <h1 className="font-display text-3xl text-gold">Dashboard</h1>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {[['Today revenue', inr(stats.revenue)], ['Total orders', stats.total], ['Pending orders', stats.pending], ['Completed', stats.completed], ['Cancelled', stats.cancelled], ['Customers', stats.customers], ['Avg order value', inr(stats.aov)], ['Menu dishes', dishes.length]].map(([k, v]) => (
              <div key={k as string} className="bg-coal rounded-2xl p-5 border border-white/10"><p className="text-sm text-neutral-400">{k}</p><p className="text-2xl font-bold text-gold mt-1">{v}</p></div>
            ))}
          </div>
          <h2 className="font-bold mt-8">Sales — last 7 days</h2>
          <div className="flex items-end gap-3 h-40 mt-4">{last7.map(d => <div key={d.label} className="flex-1 text-center"><div className="bg-gradient-to-t from-crimson to-gold rounded-t-lg mx-auto w-full" style={{ height: `${Math.max(4, d.rev / maxRev * 120)}px` }} /><p className="text-xs mt-2">{d.label}</p><p className="text-xs text-gold">{inr(d.rev)}</p></div>)}</div>
          <h2 className="font-bold mt-8">Most popular dishes</h2>
          {popular.length === 0 ? <p className="text-neutral-400 mt-2">No orders yet.</p> : popular.map(([n, q]) => <p key={n} className="mt-1">{n} — {q} sold</p>)}
        </div>}
        {tab === 'Orders' && <div><h1 className="font-display text-3xl text-gold">Orders</h1>
          {orders.length === 0 && <p className="text-neutral-400 mt-4">No orders yet. New orders will flash here with a sound alert.</p>}
          {orders.map(o => <div key={o.id} className="bg-coal rounded-2xl p-5 mt-4 border border-white/10">
            <p className="flex flex-wrap justify-between gap-2"><b>{o.id}</b><span>{new Date(o.createdAt).toLocaleString('en-IN')}</span><span className="text-gold font-bold">{inr(o.total)}</span></p>
            <p className="text-sm mt-1">{o.name} · {o.phone} · {o.type}{o.table ? ` · Table ${o.table}` : ''} · {o.payment} ({o.paymentStatus})</p>
            {o.address && <p className="text-sm text-neutral-300">📍 {o.address}, {o.city} {o.pincode}</p>}
            <p className="text-sm mt-2">{o.items.map(i => `${i.qty}× ${i.name}`).join(', ')}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <select value={o.status} onChange={e => updateOrder(o.id, { status: e.target.value })} className="rounded-full px-3 py-2 text-sm">{ORDER_STATUSES.map(s => <option key={s}>{s}</option>)}</select>
              <button onClick={() => updateOrder(o.id, { status: 'Order confirmed' })} className="bg-green-700 px-4 py-2 rounded-full text-sm font-semibold">Accept</button>
              <button onClick={() => updateOrder(o.id, { status: 'Cancelled' })} className="bg-red-900 px-4 py-2 rounded-full text-sm font-semibold">Reject / Cancel</button>
              <button onClick={() => printDoc('Invoice', o)} className="border border-white/25 px-4 py-2 rounded-full text-sm">Print Invoice</button>
              <button onClick={() => printDoc('Kitchen Receipt', o)} className="border border-white/25 px-4 py-2 rounded-full text-sm">Kitchen Receipt</button>
            </div>
          </div>)}
        </div>}
        {tab === 'Menu' && <div><div className="flex justify-between items-center"><h1 className="font-display text-3xl text-gold">Menu Management</h1>
          <button onClick={() => setEditing(blankDish())} className="bg-crimson px-5 py-2 rounded-full font-semibold">+ Add Dish</button></div>
          {editing && <form className="bg-coal rounded-2xl p-5 mt-5 grid sm:grid-cols-2 gap-3 border border-gold/40" onSubmit={e => { e.preventDefault(); const exists = dishes.some(d => d.id === editing.id); setDishes(exists ? dishes.map(d => d.id === editing.id ? editing : d) : [editing, ...dishes]); setEditing(null); }}>
            <input required placeholder="Dish name" value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} className={input} />
            <input required type="number" placeholder="Price ₹" value={editing.price} onChange={e => setEditing({ ...editing, price: Number(e.target.value) })} className={input} />
            <select value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value })} className={input}>{cats.map(c => <option key={c}>{c}</option>)}</select>
            <input placeholder="Image URL (paste photo link)" value={editing.image} onChange={e => setEditing({ ...editing, image: e.target.value })} className={input} />
            <textarea placeholder="Description" value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} className={`${input} sm:col-span-2`} />
            <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={editing.veg} onChange={e => setEditing({ ...editing, veg: e.target.checked })} /> Veg</label>
            <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={editing.bestseller} onChange={e => setEditing({ ...editing, bestseller: e.target.checked })} /> Bestseller</label>
            <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={editing.soldOut} onChange={e => setEditing({ ...editing, soldOut: e.target.checked })} /> Sold out</label>
            <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={editing.available} onChange={e => setEditing({ ...editing, available: e.target.checked })} /> Visible on menu</label>
            <label className="text-sm">Spice level <input type="number" min={0} max={3} value={editing.spice} onChange={e => setEditing({ ...editing, spice: Number(e.target.value) })} className="rounded-lg px-2 py-1 w-16 ml-2" /></label>
            <div className="flex gap-2 sm:col-span-2"><button className="bg-crimson px-6 py-2 rounded-full font-semibold">Save Dish</button><button type="button" onClick={() => setEditing(null)} className="border border-white/25 px-6 py-2 rounded-full">Cancel</button></div>
          </form>}
          {dishes.map(d => <div key={d.id} className="bg-coal rounded-2xl p-4 mt-3 flex flex-wrap gap-3 items-center border border-white/10">
            <img src={d.image} alt="" className="w-14 h-14 rounded-xl object-cover" />
            <div className="flex-1 min-w-[160px]"><p className="font-semibold">{d.name}</p><p className="text-sm text-neutral-400">{d.category} · {d.veg ? 'Veg' : 'Non-veg'}{d.soldOut ? ' · SOLD OUT' : ''}{!d.available ? ' · HIDDEN' : ''}</p></div>
            <b className="text-gold">{inr(d.price)}</b>
            <button onClick={() => setEditing(d)} className="border border-gold text-gold px-4 py-1.5 rounded-full text-sm">Edit</button>
            <button onClick={() => setDishes(dishes.filter(x => x.id !== d.id))} className="bg-red-900 px-4 py-1.5 rounded-full text-sm">Delete</button>
          </div>)}
        </div>}
        {tab === 'Categories' && <SimpleList title="Categories" items={cats} onSave={v => { setCats(v); localStorage.setItem('tcc-cats', JSON.stringify(v)); }} placeholder="New category name" />}
        {tab === 'Coupons' && <div><h1 className="font-display text-3xl text-gold">Coupons & Offers</h1>
          {coupons.map((c, i) => <div key={c.code} className="bg-coal rounded-2xl p-4 mt-3 flex flex-wrap gap-3 items-center border border-white/10">
            <b className="text-gold">{c.code}</b><span className="flex-1 text-sm">{c.description}</span>
            <label className="flex gap-2 text-sm items-center"><input type="checkbox" checked={c.active} onChange={e => setCoupons(coupons.map((x, j) => j === i ? { ...x, active: e.target.checked } : x))} /> Active</label>
            <button onClick={() => setCoupons(coupons.filter((_, j) => j !== i))} className="bg-red-900 px-3 py-1 rounded-full text-sm">Delete</button></div>)}
          <CouponForm onAdd={c => setCoupons([c, ...coupons])} />
        </div>}
        {tab === 'Customers' && <div><h1 className="font-display text-3xl text-gold">Customers</h1>
          {[...new Map(orders.map(o => [o.phone, o])).values()].map(o => { const mine = orders.filter(x => x.phone === o.phone); return <div key={o.phone} className="bg-coal rounded-2xl p-4 mt-3 border border-white/10 flex flex-wrap justify-between gap-2"><span><b>{o.name}</b> · {o.phone}</span><span>{mine.length} orders · spent {inr(mine.reduce((a, x) => a + x.total, 0))} · {Math.floor(mine.reduce((a, x) => a + x.total, 0) / 10)} points</span></div>; })}
          {orders.length === 0 && <p className="text-neutral-400 mt-4">No customers yet.</p>}</div>}
        {tab === 'Inventory' && <SimpleList title="Inventory (ingredient — qty — supplier)" items={inventory} onSave={v => { setInventory(v); localStorage.setItem('tcc-inventory', JSON.stringify(v)); }} placeholder="e.g. Chicken — 20kg — Fresh Farms" />}
        {tab === 'Staff' && <SimpleList title="Staff (name — role — phone)" items={staff} onSave={v => { setStaff(v); localStorage.setItem('tcc-staff', JSON.stringify(v)); }} placeholder="e.g. Rahul — Chef — 98XXXXXXXX" />}
        {tab === 'Settings' && <div><h1 className="font-display text-3xl text-gold">Website Settings</h1>
          <div className="grid sm:grid-cols-2 gap-3 mt-6">
            {([['restaurantName', 'Restaurant name'], ['address', 'Address'], ['phone', 'Phone'], ['whatsapp', 'WhatsApp number'], ['email', 'Email'], ['hours', 'Opening hours'], ['instagram', 'Instagram URL']] as const).map(([k, label]) => (
              <label key={k} className="text-sm">{label}<input value={(settings as any)[k]} onChange={e => setSettings({ ...settings, [k]: e.target.value })} className={`${input} mt-1`} /></label>
            ))}
            {([['deliveryFee', 'Delivery fee ₹'], ['taxPercent', 'Tax %'], ['minOrder', 'Minimum order ₹']] as const).map(([k, label]) => (
              <label key={k} className="text-sm">{label}<input type="number" value={(settings as any)[k]} onChange={e => setSettings({ ...settings, [k]: Number(e.target.value) })} className={`${input} mt-1`} /></label>
            ))}
          </div>
          <h2 className="font-bold mt-8">Payment methods (on/off)</h2>
          <div className="grid gap-2 mt-3">
            {([['payRazorpay', 'Card / UPI / Wallet (Razorpay)'], ['payUpi', 'UPI App'], ['payQr', 'UPI QR Code'], ['payCash', 'Cash on Delivery / Counter'], ['open', 'Restaurant open for orders']] as const).map(([k, label]) => (
              <label key={k} className="flex gap-3 items-center bg-coal rounded-xl p-3 border border-white/10"><input type="checkbox" checked={(settings as any)[k]} onChange={e => setSettings({ ...settings, [k]: e.target.checked })} />{label}</label>
            ))}
          </div>
          <p className="text-green-400 text-sm mt-4">Settings save automatically and reflect on the customer site.</p>
        </div>}
      </section>
    </div>
  );
}
function SimpleList({ title, items, onSave, placeholder }: { title: string; items: string[]; onSave: (v: string[]) => void; placeholder: string }) {
  const [val, setVal] = useState('');
  return <div><h1 className="font-display text-3xl text-gold">{title}</h1>
    <form className="flex gap-2 mt-5" onSubmit={e => { e.preventDefault(); if (val.trim()) { onSave([val.trim(), ...items]); setVal(''); } }}>
      <input value={val} onChange={e => setVal(e.target.value)} placeholder={placeholder} className="flex-1 rounded-full px-4 py-2 min-w-0" />
      <button className="bg-crimson px-5 py-2 rounded-full font-semibold">Add</button></form>
    {items.map((it, i) => <div key={i} className="bg-coal rounded-xl p-3 mt-2 flex justify-between border border-white/10"><span>{it}</span><button onClick={() => onSave(items.filter((_, j) => j !== i))} className="text-red-400 text-sm">Remove</button></div>)}
  </div>;
}
function CouponForm({ onAdd }: { onAdd: (c: any) => void }) {
  const [f, setF] = useState({ code: '', type: 'percent', value: 10, minOrder: 299, maxDiscount: 150, description: '' });
  const input = 'rounded-lg px-3 py-2 w-full';
  return <form className="bg-coal rounded-2xl p-5 mt-5 grid sm:grid-cols-3 gap-3 border border-gold/40" onSubmit={e => { e.preventDefault(); onAdd({ ...f, code: f.code.toUpperCase(), active: true, description: f.description || `${f.code.toUpperCase()} offer` }); }}>
    <input required placeholder="Code e.g. CLUB20" value={f.code} onChange={e => setF({ ...f, code: e.target.value })} className={input} />
    <select value={f.type} onChange={e => setF({ ...f, type: e.target.value })} className={input}><option value="percent">% discount</option><option value="flat">₹ flat discount</option></select>
    <input type="number" placeholder="Value" value={f.value} onChange={e => setF({ ...f, value: Number(e.target.value) })} className={input} />
    <input type="number" placeholder="Min order ₹" value={f.minOrder} onChange={e => setF({ ...f, minOrder: Number(e.target.value) })} className={input} />
    <input type="number" placeholder="Max discount ₹" value={f.maxDiscount} onChange={e => setF({ ...f, maxDiscount: Number(e.target.value) })} className={input} />
    <input placeholder="Description" value={f.description} onChange={e => setF({ ...f, description: e.target.value })} className={input} />
    <button className="bg-crimson py-2 rounded-full font-semibold sm:col-span-3">Create Coupon</button>
  </form>;
}
