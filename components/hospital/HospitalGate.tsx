"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getHospital } from "@/lib/api";
import type { PublicHospital } from "@/lib/api-types";
import Portal from "./Portal";

/**
 * The portal needs a logged-in hospital. The login now lives in the backend, so the check happens in the browser:
 * ask the backend who is logged in (quietly using the refresh cookie after a reload), then show the portal, or
 * go to the login page.
 */
export default function HospitalGate() {
  const router = useRouter();
  const [state, setState] = useState<{ hospital: PublicHospital; at: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    getHospital()
      .then((hospital) => {
        if (!alive) return;
        if (!hospital) router.replace("/hospital/login");
        else setState({ hospital, at: Date.now() });
      })
      .catch(() => alive && setError("Cannot reach the LifeLine server. Check your connection and reload."));
    return () => {
      alive = false;
    };
  }, [router]);

  if (error) return <p role="alert" className="p-10 text-center text-rose-600">{error}</p>;
  if (!state) return <p className="p-10 text-center text-slate-500">Loading your portal…</p>;
  return <Portal initial={state.hospital} serverNow={state.at} />;
}
