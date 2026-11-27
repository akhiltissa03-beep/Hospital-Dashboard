import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY, SUPPORT_EMAIL, SUPPORT_PHONE, SUPPORT_PHONE_DISPLAY } from "@/lib/company";

export const metadata: Metadata = {
  title: "Terms & Conditions | LifeLine",
  description: "How LifeLine works, what the information means, and how to use it safely.",
};

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. What LifeLine is",
    body: [
      `${COMPANY.name} is a public information service. It shows the number of beds, equipment, blood units and antivenom that hospitals and blood banks in the Nagpur district report as available. It is not a hospital, an ambulance service or a booking system.`,
    ],
  },
  {
    title: "2. Not medical advice, and not a guarantee",
    body: [
      "Availability can change within minutes. A bed or unit shown as available may already be taken. Always call the hospital and confirm before you travel.",
      "In an emergency, call 108 first. Do not wait for this website. Nothing on this site is medical advice or a substitute for professional medical care.",
    ],
  },
  {
    title: "3. Where the numbers come from",
    body: [
      "The counts are entered by staff of the registered hospitals and blood banks. LifeLine does not count beds itself and does not check every entry.",
      "Each count shows when it was last updated. A count that has not been updated for several hours is marked “Not updated” and “Call to confirm”. Treat old numbers as unconfirmed.",
    ],
  },
  {
    title: "4. Hospitals and blood banks",
    body: [
      "If you register a facility, you confirm that you are authorised to do so and that the details you give are true.",
      "You agree to keep your counts accurate and up to date, to protect your login details, and never to enter patient names or any patient information. Only aggregate numbers may be entered.",
      "We may remove or hide a facility that gives false information, is not kept up to date, or misuses the service.",
    ],
  },
  {
    title: "5. Using the website and app",
    body: [
      "You may use LifeLine free of charge to find healthcare resources. You agree not to misuse it: for example, by trying to break into the system, overloading it with automated requests, entering false data, or copying it to mislead others.",
    ],
  },
  {
    title: "6. Your information",
    body: [
      "Visitors do not need an account. Your location is used in your own browser or phone to sort hospitals by distance and is not saved on our servers. Your language choice is saved on your own device.",
      "For registered facilities we store the facility details (name, address, phone numbers, map position), the login email, a scrambled (hashed) password and the resource counts. We do not store any patient data.",
    ],
  },
  {
    title: "7. Other services",
    body: [
      "Directions open in Google Maps. Address search uses OpenStreetMap data. Those services have their own terms and privacy rules, and we are not responsible for them.",
    ],
  },
  {
    title: "8. Limits of responsibility",
    body: [
      `To the extent the law allows, ${COMPANY.name} and the people who run it are not responsible for any loss or harm that results from relying on the information shown, from a count being out of date or wrong, or from the service being unavailable.`,
    ],
  },
  {
    title: "9. Changes",
    body: [
      "We may update these terms from time to time. The date at the top shows when they last changed. Continuing to use LifeLine means you accept the current terms.",
    ],
  },
  {
    title: "10. Contact",
    body: [
      "Questions about these terms or a problem with a listing? Please contact our support team.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-grow px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 transition hover:text-teal-800"
      >
        <ArrowLeft aria-hidden className="size-4" />
        LifeLine
      </Link>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">Terms &amp; Conditions</h1>
      <p className="mt-2 text-sm text-slate-500">Last updated: November 2026</p>

      <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        This is a plain-language draft. Please have it reviewed by a lawyer before you rely on it as your legal terms.
      </p>

      <div className="mt-8 space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="text-lg font-bold text-slate-900">{s.title}</h2>
            <div className="mt-2 space-y-2 text-sm leading-relaxed text-slate-600">
              {s.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}

        <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-6 text-sm">
          {SUPPORT_EMAIL && (
            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-teal-700 hover:underline">
              {SUPPORT_EMAIL}
            </a>
          )}
          {SUPPORT_PHONE && (
            <a href={`tel:${SUPPORT_PHONE}`} className="font-semibold text-teal-700 hover:underline">
              {SUPPORT_PHONE_DISPLAY}
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
