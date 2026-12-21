import LoginForm from '@/components/admin/LoginForm';
import { dbConfigured } from '@/lib/queries';

export default function AdminLoginPage() {
  if (!dbConfigured()) {
    return (
      <section className="shell max-w-[560px] py-24">
        <h1 className="text-[28px]">Admin abhi set nahi hai</h1>
        <p className="mt-4 text-ink-soft">
          Supabase connect karne ke baad admin chalu ho jayega. README mein steps likhe hain:
          schema.sql chalayein, phir .env.local mein keys daalein.
        </p>
      </section>
    );
  }
  return <LoginForm />;
}
