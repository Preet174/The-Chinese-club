'use client';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { inr } from '@/lib/data';
export default function Cart() {
  const { cart, setQty, cartTotal, settings } = useStore();
  if (!cart.length) return <div className="max-w-3xl mx-auto px-4 py-20 text-center"><h1 className="font-display text-4xl text-gold">Your cart is empty</h1><p className="text-neutral-400 mt-3">Add something delicious from the menu.</p><Link href="/menu" className="inline-block mt-6 bg-crimson px-7 py-3 rounded-full font-semibold">Browse Menu</Link></div>;
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="font-display text-4xl text-gold">Your Cart</h1>
      <div className="mt-6 grid gap-3">
        {cart.map(l => <div key={l.dish.id} className="bg-coal rounded-2xl p-4 flex gap-4 items-center border border-white/10">
          <img src={l.dish.image} alt={l.dish.name} className="w-16 h-16 rounded-xl object-cover" />
          <div className="flex-1 min-w-0"><p className="font-semibold truncate">{l.dish.name}</p><p className="text-gold">{inr(l.dish.price)}</p></div>
          <span className="flex items-center gap-2"><button aria-label="Decrease" onClick={() => setQty(l.dish.id, l.qty - 1)} className="bg-white/10 w-8 h-8 rounded-full">−</button>{l.qty}<button aria-label="Increase" onClick={() => setQty(l.dish.id, l.qty + 1)} className="bg-crimson w-8 h-8 rounded-full">+</button></span>
          <span className="font-bold w-20 text-right">{inr(l.dish.price * l.qty)}</span>
        </div>)}
      </div>
      <div className="bg-coal rounded-2xl p-5 mt-6 border border-gold/30 flex justify-between text-lg"><span>Subtotal</span><b className="text-gold">{inr(cartTotal)}</b></div>
      {cartTotal < settings.minOrder && <p className="text-amber-400 text-sm mt-3">Minimum order is {inr(settings.minOrder)} for delivery.</p>}
      <Link href="/checkout" className="block text-center mt-6 bg-crimson hover:bg-red-700 transition py-4 rounded-full font-bold text-lg">Proceed to Checkout</Link>
    </div>
  );
}
