import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
export const dynamic = 'force-dynamic';
export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const out: any = { urlSet: Boolean(url), urlHost: url ? new URL(url).host : null, anonSet: Boolean(anon), anonPrefix: anon.slice(0, 15), anonLen: anon.length };
  if (url && anon) {
    try {
      const sb = createClient(url, anon);
      const { data, error, count } = await sb.from('dishes').select('id,name', { count: 'exact' }).limit(3);
      out.dishesCount = count; out.sample = data; out.error = error ? error.message : null;
    } catch (e: any) { out.error = String(e?.message || e); }
  }
  return NextResponse.json(out);
}
