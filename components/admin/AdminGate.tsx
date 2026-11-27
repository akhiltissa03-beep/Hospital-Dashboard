"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch, hasAdminToken } from "@/lib/api";
import type { PublicHospital, ReviewStatus } from "@/lib/api-types";
import AdminPanel from "./AdminPanel";

type Counts = Record<ReviewStatus, number>;

/** The review screen needs the admin login. It is checked in the browser by loading the first page of pending registrations. */
export default function AdminGate() {
  const router = useRouter();
  const [data, setData] = useState<{ hospitals: PublicHospital[]; counts: Counts; hasMore: boolean } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!hasAdminToken()) return router.replace("/admin/login");
      const res = await apiFetch("/api/admin/list?status=PENDING&limit=20&offset=0");
      if (!alive) return;
      if (res.status === 401) return router.replace("/admin/login");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not load");
      setData(json);
    })().catch((e) => alive && setError(e instanceof Error ? e.message : "Could not load"));
    return () => {
      alive = false;
    };
  }, [router]);

  if (error) return <p role="alert" className="p-10 text-center text-rose-600">{error}</p>;
  if (!data) return <p className="p-10 text-center text-slate-500">Loading…</p>;
  return <AdminPanel initial={data.hospitals} initialCounts={data.counts} initialHasMore={data.hasMore} />;
}
