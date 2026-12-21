import { getSettings, dbConfigured } from '@/lib/queries';
import SettingsForm from '@/components/admin/SettingsForm';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  if (!dbConfigured()) {
    return (
      <section className="shell max-w-[620px] py-24">
        <h1 className="text-[28px]">Database connect nahi hai</h1>
        <p className="mt-4 text-ink-soft">
          Abhi shipping aur WhatsApp number <code className="bg-marble px-1.5 py-0.5">.env.local</code> se
          aa rahe hain. Supabase connect karne ke baad yahan se badal sakenge.
        </p>
      </section>
    );
  }
  const settings = await getSettings();
  return <SettingsForm settings={settings} />;
}
