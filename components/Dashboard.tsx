"use client";

import { apiFetch } from "@/lib/api";
import { Search, Shield, Truck, Zap } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AvailabilityPage } from "@/lib/api-types";
import type { Place } from "@/lib/nagpurAreas";
import type { FacilityResult, ResourceType } from "@/lib/types";
import EmergencyRibbon from "./dashboard/EmergencyRibbon";
import FilterPanel, { type View } from "./dashboard/FilterPanel";
import ResultsFooter from "./dashboard/ResultsFooter";
import SearchBox from "./dashboard/SearchBox";
import Metrics from "./dashboard/Metrics";
import StatusLegend from "./dashboard/StatusLegend";
import TopBar from "./dashboard/TopBar";
import FacilityCard from "./FacilityCard";
import Footer from "./Footer";
import { useI18n } from "./I18nProvider";
import LocationPrompt from "./LocationPrompt";
import MobileFacilityCard from "./mobile/MobileFacilityCard";
import MobileHeader from "./mobile/MobileHeader";
import { MobileFilters, MobileHelplines, MobileLegend, MobileMetrics } from "./mobile/MobileSections";

// Leaflet touches `window`, so load it on the client only.
const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="h-[65vh] animate-pulse rounded-2xl bg-slate-200" />,
});

const ASKED_KEY = "ll_prompt_seen";
const DEFAULT_CENTER: [number, number] = [21.1458, 79.0882]; // Nagpur
const POLL_MS = 30_000;
const PAGE = 20;
const MAX_POLL = 200;
const NO_STATS = { facilities: 0, available: 0, low: 0, full: 0, stale: 0 };

type Coords = { lat: number; lng: number };

