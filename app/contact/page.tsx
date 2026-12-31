'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';
export default function Contact(){const{settings}=useStore();const[msg,setMsg]=useState('');const[form,setForm]=useState({name:'',phone:'',message:''});
const wa=process.env.NEXT_PUBLIC_WHATSAPP_NUMBER||settings.whatsapp;
const submit=async(e:React.FormEvent)=>{e.preventDefault();if(supabase)await supabase.from('contact_messages').insert(form);setMsg('Message sent. We will get back to you soon.');};
const input='w-full rounded-xl px-4 py-3';
return <div className="max-w-5xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-8"><div><h1 className="font-display text-4xl text-gold">Contact Us</h1>
<div className="mt-6 grid gap-3 text-neutral-200"><p>📍 {settings.address}</p><p>📞 {settings.phone}</p><p>✉️ {settings.email}</p><p>🕐 {settings.hours}</p>
{wa&&<a className="text-green-400 underline" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a>}
{settings.instagram&&<a className="text-gold underline" href={settings.instagram} target="_blank" rel="noreferrer">Instagram</a>}</div>
<iframe title="Restaurant location map" className="w-full h-64 rounded-3xl mt-6 border border-gold/30" loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`}/></div>
<form onSubmit={submit} className="grid gap-3 h-fit"><h2 className="text-xl font-bold">Send a message</h2>
<input required placeholder="Your name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className={input}/>
<input placeholder="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className={input}/>
<textarea required placeholder="Message" rows={5} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} className={input}/>
<button className="bg-crimson py-3 rounded-full font-bold">Send</button>{msg&&<p className="text-green-400">{msg}</p>}</form></div>;}
