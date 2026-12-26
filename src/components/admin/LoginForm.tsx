'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { startRouteSplash } from '@/lib/routeSplash';
import { Suspense, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase-browser';

function Form() {
  const router = useRouter();
  const next = useSearchParams().get('next') ?? '/admin';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email, password });
    if (error) {
      setError('Email ya password galat hai.');
      setBusy(false);
      return;
    }
        startRouteSplash();
        router.push(next);
    router.refresh();
  }

  return (
    <section className="grid min-h-screen place-items-center bg-night px-4">
      <form onSubmit={submit} className="w-full max-w-[400px] bg-paper p-9">
        <h1 className="font-serif text-[26px]">Admin login</h1>
        <p className="mt-1.5 font-deva text-[14px] text-mor">श्री श्याम शरणम्</p>

        <label className="mt-7 block">
          <span className="label">Email</span>
          <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        </label>
        <label className="mt-4 block">
          <span className="label">Password</span>
          <input className="field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>

        {error && (
          <p role="alert" className="mt-4 border-l-[3px] border-kesari bg-kesari/5 py-2 pl-3 text-[14px]">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn btn-dark mt-6 w-full">
          {busy ? 'Ruk jaiye…' : 'Login'}
        </button>
      </form>
    </section>
  );
}

export default function LoginForm() {
  return (
    <Suspense fallback={null}>
      <Form />
    </Suspense>
  );
}
