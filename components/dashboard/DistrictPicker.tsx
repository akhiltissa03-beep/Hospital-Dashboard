"use client";

import { ChevronDown, ExternalLink, MapPin, Navigation, Search } from "lucide-react";
import { GEOCODE_URL, mapsSearchUrl } from "@/lib/links";
import { useEffect, useRef, useState } from "react";
import { NAGPUR_AREAS, type Place } from "@/lib/nagpurAreas";
import { useI18n } from "../I18nProvider";

interface Props {
  place: Place | null;
  onPick: (p: Place | null) => void;
  onUseMyLocation: () => void;
  /** Small text-only trigger for the phone header. */
  tag?: boolean;
}

interface Found extends Place {
  detail: string;
}

/**
 * The district pill. Opens a panel to search any Nagpur area or address, pick a popular area,
 * use the current location, or open Google Maps.
 * Address search uses OpenStreetMap (Nominatim): the typed text is sent to that service.
 */
export default function DistrictPicker({ place, onPick, onUseMyLocation, tag = false }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Found[]>([]);
  const [searching, setSearching] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  const searchable = q.trim().length >= 3;

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Debounced address search (OpenStreetMap), limited to the Nagpur area
  useEffect(() => {
    const text = q.trim();
    if (text.length < 3 || !GEOCODE_URL) return;
    const ctrl = new AbortController();
    const id = setTimeout(async () => {
      setSearching(true);
      try {
        const url =
          GEOCODE_URL + "?format=jsonv2&limit=6&countrycodes=in" +
          "&viewbox=78.85,21.35,79.35,20.9&bounded=1&q=" +
          encodeURIComponent(`${text} Nagpur`);
        const res = await fetch(url, { signal: ctrl.signal });
        const json: { display_name: string; lat: string; lon: string }[] = await res.json();
        setResults(
          json.map((r) => {
            const parts = r.display_name.split(",").map((s) => s.trim());
            return {
              name: parts.slice(0, 2).join(", "),
              detail: parts.slice(2, 5).join(", "),
              lat: Number(r.lat),
              lng: Number(r.lon),
            };
          }),
        );
      } catch {
        if (!ctrl.signal.aborted) setResults([]);
      } finally {
        if (!ctrl.signal.aborted) setSearching(false);
      }
    }, 500);
    return () => {
      clearTimeout(id);
      ctrl.abort();
    };
  }, [q]);

  const choose = (p: Place | null) => {
    onPick(p);
    setOpen(false);
    setQ("");
  };

  const mapsUrl = place ? mapsSearchUrl({ lat: place.lat, lng: place.lng }) : mapsSearchUrl("Nagpur");

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={
          tag
            ? "flex max-w-full items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-slate-800"
            : "flex max-w-full items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
        }
      >
        <MapPin aria-hidden className="size-4 shrink-0 text-teal-600" />
        <span className="truncate">{place?.name ?? t("district")}</span>
        <ChevronDown aria-hidden className={`size-4 shrink-0 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t("chooseArea")}
          className="absolute start-0 top-full z-50 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
        >
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">{t("chooseArea")}</p>

          {/* Address search */}
          <label className="relative block">
            <Search aria-hidden className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                if (e.target.value.trim().length < 3) setResults([]);
              }}
              placeholder={t("searchAddress")}
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pe-3 ps-9 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </label>

          {searchable && (
            <ul className="mt-2 max-h-52 space-y-1 overflow-y-auto" aria-live="polite">
              {searching && <li className="px-2 py-2 text-xs text-slate-500">{t("searching")}</li>}
              {!searching && results.length === 0 && (
                <li className="px-2 py-2 text-xs text-slate-500">{t("noPlaces")}</li>
              )}
              {results.map((r) => (
                <li key={`${r.lat},${r.lng},${r.name}`}>
                  <button
                    type="button"
                    onClick={() => choose({ name: r.name, lat: r.lat, lng: r.lng })}
                    className="flex w-full items-start gap-2 rounded-lg px-2 py-2 text-start text-sm transition hover:bg-teal-50"
                  >
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-teal-600" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-slate-800">{r.name}</span>
                      {r.detail && <span className="block truncate text-xs text-slate-500">{r.detail}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Popular areas */}
          {!searchable && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">{t("popularAreas")}</p>
              <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
                {NAGPUR_AREAS.map((a) => (
                  <button
                    key={a.name}
                    type="button"
                    onClick={() => choose(a)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      place?.name === a.name
                        ? "bg-teal-700 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800"
                    }`}
                  >
                    {a.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => {
                onUseMyLocation();
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Navigation aria-hidden className="size-4 text-rose-500" />
              {t("useMyLocation")}
            </button>
            {place && (
              <button
                type="button"
                onClick={() => choose(null)}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <MapPin aria-hidden className="size-4 text-teal-600" />
                {t("wholeDistrict")}
              </button>
            )}
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              <ExternalLink aria-hidden className="size-4 text-slate-500" />
              {t("openGoogleMaps")}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