export default function Dashboard({
  initial,
  initialAt,
}: {
  initial: AvailabilityPage;
  initialAt: string;
}) {
  const { t } = useI18n();
  const [type, setType] = useState<ResourceType | "ALL">("ALL");
  const [group, setGroup] = useState("");
  const [view, setView] = useState<View>("list");
  const [coords, setCoords] = useState<Coords | null>(null);
  const [geoMsg, setGeoMsg] = useState("");
  const [place, setPlace] = useState<Place | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [facilities, setFacilities] = useState<FacilityResult[]>(initial.facilities);
  const [hasMore, setHasMore] = useState(initial.hasMore);
  const [total, setTotal] = useState(initial.total ?? initial.facilities.length);
  const [capped, setCapped] = useState(initial.totalCapped);
  const [stats, setStats] = useState(initial.summary ?? NO_STATS);
  const [loadingMore, setLoadingMore] = useState(false);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const loaded = useRef(initial.facilities.length);
  const [fetchedAt, setFetchedAt] = useState(initialAt);
  const [offline, setOffline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [now, setNow] = useState(() => new Date(initialAt).getTime());

  // Search box: wait until the visitor pauses typing before asking the server
  useEffect(() => {
    const id = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(id);
  }, [search]);

  const params = useCallback(
    (limit: number, offset: number) => {
      const p = new URLSearchParams({ limit: String(limit), offset: String(offset) });
      if (query) p.set("q", query);
      if (onlyAvailable) p.set("available", "1");
      if (type !== "ALL") p.set("type", type);
      if (type === "BLOOD" && group) p.set("subType", group);
      if (coords) {
        p.set("lat", String(coords.lat));
        p.set("lng", String(coords.lng));
      }
      return p;
    },
    [query, onlyAvailable, type, group, coords],
  );

  /** Reload from the top. `keep` = refresh as many hospitals as are already on screen (auto-sync). */
  const load = useCallback(
    async (keep: boolean) => {
      const limit = keep ? Math.min(Math.max(loaded.current, PAGE), MAX_POLL) : PAGE;
      try {
        const res = await apiFetch(`/api/availability?${params(limit, 0)}`);
        if (!res.ok) throw new Error(String(res.status));
        const json: AvailabilityPage & { generatedAt: string } = await res.json();
        loaded.current = json.facilities.length;
        setFacilities(json.facilities);
        setHasMore(json.hasMore);
        if (json.total !== null) {
          setTotal(json.total);
          setCapped(json.totalCapped);
        }
        if (json.summary) setStats(json.summary);
        setFetchedAt(json.generatedAt);
        setNow(Date.now());
        setOffline(false);
      } catch {
        setOffline(true); // keep showing last-known data
      }
    },
    [params],
  );

  const loadMore = useCallback(async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await apiFetch(`/api/availability?${params(PAGE, loaded.current)}`);
      if (!res.ok) throw new Error(String(res.status));
      const json: AvailabilityPage = await res.json();
      setFacilities((prev) => {
        const seen = new Set(prev.map((f) => f.id));
        const next = [...prev, ...json.facilities.filter((f) => !seen.has(f.id))];
        loaded.current = next.length;
        return next;
      });
      setHasMore(json.hasMore);
    } catch {
      setOffline(true);
    } finally {
      setLoadingMore(false);
    }
  }, [params, loadingMore]);

  // New search or filter: start again from the first page
  useEffect(() => {
    const first = setTimeout(() => load(false), 0);
    return () => clearTimeout(first);
  }, [load]);

  // Auto-sync every 30 s
  useEffect(() => {
    const id = setInterval(() => load(true), POLL_MS);
    return () => clearInterval(id);
  }, [load]);

  /** `silent` = use the location only if it was already allowed (no messages, no browser prompt). */
  const locate = (silent = false) => {
    if (!navigator.geolocation) return silent ? undefined : setGeoMsg(t("locUnsupported"));
    if (!silent) setGeoMsg(t("locating"));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoMsg(t("sortedByDistance"));
      },
      () => {
        if (!silent) setGeoMsg(t("locBlocked"));
      },
      { timeout: 8000 },
    );
  };

  // First visit: offer language + location once. The visitor can ignore it and just explore.
  useEffect(() => {
    const id = setTimeout(async () => {
      let asked = false;
      try {
        asked = localStorage.getItem(ASKED_KEY) === "1";
      } catch {
        // storage unavailable: treat as a first visit
      }
      if (!asked) return setShowPrompt(true);
      // Returning visitor: reuse the location only when the browser already allows it.
      try {
        const perm = await navigator.permissions?.query({ name: "geolocation" });
        if (perm?.state === "granted") locate(true);
      } catch {
        // Permissions API not available
      }
    }, 0);
    return () => clearTimeout(id);
    // Runs once on page load on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const answerPrompt = (allow: boolean) => {
    setShowPrompt(false);
    try {
      localStorage.setItem(ASKED_KEY, "1");
    } catch {
      // ignore
    }
    if (allow) locate();
  };

  /** Choose an area or address: results are sorted by distance from it. `null` = whole district. */
  const pickPlace = (p: Place | null) => {
    setPlace(p);
    if (p) {
      setCoords({ lat: p.lat, lng: p.lng });
      setGeoMsg(t("sortedByDistance"));
    } else {
      setCoords(null);
      setGeoMsg("");
    }
  };

  const useMyLocation = () => {
    setPlace(null);
    locate();
  };

  const shown = facilities;
  const metrics = { ...stats, facilities: total };

  return (
    <>
      {showPrompt && <LocationPrompt onAllow={() => answerPrompt(true)} onSkip={() => answerPrompt(false)} />}

      {/* Desktop and tablet layout (md and up) */}
      <div className="hidden font-[family-name:var(--font-jakarta)] md:contents">
      <TopBar offline={offline} place={place} onPickPlace={pickPlace} onUseMyLocation={useMyLocation} />
      <EmergencyRibbon />

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-grow px-4 py-8 sm:px-6 lg:px-8">
        <Metrics
          m={metrics}
          offline={offline}
          pollSeconds={POLL_MS / 1000}
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true);
            await load(true);
            setTimeout(() => setRefreshing(false), 500);
          }}
        />

        <div className="mb-4">
          <SearchBox value={search} onChange={setSearch} />
        </div>

        <FilterPanel
          type={type}
          setType={setType}
          group={group}
          setGroup={setGroup}
          onlyAvailable={onlyAvailable}
          setOnlyAvailable={setOnlyAvailable}
          view={view}
          setView={setView}
          onNearMe={() => locate()}
          geoMsg={geoMsg}
        />

        <StatusLegend fetchedAt={fetchedAt} offline={offline} pollSeconds={POLL_MS / 1000} />

        {/* Results */}
        {shown.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Search aria-hidden className="mx-auto size-9 text-slate-400" />
            <p className="mt-3 font-semibold text-slate-900">{t("noFacilities")}</p>
            <p className="mt-1 text-sm text-slate-500">{t("noFacilitiesHint")}</p>
          </div>
        ) : view === "map" ? (
          <MapView facilities={shown} center={coords ? [coords.lat, coords.lng] : DEFAULT_CENTER} />
        ) : (
          <section aria-label={t("monitoredFacilities")} className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
            {shown.map((f, i) => (
              <FacilityCard key={f.id} facility={f} now={now} index={i} origin={coords} />
            ))}
          </section>
        )}
        <ResultsFooter shown={shown.length} total={total} capped={capped} hasMore={hasMore} loading={loadingMore} onMore={loadMore} />

        {/* Emergency guidance */}
        <section aria-label={t("guideBadge")} className="mt-12 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-md bg-teal-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-teal-700">
                <Shield aria-hidden className="size-3.5" />
                <span>{t("guideBadge")}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 sm:text-xl">{t("guideTitle")}</h3>
              <p className="text-sm leading-relaxed text-slate-600">{t("guideBody")}</p>
            </div>
            <a
              href="tel:108"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 lg:w-auto"
            >
              <Truck aria-hidden className="size-4" />
              <span>{t("callAmbulance")}</span>
            </a>
          </div>
        </section>

        {/* Hospital sign-up */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-sm">
            <b>{t("areYouHospital")}</b> <span className="text-slate-500">{t("registerToShow")}</span>
          </p>
          <div className="flex gap-2">
            <Link
              href="/hospital/register"
              className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              {t("registerHospital")}
            </Link>
            <Link
              href="/hospital/login"
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold transition hover:bg-slate-100"
            >
              {t("logIn")}
            </Link>
          </div>
        </div>
      </main>
      </div>

      {/* Phone layout (below md), matching the phone design */}
      <div className="font-[family-name:var(--font-jakarta)] md:hidden">
        <div className="mx-auto max-w-lg">
          <MobileHeader offline={offline} place={place} onPickPlace={pickPlace} onUseMyLocation={useMyLocation} />

          <main id="main-content-mobile" className="space-y-4 px-4 py-3.5 pb-24">
            <MobileHelplines />
            <MobileMetrics
              facilities={metrics.facilities}
              available={metrics.available}
              low={metrics.low}
              fullStale={metrics.full + metrics.stale}
            />
            <SearchBox value={search} onChange={setSearch} compact />
            <MobileFilters
              type={type}
              setType={setType}
              group={group}
              setGroup={setGroup}
              onlyAvailable={onlyAvailable}
              setOnlyAvailable={setOnlyAvailable}
              view={view}
              setView={setView}
            />
            <MobileLegend fetchedAt={fetchedAt} offline={offline} />

            {shown.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <Search aria-hidden className="mx-auto size-8 text-slate-400" />
                <p className="mt-2 text-sm font-semibold text-slate-900">{t("noFacilities")}</p>
                <p className="mt-1 text-xs text-slate-500">{t("noFacilitiesHint")}</p>
              </div>
            ) : view === "map" ? (
              <MapView facilities={shown} center={coords ? [coords.lat, coords.lng] : DEFAULT_CENTER} />
            ) : (
              <section aria-label={t("monitoredFacilities")} className="space-y-4">
                {shown.map((f) => (
                  <MobileFacilityCard key={f.id} facility={f} now={now} origin={coords} />
                ))}
              </section>
            )}
            <ResultsFooter shown={shown.length} total={total} capped={capped} hasMore={hasMore} loading={loadingMore} onMore={loadMore} />

            <p className="pt-2 text-center text-xs font-medium text-slate-500">{t("sub")}</p>
          </main>
        </div>

        {/* Floating SOS button */}
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
          <a
            href="tel:108"
            className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-slate-700/60 bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-[0_12px_28px_-4px_rgba(13,148,136,0.28)] transition-transform hover:bg-black active:scale-95"
          >
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-rose-500" />
            </span>
            <Zap aria-hidden className="size-4 text-rose-400" />
            <span>{t("sosDial")}</span>
          </a>
        </div>
      </div>

      <Footer year={new Date(initialAt).getFullYear()} />
    </>
  );
}
