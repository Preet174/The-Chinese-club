import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const out: any = { urlHost: url ? new URL(url).host : null, anonPrefix: anon.slice(0,15), anonLen: anon.length };
  try {
    const r = await fetch(url + '/rest/v1/dishes?select=id,name&limit=3', { headers: { apikey: anon, Authorization: 'Bearer ' + anon } });
    out.status = r.status; out.body = (await r.text()).slice(0, 300);
  } catch (e: any) { out.error = String(e?.message || e); out.cause = String(e?.cause?.code || e?.cause?.message || ''); }
  return NextResponse.json(out);
}
