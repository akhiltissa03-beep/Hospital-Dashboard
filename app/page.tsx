import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import Dashboard from "@/components/Dashboard";
import { I18nProvider } from "@/components/I18nProvider";
import { loadAvailabilityOnServer } from "@/lib/api";
import { DEFAULT_LANG, LANG_COOKIE, isLang, loadMessages } from "@/lib/i18n";

async function LiveDashboard() {
  await connection(); // data depends on the current time, so render per request

  // The visitor's saved language (set by the selector) decides what the first paint looks like.
  const saved = (await cookies()).get(LANG_COOKIE)?.value;
  const lang = isLang(saved) ? saved : DEFAULT_LANG;

  // The first paint comes from the LifeLine backend (an empty list if it is down); the page then keeps itself fresh.
  const [initial, messages] = await Promise.all([loadAvailabilityOnServer(), loadMessages(lang)]);

  return (
    <I18nProvider initialLang={lang} initialMessages={messages}>
      <Dashboard initial={initial} initialAt={new Date().toISOString()} />
    </I18nProvider>
  );
}

export default function Home() {
  return (
    <main className="flex-1">
      <Suspense
        fallback={<p className="p-8 text-center text-zinc-500">Loading live availability…</p>}
      >
        <LiveDashboard />
      </Suspense>
    </main>
  );
}
