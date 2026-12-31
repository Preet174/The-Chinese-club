import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
// Null when env vars are not set yet -> the site falls back to local sample data.
export const supabase = url && anon ? createClient(url, anon) : null;
export const supabaseConfigured = Boolean(supabase);
