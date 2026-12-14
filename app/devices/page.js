'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { getSupabase, warrantyStatus } from '../../lib/supabase';
import { useSession } from '../../lib/useSession';

const empty = { name: '', model: '', serial: '', purchase: '', warrantyEnd: '' };

export default function DevicesPage() {
  const session = useSession();
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(empty);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const sb = getSupabase();
    if (!sb) return;
    const { data, error } = await sb
      .from('devices')
      .select('id,name,model,serial_number,purchase_date,warranties(end_date,status)')
      .order('created_at', { ascending: false });
    if (error) setMsg({ err: true, t: 'تعذر تحميل أجهزتك.' });
    setItems(data || []);
  }, []);

  useEffect(() => { if (session) load(); }, [session, load]);

  async function add(e) {
    e.preventDefault();
    const sb = getSupabase();
    setBusy(true); setMsg(null);
    const start = form.purchase || new Date().toISOString().slice(0, 10);
    if (form.warrantyEnd && form.warrantyEnd < start) {
      setMsg({ err: true, t: 'تاريخ انتهاء الضمان يجب أن يكون بعد تاريخ الشراء.' });
      setBusy(false); return;
    }
    const { data, error } = await sb.from('devices').insert({
      user_id: session.user.id,
      source: 'manual',
      name: form.name.trim(),
      model: form.model.trim() || null,
      serial_number: form.serial.trim() || null,
      purchase_date: form.purchase || null,
    }).select('id').single();
    if (error) { setMsg({ err: true, t: 'تعذر حفظ الجهاز.' }); setBusy(false); return; }
    if (form.warrantyEnd) {
      const w = await sb.from('warranties').insert({
        device_id: data.id, start_date: start, end_date: form.warrantyEnd, is_manual: true, issuer: 'يدوي',
      });
      if (w.error) setMsg({ err: true, t: 'تم حفظ الجهاز لكن تعذر حفظ الضمان.' });
    }
    setForm(empty); setOpen(false); setBusy(false);
    load();
  }

  if (session === undefined) return <p className="muted" style={{ marginTop: 28 }}>جارٍ التحميل...</p>;
  if (!session) {
    return (
      <>
        <h1>أجهزتي</h1>
        <p className="muted">سجّل الدخول لترى أجهزتك وضماناتها.</p>
        <Link href="/login" className="btn">تسجيل الدخول</Link>
      </>
    );
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1>أجهزتي</h1>
        <button className="btn small" onClick={() => setOpen(!open)}>{open ? 'إلغاء' : 'إضافة جهاز قديم'}</button>
      </div>
      {open && (
        <form className="stack card" onSubmit={add} style={{ maxWidth: 520 }}>
          <label>اسم الجهاز<input value={form.name} onChange={set('name')} required /></label>
          <label>الموديل<input value={form.model} onChange={set('model')} /></label>
          <label>الرقم التسلسلي<input value={form.serial} onChange={set('serial')} /></label>
          <label>تاريخ الشراء<input type="date" value={form.purchase} onChange={set('purchase')} /></label>
          <label>تاريخ انتهاء الضمان (اختياري)<input type="date" value={form.warrantyEnd} onChange={set('warrantyEnd')} /></label>
          <button className="btn" disabled={busy}>{busy ? '...' : 'حفظ الجهاز'}</button>
        </form>
      )}
      {msg && <div className={'msg' + (msg.err ? ' err' : '')}>{msg.t}</div>}
      {items === null && <p className="muted">جارٍ التحميل...</p>}
      {items && items.length === 0 && <p className="muted">لا توجد أجهزة بعد. أضف جهازاً قديماً، أو اشترِ من المتجر لتُضاف أجهزتك تلقائياً.</p>}
      <div className="grid">
        {(items || []).map((d) => {
          const st = warrantyStatus(d.warranties);
          return (
            <div className="card" key={d.id}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <strong>{d.name}</strong>
                <span className={'chip ' + st.cls}>{st.label}</span>
              </div>
              {d.model && <div className="muted">{d.model}</div>}
              {d.serial_number && <div className="muted" style={{ fontSize: 13 }}>الرقم التسلسلي: {d.serial_number}</div>}
              {d.warranties?.[0] && <div className="muted" style={{ fontSize: 13 }}>ينتهي الضمان: {d.warranties[0].end_date}</div>}
            </div>
          );
        })}
      </div>
    </>
  );
}
