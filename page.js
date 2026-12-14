'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getSupabase, fmtPrice } from '../lib/supabase';

export default function StorePage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    (async () => {
      const sb = getSupabase();
      if (!sb) { setError('لم يتم ربط الموقع بقاعدة البيانات بعد.'); setItems([]); return; }
      const { data, error } = await sb
        .from('products')
        .select('id,name_ar,model,price,discount_price,warranty_months')
        .eq('status', 'active')
        .order('created_at', { ascending: false });
      if (error) setError('تعذر تحميل المنتجات. حاول مرة أخرى.');
      setItems(data || []);
    })();
  }, []);

  const shown = (items || []).filter((p) =>
    (p.name_ar + ' ' + (p.model || '')).toLowerCase().includes(q.trim().toLowerCase())
  );

  return (
    <>
      <section style={{ padding: '36px 0 8px' }}>
        <h1 style={{ fontSize: 34, margin: 0 }}>كل ما يحتاجه بيتك، في مكان واحد</h1>
        <p className="muted">الأجهزة المنزلية، وضمانها، وسجل صيانتها في حسابك.</p>
        <label style={{ maxWidth: 420, marginTop: 16 }}>
          <span>ابحث عن جهاز</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="مثال: ثلاجة" />
        </label>
      </section>
      {error && <div className="msg err">{error}</div>}
      {items === null && <p className="muted">جارٍ التحميل...</p>}
      {items && !error && shown.length === 0 && <p className="muted">لا توجد منتجات مطابقة بعد.</p>}
      <div className="grid">
        {shown.map((p) => (
          <Link key={p.id} href={`/product/${p.id}`} className="card">
            <div className="ph">صورة المنتج</div>
            <div style={{ fontWeight: 700 }}>{p.name_ar}</div>
            {p.model && <div className="muted" style={{ fontSize: 13 }}>{p.model}</div>}
            <div style={{ marginTop: 8 }}>
              <span className="price">{fmtPrice(p.discount_price ?? p.price)} د.ع</span>
              {p.discount_price != null && <span className="old">{fmtPrice(p.price)}</span>}
            </div>
            <span className="chip" style={{ marginTop: 8 }}>ضمان {p.warranty_months} شهر</span>
          </Link>
        ))}
      </div>
    </>
  );
}
