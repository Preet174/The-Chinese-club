'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Dish, Order, Settings, SAMPLE_DISHES, SAMPLE_COUPONS, DEFAULT_SETTINGS } from './data';
import { supabase } from './supabase';

export type CartLine = { dish: Dish; qty: number };
type Store = {
  cart: CartLine[]; add: (d: Dish) => void; setQty: (id: string, qty: number) => void; clearCart: () => void; cartCount: number; cartTotal: number;
  dishes: Dish[]; setDishes: (d: Dish[]) => void;
  orders: Order[]; placeOrder: (o: Order) => Promise<void>; updateOrder: (id: string, patch: Partial<Order>) => void;
  settings: Settings; setSettings: (s: Settings) => void;
  coupons: typeof SAMPLE_COUPONS; setCoupons: (c: typeof SAMPLE_COUPONS) => void;
};
const Ctx = createContext<Store | null>(null);
const load = <T,>(key: string, fallback: T): T => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } };
const save = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} };

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [dishes, setDishesState] = useState<Dish[]>(SAMPLE_DISHES);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [coupons, setCouponsState] = useState(SAMPLE_COUPONS);
  useEffect(() => {
    setCart(load('tcc-cart', [])); setDishesState(load('tcc-dishes', SAMPLE_DISHES));
    setOrders(load('tcc-orders', [])); setSettingsState(load('tcc-settings', DEFAULT_SETTINGS)); setCouponsState(load('tcc-coupons', SAMPLE_COUPONS));
    // If Supabase is configured, load the live menu from the database.
    if (supabase) supabase.from('dishes').select('*').eq('available', true).then(({ data }) => {
      if (data && data.length) setDishesState(data.map((r: any) => ({ id: String(r.id), name: r.name, description: r.description || '', price: Number(r.price), category: r.category, veg: r.veg, bestseller: r.bestseller, spice: r.spice_level || 0, image: r.image_url || '', available: r.available, soldOut: r.sold_out })));
    });
  }, []);
  const setDishes = (d: Dish[]) => { setDishesState(d); save('tcc-dishes', d); };
  const setSettings = (s: Settings) => { setSettingsState(s); save('tcc-settings', s); };
  const setCoupons = (c: typeof SAMPLE_COUPONS) => { setCouponsState(c); save('tcc-coupons', c); };
  const add = (dish: Dish) => setCart(prev => { const f = prev.find(l => l.dish.id === dish.id); const next = f ? prev.map(l => l.dish.id === dish.id ? { ...l, qty: l.qty + 1 } : l) : [...prev, { dish, qty: 1 }]; save('tcc-cart', next); return next; });
  const setQty = (id: string, qty: number) => setCart(prev => { const next = qty <= 0 ? prev.filter(l => l.dish.id !== id) : prev.map(l => l.dish.id === id ? { ...l, qty } : l); save('tcc-cart', next); return next; });
  const clearCart = () => { setCart([]); save('tcc-cart', []); };
  const placeOrder = async (o: Order) => {
    const next = [o, ...orders]; setOrders(next); save('tcc-orders', next);
    if (supabase) {
      const { data } = await supabase.from('orders').insert({ order_code: o.id, customer_name: o.name, phone: o.phone, email: o.email, address: o.address, city: o.city, pincode: o.pincode, order_type: o.type, table_no: o.table, payment_method: o.payment, payment_status: o.paymentStatus, subtotal: o.subtotal, discount: o.discount, delivery_fee: o.deliveryFee, total: o.total, status: o.status, coupon_code: o.coupon }).select('id').single();
      if (data) await supabase.from('order_items').insert(o.items.map(i => ({ order_id: data.id, dish_name: i.name, price: i.price, qty: i.qty })));
    }
  };
  const updateOrder = (id: string, patch: Partial<Order>) => setOrders(prev => { const next = prev.map(o => o.id === id ? { ...o, ...patch } : o); save('tcc-orders', next); return next; });
  const value: Store = { cart, add, setQty, clearCart, cartCount: cart.reduce((a, l) => a + l.qty, 0), cartTotal: cart.reduce((a, l) => a + l.qty * l.dish.price, 0), dishes, setDishes, orders, placeOrder, updateOrder, settings, setSettings, coupons, setCoupons };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error('useStore outside provider'); return s; };
