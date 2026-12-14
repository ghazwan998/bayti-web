'use client';
import { useEffect, useState } from 'react';
import { getSupabase } from './supabase';

// undefined = loading, null = signed out, object = signed in
export function useSession() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) { setSession(null); return; }
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}
