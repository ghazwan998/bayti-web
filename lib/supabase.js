import { createClient } from '@supabase/supabase-js';

let client = null;

// Returns null when the environment variables are missing, so pages can show a setup message.
export function getSupabase() {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  client = createClient(url, key);
  return client;
}

export function fmtPrice(v) {
  const n = Math.round(Number(v) || 0);
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function warrantyStatus(warranties) {
  if (!warranties || warranties.length === 0) return { label: 'بدون ضمان', cls: '' };
  const end = new Date(warranties[0].end_date + 'T23:59:59');
  const days = Math.floor((end - new Date()) / 86400000);
  if (days < 0) return { label: 'منتهي', cls: 'bad' };
  if (days <= 30) return { label: 'ينتهي قريباً', cls: 'warn' };
  return { label: 'ساري', cls: 'ok' };
}
