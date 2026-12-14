'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getSupabase, fmtPrice } from '../../../lib/supabase';

export default function ProductPage() {
  const { id } = useParams();
  const [p, setP] = useState(undefined);

  useEffect(() => {
    (async () => {
      const sb = getSupabase();
      if (!sb) { setP(null); return; }
      const { data } = await sb.from('products').select('*').eq('id', id).maybeSingle();
      setP(data || null);
    })();
  }, [id]);

  if (p === undefined) return <p className="muted" style={{ marginTop: 28 }}>جارٍ التحميل...</p>;
  if (p === null) return <div className="msg err" style={{ marginTop: 28 }}>المنتج غير موجود.</div>;

  const rows = [
    ['الموديل', p.model],
    ['بلد المنشأ', p.origin_country],
    ['الوزن', p.weight_kg && `${p.weight_kg} كغم`],
    ['الأبعاد (عرض × ارتفاع × عمق)', p.width_cm && p.height_cm && p.depth_cm && `${p.width_cm} × ${p.height_cm} × ${p.depth_cm} سم`],
    ['استهلاك الطاقة', p.energy_watts && `${p.energy_watts} واط`],
    ['مدة الضمان', `${p.warranty_months} شهر`],
    ['التوفر', p.stock > 0 ? 'متوفر' : 'غير متوفر'],
  ].filter((r) => r[1]);

  return (
    <>
      <p style={{ marginTop: 20 }}><Link href="/" className="muted">← العودة إلى المتجر</Link></p>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
        <div className="ph" style={{ height: 320 }}>صورة المنتج</div>
        <div>
          <h1 style={{ marginTop: 0 }}>{p.name_ar}</h1>
          <div style={{ fontSize: 22 }}>
            <span className="price">{fmtPrice(p.discount_price ?? p.price)} د.ع</span>
            {p.discount_price != null && <span className="old">{fmtPrice(p.price)}</span>}
          </div>
          {p.description_ar && <p>{p.description_ar}</p>}
          <div style={{ marginTop: 12 }}>
            {rows.map(([k, v]) => (
              <div className="kv" key={k}><span>{k}</span><span>{v}</span></div>
            ))}
          </div>
          <div className="msg">الطلب والسلة قيد التجهيز وسيتوفران قريباً.</div>
        </div>
      </div>
    </>
  );
}
