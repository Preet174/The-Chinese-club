'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
export default function Reservations(){const[form,setForm]=useState({name:'',phone:'',date:'',time:'',guests:2});const[msg,setMsg]=useState('');
const submit=async(e:React.FormEvent)=>{e.preventDefault();if(supabase)await supabase.from('reservations').insert({customer_name:form.name,phone:form.phone,reservation_date:form.date,reservation_time:form.time,guests:form.guests});
const all=JSON.parse(localStorage.getItem('tcc-reservations')||'[]');localStorage.setItem('tcc-reservations',JSON.stringify([form,...all]));
setMsg(`Table requested for ${form.guests} guest(s) on ${form.date} at ${form.time}. We will confirm on ${form.phone}.`);};
const input='w-full rounded-xl px-4 py-3';
return <div className="max-w-2xl mx-auto px-4 py-10"><h1 className="font-display text-4xl text-gold">Reserve a Table</h1>
<form onSubmit={submit} className="grid sm:grid-cols-2 gap-3 mt-8">
<input required placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className={input}/>
<input required placeholder="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className={input}/>
<input required type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} className={input}/>
<input required type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} className={input}/>
<select value={form.guests} onChange={e=>setForm({...form,guests:Number(e.target.value)})} className={input}>{[1,2,3,4,5,6,8,10].map(n=><option key={n} value={n}>{n} guest{n>1?'s':''}</option>)}</select>
<button className="bg-crimson py-3 rounded-full font-bold sm:col-span-2">Request Reservation</button>
{msg&&<p className="text-green-400 sm:col-span-2" role="status">{msg}</p>}</form></div>;}
