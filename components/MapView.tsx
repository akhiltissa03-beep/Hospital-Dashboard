"use client";

import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { MAP_ATTRIBUTION_URL, MAP_TILE_URL, mapsDirectionsUrl } from "@/lib/links";
import "leaflet/dist/leaflet.css";
import type { FacilityResult } from "@/lib/types";
import { useI18n } from "./I18nProvider";
import { STATUS_KEY, STATUS_STYLE, bestStatus } from "./status";

export default function MapView({
  facilities,
  center,
}: {
  facilities: FacilityResult[];
  center: [number, number];
}) {
  const { t } = useI18n();
  return (
    <MapContainer
      center={center}
      zoom={11}
      scrollWheelZoom
      className="z-0 h-[65vh] min-h-80 w-full rounded-2xl border border-slate-200 shadow-sm dark:border-white/10"
    >
      {MAP_TILE_URL && (
        <TileLayer
          attribution={`&copy; <a href="${MAP_ATTRIBUTION_URL}">OpenStreetMap</a>`}
          url={MAP_TILE_URL}
        />
      )}
      {facilities.map((f) => {
        const s = STATUS_STYLE[bestStatus(f)];
        return (
          <CircleMarker
            key={f.id}
            center={[f.lat, f.lng]}
            radius={12}
            pathOptions={{ color: "#fff", weight: 3, fillColor: s.hex, fillOpacity: 1 }}
          >
            <Popup>
              <b>{f.name}</b>
              <br />
              {t(STATUS_KEY[bestStatus(f)])}
              <br />
              <a href={`tel:${f.phone}`}>{t("call")}</a> ·{" "}
              <a
                href={mapsDirectionsUrl({ destination: { lat: f.lat, lng: f.lng } })}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("navigate")}
              </a>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
