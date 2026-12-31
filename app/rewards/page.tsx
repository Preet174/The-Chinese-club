'use client';
import Link from 'next/link';
const tiers=[['Silver','0–499 points','Birthday treat + member offers'],['Gold','500–1,499 points','Free starter on ₹999+ orders'],['Platinum','1,500+ points','Priority booking + chef specials']];
export default function Rewards(){return <div className="max-w-5xl mx-auto px-4 py-10"><h1 className="font-display text-4xl text-gold">Chinese Club Rewards</h1>
<p className="text-neutral-300 mt-3">Earn 1 point for every ₹10 spent. 100 points = ₹50 off. Birthday and referral rewards included.</p>
<div className="grid md:grid-cols-3 gap-5 mt-8">{tiers.map(([name,range,perk])=><div key={name} className="bg-gradient-to-br from-red-950 to-coal border border-gold/50 rounded-3xl p-6"><h2 className="font-display text-2xl text-gold">{name}</h2><p className="mt-2">{range}</p><p className="text-sm text-neutral-300 mt-2">{perk}</p></div>)}</div>
<Link href="/account" className="inline-block mt-8 bg-crimson px-7 py-3 rounded-full font-semibold">Check My Points</Link></div>;}
