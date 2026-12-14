'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getSupabase } from '../../lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const [signup, setSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  async function submit(e) {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) { setMsg({ err: true, t: 'لم يتم ربط الموقع بقاعدة البيانات بعد.' }); return; }
    setBusy(true); setMsg(null);
    try {
      if (signup) {
        const { data, error } = await sb.auth.signUp({ email: email.trim(), password: pass, options: { data: { full_name: name.trim() } } });
        if (error) throw error;
        if (!data.session) setMsg({ t: 'تم إنشاء الحساب. تحقق من بريدك لتأكيده ثم سجّل الدخول.' });
        else router.push('/devices');
      } else {
        const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password: pass });
        if (error) throw error;
        router.push('/devices');
      }
    } catch (err) {
      setMsg({ err: true, t: err?.message || 'تعذر الاتصال. حاول مرة أخرى.' });
    }
    setBusy(false);
  }

  return (
    <>
      <h1>{signup ? 'إنشاء حساب' : 'تسجيل الدخول'}</h1>
      <form className="stack" onSubmit={submit}>
        {signup && (
          <label>الاسم الكامل<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
        )}
        <label>البريد الإلكتروني<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>كلمة المرور<input type="password" minLength={6} value={pass} onChange={(e) => setPass(e.target.value)} required /></label>
        {msg && <div className={'msg' + (msg.err ? ' err' : '')}>{msg.t}</div>}
        <button className="btn" disabled={busy}>{busy ? '...' : signup ? 'إنشاء حساب' : 'دخول'}</button>
        <button type="button" className="btn ghost" onClick={() => { setSignup(!signup); setMsg(null); }}>
          {signup ? 'لدي حساب؟ سجّل الدخول' : 'ليس لدي حساب؟ أنشئ حساباً'}
        </button>
      </form>
    </>
  );
}
