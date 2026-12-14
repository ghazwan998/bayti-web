'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getSupabase } from '../../lib/supabase';
import { useSession } from '../../lib/useSession';

export default function AccountPage() {
  const session = useSession();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!session) return;
    getSupabase()?.from('profiles').select('full_name,role').eq('id', session.user.id).maybeSingle()
      .then(({ data }) => setProfile(data));
  }, [session]);

  if (session === undefined) return <p className="muted" style={{ marginTop: 28 }}>جارٍ التحميل...</p>;
  if (!session) {
    return (
      <>
        <h1>حسابي</h1>
        <Link href="/login" className="btn">تسجيل الدخول</Link>
      </>
    );
  }
  return (
    <>
      <h1>حسابي</h1>
      <div className="card" style={{ maxWidth: 480 }}>
        <div className="kv"><span>الاسم</span><span>{profile?.full_name || '—'}</span></div>
        <div className="kv"><span>البريد</span><span>{session.user.email}</span></div>
        <div className="kv"><span>نوع الحساب</span><span>{profile?.role === 'admin' ? 'مدير' : profile?.role === 'support' ? 'دعم' : 'عميل'}</span></div>
        <button className="btn ghost" style={{ marginTop: 16 }} onClick={() => getSupabase()?.auth.signOut()}>تسجيل الخروج</button>
      </div>
    </>
  );
}
