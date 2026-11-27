"use client";

import { useState } from "react";
import type { FacilityType } from "@/lib/types";
import { getPosition } from "@/lib/geolocate";
import { FACILITY_TYPES, FACILITY_TYPE_LABEL } from "@/lib/facility";
import { Select } from "./Dropdown";
import { Field, inputCls } from "./ui";

export interface ProfileForm {
  name: string;
  type: FacilityType;
  registrationNo: string;
  address: string;
  phone: string;
  altPhone: string;
  lat: string;
  lng: string;
}

export const emptyProfile: ProfileForm = {
  name: "",
  type: "GOVT_HOSPITAL",
  registrationNo: "",
  address: "",
  phone: "",
  altPhone: "",
  lat: "",
  lng: "",
};

export default function ProfileFields({
  value,
  onChange,
}: {
  value: ProfileForm;
  onChange: (v: ProfileForm) => void;
}) {
  const [geoMsg, setGeoMsg] = useState("");
  const set = <K extends keyof ProfileForm>(k: K, v: ProfileForm[K]) => onChange({ ...value, [k]: v });

  const locate = async () => {
    setGeoMsg("Locating…");
    try {
      const p = await getPosition();
      onChange({ ...value, lat: p.lat.toFixed(5), lng: p.lng.toFixed(5) });
      setGeoMsg(
        p.accuracyM > 500
          ? `Location captured (accuracy about ${Math.round(p.accuracyM)} m, which is rough). Check it, or enter the coordinates manually.`
          : "Location captured. Stand at the hospital gate for the best accuracy.",
      );
    } catch (e) {
      setGeoMsg(e instanceof Error ? e.message : "Could not get your location.");
    }
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="Hospital / blood bank name">
          <input
            required
            className={inputCls}
            value={value.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="e.g. District Civil Hospital, Nagpur"
          />
        </Field>
      </div>
      <Field label="Facility type">
        <Select
          label="Facility type"
          value={value.type}
          onChange={(v) => set("type", v as FacilityType)}
          options={FACILITY_TYPES.map((t) => ({ value: t, label: FACILITY_TYPE_LABEL[t] }))}
        />
      </Field>
      <Field label="Registration number" hint="ABDM HFR ID or state/NMC registration no.">
        <input
          required
          className={inputCls}
          value={value.registrationNo}
          onChange={(e) => set("registrationNo", e.target.value)}
          placeholder="e.g. IN2710001234"
        />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Address">
          <input
            required
            className={inputCls}
            value={value.address}
            onChange={(e) => set("address", e.target.value)}
            placeholder="Street, area, city"
          />
        </Field>
      </div>
      <Field label="Emergency phone" hint="Shown to the public on the Call button">
        <input
          required
          inputMode="tel"
          className={inputCls}
          value={value.phone}
          onChange={(e) => set("phone", e.target.value)}
          placeholder="+91 712 0000000"
        />
      </Field>
      <Field label="Alternative phone (optional)" hint="Backup number, shown next to the Call button">
        <input
          inputMode="tel"
          className={inputCls}
          value={value.altPhone}
          onChange={(e) => set("altPhone", e.target.value)}
          placeholder="+91 98XXXXXXXX"
        />
      </Field>
      <div className="sm:col-span-2">
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-36 flex-1">
            <Field label="Latitude">
              <input
                required
                inputMode="decimal"
                className={inputCls}
                value={value.lat}
                onChange={(e) => set("lat", e.target.value)}
                placeholder="21.1458"
              />
            </Field>
          </div>
          <div className="w-36 flex-1">
            <Field label="Longitude">
              <input
                required
                inputMode="decimal"
                className={inputCls}
                value={value.lng}
                onChange={(e) => set("lng", e.target.value)}
                placeholder="79.0882"
              />
            </Field>
          </div>
          <button
            type="button"
            onClick={locate}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:border-white/15 dark:hover:bg-white/10"
          >
            📍 Use my location
          </button>
        </div>
        {geoMsg && (
          <p
            role="status"
            className={`mt-1.5 text-xs ${/blocked|could not|took too long|not support/i.test(geoMsg) ? "text-rose-600 dark:text-rose-400" : "text-slate-500"}`}
          >
            {geoMsg}
          </p>
        )}
      </div>
    </div>
  );
}
