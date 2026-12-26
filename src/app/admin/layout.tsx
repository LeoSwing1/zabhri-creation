import Link from 'next/link';
import type { Metadata } from 'next';
import { supabaseServer } from '@/lib/supabase-server';
import { dbConfigured } from '@/lib/queries';
import SignOut from '@/components/admin/SignOut';

export const metadata: Metadata = { title: 'Admin', robots: { index: false } };

const TABS = [
  { href: '/admin', label: 'Orders' },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/stock', label: 'Stock' },
  { href: '/admin/coupons', label: 'Codes' },
  { href: '/admin/settings', label: 'Settings' },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let email: string | null = null;
  if (dbConfigured()) {
    const sb = await supabaseServer();
    const { data } = await sb.auth.getUser();
    email = data.user?.email ?? null;
  }

  return (
    <div className="min-h-screen bg-paper">
      {email && (
        <div className="border-b border-marble-lo bg-night text-white">
          <div className="shell flex min-h-[62px] flex-wrap items-center gap-6 py-2">
            <Link href="/admin" className="mr-auto font-serif text-[19px] tracking-[0.04em]">
              Zabhri Creations <span className="text-gold">· Admin</span>
            </Link>
            <nav className="flex gap-5 text-[15px]">
              {TABS.map((t) => (
                <Link key={t.href} href={t.href} className="text-[#D7DBEA] hover:text-gold-lite">
                  {t.label}
                </Link>
              ))}
              <Link href="/" className="text-[#D7DBEA] hover:text-gold-lite">Site</Link>
            </nav>
            <SignOut email={email} />
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
