import LoginForm from '@/components/admin/LoginForm';
import { dbConfigured } from '@/lib/queries';

export default function AdminLoginPage() {
  if (!dbConfigured()) {
    return (
      <section className="shell max-w-[560px] py-24">
        <h1 className="text-[28px]">Admin is not set up yet</h1>
        <p className="mt-4 text-ink-soft">
          The admin turns on once Supabase is connected. The steps are in the README:
          run schema.sql, then add your keys to .env.local.
        </p>
      </section>
    );
  }
  return <LoginForm />;
}
