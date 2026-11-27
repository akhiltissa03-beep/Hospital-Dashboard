"use client";

import { adminSignOut, apiFetch } from "@/lib/api";
import { mapsSearchUrl } from "@/lib/links";
import { Check, ExternalLink, Mail, MapPin, Phone, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PublicHospital, ReviewStatus } from "@/lib/api-types";
import { FACILITY_TYPE_LABEL } from "@/lib/facility";
import { inputCls } from "../hospital/ui";
import AdminHeader from "./AdminHeader";

type Filter = ReviewStatus | "ALL";

const BADGE: Record<ReviewStatus, { label: string; cls: string }> = {
  PENDING: { label: "Pending review", cls: "border-amber-300 bg-amber-100 text-amber-900" },
  VERIFIED: { label: "Verified", cls: "border-emerald-300 bg-emerald-100 text-emerald-800" },
  REJECTED: { label: "Rejected", cls: "border-rose-300 bg-rose-100 text-rose-800" },
};

type Counts = Record<ReviewStatus, number>;
const PAGE = 20;

export default function AdminPanel({
  initial,
  initialCounts,
  initialHasMore,
}: {
  initial: PublicHospital[];
  initialCounts: Counts;
  initialHasMore: boolean;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("PENDING");
  const [hospitals, setHospitals] = useState(initial);
  const [counts, setCounts] = useState(initialCounts);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  // wait until the admin pauses typing
  useEffect(() => {
    const id = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(id);
  }, [search]);

  /** Load a page from the server. offset 0 replaces the list, otherwise it is added to the end. */
  const fetchPage = useCallback(
    async (offset: number) => {
      setLoading(true);
      try {
        const p = new URLSearchParams({ limit: String(PAGE), offset: String(offset) });
        if (filter !== "ALL") p.set("status", filter);
        if (query) p.set("q", query);
        const res = await apiFetch(`/api/admin/list?${p}`);
        if (res.status === 401) return router.push("/admin/login");
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Could not load");
        setHospitals((prev) => (offset === 0 ? json.hospitals : [...prev, ...json.hospitals]));
        setHasMore(json.hasMore);
        setCounts(json.counts);
        setError("");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load");
      } finally {
        setLoading(false);
      }
    },
    [filter, query, router],
  );

  // First load comes from the server page; later filter or search changes reload the list
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = setTimeout(() => fetchPage(0), 0);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, query]);

  const shown = hospitals;

  const review = async (id: string, status: "VERIFIED" | "REJECTED") => {
    setBusyId(id);
    setError("");
    try {
      const res = await apiFetch("/api/admin/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, note }),
      });
      const json = await res.json();
      if (res.status === 401) return router.push("/admin/login");
      if (!res.ok) throw new Error(json.error ?? "Could not save");
      setRejecting(null);
      setNote("");
      await fetchPage(0);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusyId(null);
    }
  };

  const logout = async () => {
    adminSignOut();
    router.push("/admin/login");
    router.refresh();
  };

  const tabs: { key: Filter; label: string; n: number }[] = [
    { key: "PENDING", label: "Pending", n: counts.PENDING },
    { key: "VERIFIED", label: "Verified", n: counts.VERIFIED },
    { key: "REJECTED", label: "Rejected", n: counts.REJECTED },
    { key: "ALL", label: "All", n: counts.PENDING + counts.VERIFIED + counts.REJECTED },
  ];

  return (
    <>
      <AdminHeader
        right={
          <button
            onClick={logout}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Log out
          </button>
        }
      />

      <main className="mx-auto w-full max-w-5xl flex-grow px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Registration review</h1>
        <p className="mt-1 text-sm text-slate-500">
          Check each registration number and phone before approving. Approved hospitals get the Verified badge.
        </p>

        <div className="mt-6 flex flex-wrap gap-2" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={filter === t.key}
              onClick={() => setFilter(t.key)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                filter === t.key
                  ? "bg-teal-700 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {t.label} <span className="ms-1 opacity-80">{t.n}</span>
            </button>
          ))}
        </div>

        <div className="relative mt-4">
          <Search aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by hospital name, registration number, email or phone"
            aria-label="Search registrations"
            maxLength={80}
            className={`${inputCls} ps-10`}
          />
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}

        <div className="mt-6 space-y-4">
          {shown.length === 0 && (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Nothing here.
            </p>
          )}

          {shown.map((h) => {
            const b = BADGE[h.status];
            const busy = busyId === h.id;
            return (
              <article key={h.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                      {FACILITY_TYPE_LABEL[h.type]}
                    </p>
                    <h2 className="mt-0.5 text-lg font-bold text-slate-900">{h.name}</h2>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-bold ${b.cls}`}>{b.label}</span>
                </div>

                <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Registration number</dt>
                    <dd className="font-mono font-bold text-slate-900">{h.registrationNo}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Registered on</dt>
                    <dd className="text-slate-800" suppressHydrationWarning>
                      {new Date(h.createdAt).toLocaleString()}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold text-slate-500">Address</dt>
                    <dd className="flex items-start gap-1.5 text-slate-800">
                      <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-slate-400" />
                      {h.address}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Phone</dt>
                    <dd className="flex flex-wrap gap-x-3 text-slate-800">
                      <a href={`tel:${h.phone}`} className="inline-flex items-center gap-1.5 hover:text-teal-700">
                        <Phone aria-hidden className="size-3.5" />
                        {h.phone}
                      </a>
                      {h.altPhone && (
                        <a href={`tel:${h.altPhone}`} className="hover:text-teal-700">
                          {h.altPhone}
                        </a>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Login email</dt>
                    <dd>
                      <a href={`mailto:${h.email}`} className="inline-flex items-center gap-1.5 text-slate-800 hover:text-teal-700">
                        <Mail aria-hidden className="size-3.5" />
                        {h.email}
                      </a>
                    </dd>
                  </div>
                </dl>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
                  <a
                    href={mapsSearchUrl({ lat: h.lat, lng: h.lng })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:underline"
                  >
                    <ExternalLink aria-hidden className="size-3.5" />
                    Check location on Google Maps
                  </a>
                  <span className="text-slate-500">{h.inventory.length} resources listed</span>
                  {h.status === "VERIFIED" && h.verifiedAt && (
                    <span className="text-slate-500" suppressHydrationWarning>
                      Verified {new Date(h.verifiedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {h.status === "REJECTED" && h.statusNote && (
                  <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    Reason given: {h.statusNote}
                  </p>
                )}

                {/* Actions */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                  {rejecting === h.id ? (
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-800">
                        Reason (the hospital will see this)
                        <input
                          autoFocus
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="e.g. Registration number could not be verified"
                          className={`${inputCls} mt-1`}
                        />
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          disabled={busy}
                          onClick={() => review(h.id, "REJECTED")}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                        >
                          <X aria-hidden className="size-4" /> Confirm reject
                        </button>
                        <button
                          onClick={() => {
                            setRejecting(null);
                            setNote("");
                          }}
                          className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {h.status !== "VERIFIED" && (
                        <button
                          disabled={busy}
                          onClick={() => review(h.id, "VERIFIED")}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
                        >
                          <Check aria-hidden className="size-4" /> Approve
                        </button>
                      )}
                      {h.status !== "REJECTED" && (
                        <button
                          disabled={busy}
                          onClick={() => {
                            setRejecting(h.id);
                            setNote("");
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
                        >
                          <X aria-hidden className="size-4" /> {h.status === "VERIFIED" ? "Revoke" : "Reject"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                onClick={() => fetchPage(hospitals.length)}
                disabled={loading}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60"
              >
                {loading ? "Loading…" : "Load more"}
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
