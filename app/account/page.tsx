'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { inr } from '@/lib/data';
export default function Account(){const{orders}=useStore();const[user,setUser]=useState<any>(null);const[form,setForm]=useState({name:'',phone:'',address:''});
useEffect(()=>{try{setUser(JSON.parse(localStorage.getItem('tcc-user')||'null'));}catch{}},[]);
const login=(e:React.FormEvent)=>{e.preventDefault();localStorage.setItem('tcc-user',JSON.stringify(form));setUser(form);};
const myOrders=user?orders.filter(o=>o.phone===user.phone):[];
const points=myOrders.reduce((a,o)=>a+Math.floor(o.total/10),0);
const input='w-full rounded-xl px-4 py-3';
if(!user)return <div className="max-w-md mx-auto px-4 py-10"><h1 className="font-display text-4xl text-gold">Login / Sign Up</h1>
<p className="text-sm text-neutral-400 mt-2">Phone-based account. Enable Supabase Auth OTP for production login (see README).</p>
<form onSubmit={login} className="grid gap-3 mt-6"><input required placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className={input}/>
<input required placeholder="Phone number" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className={input}/>
<input placeholder="Saved address (optional)" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} className={input}/>
<button className="bg-crimson py-3 rounded-full font-bold">Continue</button></form></div>;
return <div className="max-w-4xl mx-auto px-4 py-10"><h1 className="font-display text-4xl text-gold">Namaste, {user.name}</h1>
<div className="grid sm:grid-cols-3 gap-4 mt-6">
<div className="bg-coal rounded-2xl p-5 border border-gold/30"><p className="text-sm text-neutral-400">Reward points</p><p className="text-3xl font-bold text-gold">{points}</p><Link href="/rewards" className="text-sm underline">View rewards</Link></div>
<div className="bg-coal rounded-2xl p-5 border border-white/10"><p className="text-sm text-neutral-400">Total orders</p><p className="text-3xl font-bold">{myOrders.length}</p></div>
<div className="bg-coal rounded-2xl p-5 border border-white/10"><p className="text-sm text-neutral-400">Saved address</p><p className="mt-1">{user.address||'Not saved yet'}</p></div></div>
<h2 className="text-xl font-bold mt-8">My Orders</h2>
{myOrders.length===0?<p className="text-neutral-400 mt-3">No orders yet with this phone number.</p>:myOrders.map(o=><div key={o.id} className="bg-coal rounded-2xl p-4 mt-3 flex justify-between border border-white/10"><span>{o.id} · {o.status}</span><b className="text-gold">{inr(o.total)}</b></div>)}
<button onClick={()=>{localStorage.removeItem('tcc-user');setUser(null);}} className="mt-8 border border-white/25 px-6 py-2 rounded-full">Logout</button></div>;}
