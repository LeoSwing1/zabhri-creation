'use client';

import { useRouter } from 'next/navigation';
import { startRouteSplash } from '@/lib/routeSplash';
import { supabaseBrowser } from '@/lib/supabase-browser';

export default function SignOut({ email }: { email: string }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-3 text-[13.5px] text-[#9EA7C2]">
      <span className="max-[620px]:hidden">{email}</span>
      <button
        type="button"
        onClick={async () => {
          await supabaseBrowser().auth.signOut();
          startRouteSplash();
        router.push('/admin/login');
          router.refresh();
        }}
        className="border border-white/25 px-3 py-1.5 text-white hover:border-gold hover:text-gold-lite"
      >
        Sign out
      </button>
    </div>
  );
}
