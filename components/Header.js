'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from '../lib/useSession';
import { getSupabase } from '../lib/supabase';

export default function Header() {
  const session = useSession();
  const path = usePathname();
  const link = (href, label) => (
    <Link href={href} className={path === href ? 'active' : ''}>{label}</Link>
  );
  return (
    <header className="top">
      <div className="wrap bar">
        <Link href="/" className="brand">
          <svg width="36" height="36" viewBox="0 0 72 72" role="img" aria-label="شعار بيتي">
            <rect width="72" height="72" rx="20" fill="#0F3D3E" />
            <path d="M18 38 L36 22 L54 38 V54 H18 Z" fill="none" stroke="#FAF7F2" strokeWidth="3" strokeLinejoin="round" />
            <path d="M31 54 V43 a5 5 0 0 1 10 0 V54" fill="none" stroke="#FAF7F2" strokeWidth="3" />
            <circle cx="50" cy="20" r="4" fill="#C9A66B" />
          </svg>
          بيتي
        </Link>
        <nav>
          {link('/', 'المتجر')}
          {link('/devices', 'أجهزتي')}
          {link('/account', 'حسابي')}
        </nav>
        {session === undefined ? null : session ? (
          <button className="btn ghost small" onClick={() => getSupabase()?.auth.signOut()}>تسجيل الخروج</button>
        ) : (
          <Link href="/login" className="btn small">تسجيل الدخول</Link>
        )}
      </div>
    </header>
  );
}
