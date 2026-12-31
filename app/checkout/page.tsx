'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { inr, Order } from '@/lib/data';

declare global { interface Window { Razorpay?: any } }
const loadRazorpay = () => new Promise<boolean>(resolve => {
  if (window.Razorpay) return resolve(true);
  const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => resolve(true); s.onerror = () => resolve(false); document.body.appendChild(s);
});

export default function Checkout() {
  const { cart, cartTotal, clearCart, placeOrder, settings, coupons } = useStore();
  const router = useRouter();
  const [type, setType] = useState<'delivery' | 'takeaway' | 'dine-in'>('delivery');
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', city: '', pincode: '', table: '' });
  const [payment, setPayment] = useState('cash'); const [couponCode, setCouponCode] = useState(''); const [discount, setDiscount] = useState(0);
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const deliveryFee = type === 'delivery' ? settings.deliveryFee : 0;
  const tax = Math.round((cartTotal - discount) * settings.taxPercent / 100);
  const total = Math.max(0, cartTotal - discount + deliveryFee + tax);
  const upiId = process.env.NEXT_PUBLIC_UPI_ID || '';
  const upiLink = upiId ? `upi://pay?pa=${upiId}&pn=THE%20CHINESE%20CLUB&am=${total}&cu=INR` : '';
  const payments = [
    settings.payRazorpay && ['razorpay', 'Card / UPI / Wallet (Razorpay)'],
    settings.payUpi && ['upi', 'UPI App'],
    settings.payQr && ['qr', 'UPI QR Code'],
    settings.payCash && ['cash', type === 'delivery' ? 'Cash on Delivery' : 'Cash at Counter'],
  ].filter(Boolean) as [string, string][];
  const applyCoupon = () => {
    const c = coupons.find(x => x.code === couponCode.trim().toUpperCase() && x.active);
    if (!c) { setDiscount(0); setMsg('Coupon not valid.'); return; }
    if (cartTotal < c.minOrder) { setMsg(`This coupon needs a minimum order of ${inr(c.minOrder)}.`); return; }
    const d = c.type === 'percent' ? Math.min(cartTotal * c.value / 100, c.maxDiscount) : c.value;
    setDiscount(Math.round(d)); setMsg(`Coupon applied: −${inr(d)}`);
  };
  const finish = async (paymentStatus: string) => {
    const order: Order = { id: 'TCC' + Date.now().toString().slice(-8), createdAt: new Date().toISOString(), ...form, type, payment, paymentStatus, items: cart.map(l => ({ id: l.dish.id, name: l.dish.name, price: l.dish.price, qty: l.qty })), subtotal: cartTotal, discount, deliveryFee, total, status: 'Order placed', coupon: couponCode || undefined };
    await placeOrder(order); clearCart(); router.push(`/track-order?id=${order.id}`);
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg('');
    if (!cart.length) return setMsg('Your cart is empty.');
    if (form.phone.replace(/\D/g, '').length < 10) return setMsg('Enter a valid 10-digit phone number.');
    setBusy(true);
    try {
      if (payment === 'razorpay') {
        const res = await fetch('/api/razorpay/create-order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: total }) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Razorpay is not configured yet. Add keys in .env (see README) or choose Cash/UPI.');
        if (!(await loadRazorpay())) throw new Error('Could not load Razorpay checkout.');
        const rzp = new window.Razorpay({ key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, amount: data.amount, currency: 'INR', name: 'THE CHINESE CLUB', order_id: data.id, prefill: { name: form.name, contact: form.phone, email: form.email },
          handler: async (resp: any) => {
            const v = await fetch('/api/razorpay/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(resp) });
            const vd = await v.json(); if (vd.verified) finish('Paid (Razorpay)'); else { setMsg('Payment verification failed.'); setBusy(false); }
          }, modal: { ondismiss: () => setBusy(false) } });
        rzp.open(); return;
      }
      await finish(payment === 'cash' ? 'Pay on delivery/counter' : 'UPI — verify on confirmation');
    } catch (err: any) { setMsg(err.message); } finally { setBusy(false); }
  };
  const input = 'w-full rounded-xl px-4 py-3';
  return (
    <div className="max-w-5xl mx-auto px-4 py-10 grid md:grid-cols-[1fr_360px] gap-8">
      <form onSubmit={submit}>
        <h1 className="font-display text-4xl text-gold">Checkout</h1>
        <div className="flex gap-2 mt-6">{(['delivery', 'takeaway', 'dine-in'] as const).map(t => <button type="button" key={t} onClick={() => setType(t)} className={`px-4 py-2 rounded-full font-semibold capitalize ${type === t ? 'bg-crimson' : 'bg-coal border border-white/15'}`}>{t === 'dine-in' ? 'Dine-in' : t}</button>)}</div>
        <div className="grid sm:grid-cols-2 gap-3 mt-5">
          <input required placeholder="Full name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={input} />
          <input required placeholder="Phone number *" inputMode="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className={input} />
          {type === 'dine-in' && <input placeholder="Table number" value={form.table} onChange={e => setForm({ ...form, table: e.target.value })} className={input} />}
          {type === 'delivery' && <>
            <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={input} />
            <input required placeholder="Delivery address *" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className={`${input} sm:col-span-2`} />
            <input required placeholder="City *" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} className={input} />
            <input required placeholder="Postal code *" value={form.pincode} onChange={e => setForm({ ...form, pincode: e.target.value })} className={input} />
          </>}
        </div>
        <h2 className="text-xl font-bold mt-8">Payment</h2>
        <div className="grid gap-2 mt-3">
          {payments.map(([id, label]) => <label key={id} className={`flex gap-3 items-center bg-coal border rounded-2xl p-4 cursor-pointer ${payment === id ? 'border-gold' : 'border-white/10'}`}><input type="radio" name="pay" checked={payment === id} onChange={() => setPayment(id)} />{label}</label>)}
        </div>
        {(payment === 'qr' || payment === 'upi') && <div className="bg-coal rounded-2xl p-5 mt-4 text-center border border-gold/40">
          {upiId ? <><img alt="UPI QR code" className="mx-auto bg-white p-2 rounded-xl" width={200} height={200} src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`} />
            <p className="mt-3 text-sm">Scan & pay {inr(total)} to <b>{upiId}</b></p><a href={upiLink} className="text-gold underline text-sm">Open UPI app</a></>
          : <p className="text-amber-400 text-sm">Owner: add NEXT_PUBLIC_UPI_ID in env vars to show your QR here.</p>}
        </div>}
        {msg && <p className="text-amber-400 mt-4" role="alert">{msg}</p>}
        <button disabled={busy} className="w-full mt-6 bg-crimson hover:bg-red-700 transition py-4 rounded-full font-bold text-lg disabled:opacity-50">{busy ? 'Placing order…' : `Place Order · ${inr(total)}`}</button>
      </form>
      <aside className="bg-coal rounded-3xl p-5 border border-gold/30 h-fit">
        <h2 className="font-bold text-lg">Order Summary</h2>
        {cart.map(l => <p key={l.dish.id} className="flex justify-between text-sm mt-2"><span>{l.qty} × {l.dish.name}</span><span>{inr(l.qty * l.dish.price)}</span></p>)}
        <div className="flex gap-2 mt-4"><input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Coupon code" className="flex-1 rounded-xl px-3 py-2 min-w-0" /><button type="button" onClick={applyCoupon} className="bg-gold text-black font-semibold px-4 rounded-xl">Apply</button></div>
        <hr className="border-white/10 my-4" />
        <p className="flex justify-between text-sm"><span>Subtotal</span><span>{inr(cartTotal)}</span></p>
        <p className="flex justify-between text-sm"><span>Discount</span><span className="text-green-400">−{inr(discount)}</span></p>
        <p className="flex justify-between text-sm"><span>Delivery</span><span>{inr(deliveryFee)}</span></p>
        <p className="flex justify-between text-sm"><span>Tax ({settings.taxPercent}%)</span><span>{inr(tax)}</span></p>
        <p className="flex justify-between font-bold text-lg mt-3"><span>Total</span><span className="text-gold">{inr(total)}</span></p>
      </aside>
    </div>
  );
}
