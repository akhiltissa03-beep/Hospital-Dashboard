"use client";

import { apiFetch, downloadHospitalFile } from "@/lib/api";
import { BedDouble, FileSpreadsheet, Lock, Pencil, Plus, Save, Search, Trash2, Undo2, Upload, UserPlus, Users, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { PublicHospital, StoredItem } from "@/lib/api-types";
import type { Patient } from "@/lib/api-types";
import { RESOURCES } from "@/lib/types";
import AnimatedNumber from "./AnimatedNumber";
import { Select } from "./Dropdown";
import ResourceGlyph from "../dashboard/ResourceGlyph";
import { StatCard } from "./ResourceTiles";
import { Field, inputCls, primaryBtn } from "./ui";

type Toast = (ok: boolean, text: string) => void;

interface Page {
  rows: Patient[];
  total: number;
  hasMore: boolean;
  all: number;
  today: number;
}

const GENDERS = ["Male", "Female", "Other"] as const;
type Visit = "OPD" | "Emergency" | "Admission";
const PAGE = 25;

const empty = {
  name: "",
  phone: "",
  age: "",
  gender: "" as "" | (typeof GENDERS)[number],
  address: "",
  visitType: "OPD" as Visit,
  service: "", // "ICU_BED|" or "BLOOD|O+" (empty = nothing allotted)
  quantity: "1",
};

const keyOf = (i: StoredItem) => `${i.resourceType}|${i.subType ?? ""}`;
const nameOf = (i: StoredItem) => RESOURCES[i.resourceType].label + (i.subType ? ` ${i.subType}` : "");

export default function PatientRegister({
  flash,
  inventory,
  onHospital,
}: {
  flash: Toast;
  /** the hospital's current counts (what can be allotted) */
  inventory: StoredItem[];
  /** called with the hospital after a change, so every screen shows the new counts at once */
  onHospital: (h: PublicHospital) => void;
}) {
  const [page, setPage] = useState<Page | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string; details: string[] } | null>(null);
  const [fresh, setFresh] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setTimeout(() => setQuery(q.trim()), 300);
    return () => clearTimeout(id);
  }, [q]);

  const load = useCallback(async () => {
    try {
      const p = new URLSearchParams({ limit: String(PAGE), offset: "0" });
      if (query) p.set("q", query);
      const res = await apiFetch(`/api/hospital/patients?${p}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not load the register");
      setPage(json);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the register");
    }
  }, [query]);

  useEffect(() => {
    const first = setTimeout(load, 0);
    return () => clearTimeout(first);
  }, [load]);

  const loadMore = async () => {
    if (!page) return;
    setMore(true);
    try {
      const p = new URLSearchParams({ limit: String(PAGE), offset: String(page.rows.length) });
      if (query) p.set("q", query);
      const res = await apiFetch(`/api/hospital/patients?${p}`, { cache: "no-store" });
      const json: Page = await res.json();
      if (!res.ok) throw new Error((json as unknown as { error?: string }).error ?? "Could not load more");
      setPage({ ...json, rows: [...page.rows, ...json.rows] });
    } catch (e) {
      flash(false, e instanceof Error ? e.message : "Could not load more");
    } finally {
      setMore(false);
    }
  };

  // The service chosen in the form and how many to take
  const chosen = inventory.find((i) => keyOf(i) === form.service) ?? null;
  const qty = Math.max(1, Math.floor(Number(form.quantity) || 1));
  const tooMany = chosen ? qty > chosen.available : false;
  const options = [...inventory].sort((a, b) => nameOf(a).localeCompare(nameOf(b)));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing && tooMany) return;
    setBusy(true);
    try {
      const body = editing
        ? { action: "update", id: editing.id, ...form, age: Number(form.age) }
        : {
            action: "add",
            ...form,
            age: Number(form.age),
            ...(chosen ? { resourceType: chosen.resourceType, subType: chosen.subType, quantity: qty } : {}),
          };
      const res = await apiFetch("/api/hospital/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not save");
      if (json.hospital) onHospital(json.hospital);
      flash(
        true,
        editing
          ? "Record updated"
          : chosen
            ? `Saved. ${nameOf(chosen)} count is now ${chosen.available - qty}`
            : "Patient saved",
      );
      setFresh(json.patient.id);
      setTimeout(() => setFresh(""), 2500);
      setForm({ ...empty, visitType: form.visitType });
      setEditing(null);
      await load();
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "Could not save");
    } finally {
      setBusy(false);
    }
  };

  const edit = (p: Patient) => {
    setEditing(p);
    setForm({ name: p.name, phone: p.phone, age: String(p.age), gender: p.gender, address: p.address, visitType: p.visitType, service: "", quantity: "1" });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const post = async (body: Record<string, unknown>) => {
    const res = await apiFetch("/api/hospital/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "Could not save");
    if (json.hospital) onHospital(json.hospital);
    return json;
  };

  const remove = async (p: Patient) => {
    const holds = p.status === "Allotted" ? `\n\nIt still holds ${p.service} x ${p.quantity}. That will be given back to your count.` : "";
    if (!confirm(`Delete the record of ${p.name} (${p.id}) from the register?${holds}`)) return;
    try {
      await post({ action: "delete", id: p.id });
      if (editing?.id === p.id) {
        setEditing(null);
        setForm(empty);
      }
      flash(true, p.status === "Allotted" ? "Record deleted and the count was given back" : "Record deleted");
      await load();
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "Could not delete");
    }
  };

  const release = async (p: Patient) => {
    if (!confirm(`Release ${p.service} x ${p.quantity} held by ${p.name}?\n\nThe count goes back up on your dashboard and on the public dashboard.`)) return;
    try {
      await post({ action: "release", id: p.id });
      flash(true, `${p.service} released. The count went back up`);
      await load();
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "Could not release");
    }
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    setImportMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await apiFetch("/api/hospital/patients/import", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Import failed");
      setImportMsg({
        ok: true,
        text: `${json.imported} patient${json.imported === 1 ? "" : "s"} imported${json.skippedCount ? `, ${json.skippedCount} skipped` : ""}.`,
        details: (json.skipped as { row: number; reason: string }[]).map((s) => `Row ${s.row}: ${s.reason}`),
      });
      await load();
    } catch (err) {
      setImportMsg({ ok: false, text: err instanceof Error ? err.message : "Import failed", details: [] });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <div className="space-y-6">
      {/* Where the data lives */}
      <div className="fade-up flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-sm text-teal-900 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-100">
        <Lock aria-hidden className="mt-0.5 size-5 shrink-0 text-teal-600" />
        <p>
          <b>Stored securely in the hospital database.</b> Names, phone numbers and addresses are encrypted, and only your logged-in hospital can read
          them. Export Excel gives you a copy. Keep downloaded files safe, because they contain patient details.
        </p>
      </div>

      <section aria-label="Register summary" className="grid grid-cols-2 gap-3 sm:gap-4">
        <StatCard index={0} label="Patients in the register" tone="bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300" icon={<Users aria-hidden className="size-[18px]" />}>
          <p className="text-3xl font-extrabold"><AnimatedNumber value={page?.all ?? 0} /></p>
          <p className="mt-0.5 text-xs text-slate-500">all time</p>
        </StatCard>
        <StatCard index={1} label="Registered today" tone="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" icon={<UserPlus aria-hidden className="size-[18px]" />}>
          <p className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300"><AnimatedNumber value={page?.today ?? 0} /></p>
          <p className="mt-0.5 text-xs text-slate-500">new records since midnight</p>
        </StatCard>
      </section>

      {/* Form */}
      <div ref={formRef} className="fade-up rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-[#18222f]/90 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-lg font-bold">
            {editing ? <Pencil aria-hidden className="size-5 text-amber-500" /> : <UserPlus aria-hidden className="size-5 text-teal-600" />}
            {editing ? `Edit ${editing.id}` : "New patient"}
          </h3>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setForm(empty);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
            >
              <X aria-hidden className="size-4" /> Cancel
            </button>
          )}
        </div>

        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-3">
            <Field label="Patient name">
              <input className={inputCls} value={form.name} onChange={set("name")} maxLength={100} required placeholder="Full name" autoComplete="off" />
            </Field>
          </div>
          <div className="lg:col-span-2">
            <Field label="Phone number">
              <input className={inputCls} value={form.phone} onChange={set("phone")} maxLength={20} inputMode="tel" placeholder="9876543210" autoComplete="off" />
            </Field>
          </div>
          <div>
            <Field label="Age (years)">
              <input className={inputCls} value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value.replace(/\D/g, "").slice(0, 3) })} inputMode="numeric" required placeholder="35" />
            </Field>
          </div>

          <div className="lg:col-span-3">
            <span className="mb-1 block text-sm font-medium">Gender</span>
            <Segmented label="Gender" options={GENDERS} value={form.gender} onChange={(v) => setForm({ ...form, gender: v })} />
          </div>
          <div className="sm:col-span-2 lg:col-span-6">
            <Field label="Address (optional)">
              <textarea className={`${inputCls} min-h-16 resize-y`} value={form.address} onChange={set("address")} maxLength={200} rows={2} placeholder="House / street, area, city" />
            </Field>
          </div>

          {/* Allot a service: lowers the count on both dashboards */}
          {!editing && (
            <div className="rounded-2xl border border-violet-200 bg-violet-50/60 p-4 dark:border-violet-500/30 dark:bg-violet-500/10 sm:col-span-2 lg:col-span-6">
              <p className="mb-3 flex items-center gap-2 text-sm font-bold text-violet-800 dark:text-violet-200">
                <BedDouble aria-hidden className="size-4" /> Allot a service (optional)
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <Field label="Service">
                    <Select
                      label="Service"
                      value={form.service}
                      onChange={(v) => setForm({ ...form, service: v, quantity: "1" })}
                      options={[
                        { value: "", label: "None" },
                        ...options.map((i) => ({
                          value: keyOf(i),
                          label: nameOf(i),
                          hint: i.available === 0 ? "none available" : `${i.available} available`,
                          icon: <ResourceGlyph type={i.resourceType} className="size-4" />,
                          disabled: i.available === 0,
                        })),
                      ]}
                    />
                  </Field>
                </div>
                <Field label="Quantity">
                  <input
                    className={inputCls}
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                    inputMode="numeric"
                    disabled={!chosen}
                    aria-invalid={tooMany}
                  />
                </Field>
              </div>
              <p className={`mt-2 text-xs font-medium ${tooMany ? "text-rose-600" : "text-violet-700 dark:text-violet-300"}`}>
                {!chosen
                  ? inventory.length === 0
                    ? "Add your services (beds, blood ...) on the Dashboard page first, then you can allot them here."
                    : "Pick a service to take a bed, ventilator, blood units and so on for this patient."
                  : tooMany
                    ? `Only ${chosen.available} available.`
                    : `When you save, ${nameOf(chosen)} goes from ${chosen.available} to ${chosen.available - qty} on your dashboard and on the public dashboard. Press Release when the patient leaves to give it back.`}
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-6">
            {editing ? (
              <span className="text-xs text-slate-500">The allotted service of a saved record cannot be changed. Release it or delete the record.</span>
            ) : (
              <span />
            )}
            <button disabled={busy || !form.gender || (!editing && tooMany)} className={`${primaryBtn} inline-flex items-center gap-2 px-6`}>
              {editing ? <Save aria-hidden className="size-4" /> : <Plus aria-hidden className="size-4" />}
              {busy ? "Saving…" : editing ? "Update record" : "Save patient"}
            </button>
          </div>
        </form>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, ID or address" aria-label="Search the register" className={`${inputCls} ps-10`} />
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={fileRef} type="file" accept=".xlsx" className="hidden" onChange={(e) => importFile(e.target.files?.[0])} aria-label="Excel file to import" />
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-50 active:scale-95 dark:border-white/15 dark:hover:bg-white/10"
          >
            <Upload aria-hidden className="size-4" /> Import Excel
          </button>
          <button
            type="button"
            onClick={() =>
              downloadHospitalFile("/api/hospital/patients/export", "patient-register.xlsx").catch((e) =>
                flash(false, e instanceof Error ? e.message : "Download failed"),
              )
            }
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/30 transition hover:bg-emerald-700 active:scale-95"
          >
            <FileSpreadsheet aria-hidden className="size-4" /> Export Excel
          </button>
        </div>
      </div>

      {importMsg && (
        <div role="status" className={`fade-up rounded-xl border p-3 text-sm ${importMsg.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200" : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"}`}>
          <p className="font-semibold">{importMsg.text}</p>
          {importMsg.details.length > 0 && (
            <ul className="mt-1 list-disc ps-5 text-xs">
              {importMsg.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <p className="-mt-3 text-xs text-slate-500">
        To import: use an Excel (.xlsx) file whose first row has the headings <b>Name, Age, Gender</b> and optionally <b>Phone, Address, Visit type</b>. Export once to get a ready template.
      </p>

      {/* List */}
      {error && !page ? (
        <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}{" "}
          <button onClick={load} className="font-bold underline">Try again</button>
        </p>
      ) : !page ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/10" aria-busy="true" />
      ) : page.rows.length === 0 ? (
        <div className="fade-up rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-white/15">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/15">
            <FileSpreadsheet aria-hidden className="size-7" />
          </span>
          <p className="mt-3 font-bold">{query ? `No patient matches “${query}”` : "No patients yet"}</p>
          {!query && <p className="mt-1 text-sm text-slate-500">Fill the form above and press Save patient, or import an existing Excel sheet.</p>}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-sm backdrop-blur dark:border-white/10 dark:bg-[#18222f]/90">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-[#1b2735]">
                <tr>
                  <th className="px-3 py-2.5 text-start">ID</th>
                  <th className="px-3 py-2.5 text-start">Date</th>
                  <th className="px-3 py-2.5 text-start">Patient</th>
                  <th className="px-3 py-2.5 text-start">Phone</th>
                  <th className="px-3 py-2.5 text-start">Service</th>
                  <th className="px-3 py-2.5 text-start">Address</th>
                  <th className="px-3 py-2.5 text-end"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {page.rows.map((p) => (
                  <tr key={p.id} className={`border-t border-slate-100 transition-colors hover:bg-teal-50/40 dark:border-white/5 dark:hover:bg-white/5 ${fresh === p.id ? "fade-up bg-emerald-50 dark:bg-emerald-500/10" : ""}`}>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs font-bold text-slate-500">{p.id}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-xs text-slate-500">
                      {p.date}
                      <br />
                      {p.time}
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-bold">{p.name}</p>
                      <p className="text-xs text-slate-500">{p.age} yrs · {p.gender}</p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      {p.phone ? <a href={`tel:${p.phone}`} className="hover:text-teal-700 hover:underline">{p.phone}</a> : <span className="text-slate-400">–</span>}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-xs">
                      {p.service ? (
                        <>
                          <p className="font-bold">
                            {p.service} <span className="text-slate-400">x {p.quantity}</span>
                          </p>
                          {p.status === "Allotted" ? (
                            <button
                              onClick={() => release(p)}
                              className="mt-1 inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-bold text-violet-800 transition hover:bg-violet-200 active:scale-95 dark:bg-violet-500/15 dark:text-violet-200"
                              title="Give the bed or units back to the count"
                            >
                              <Undo2 aria-hidden className="size-3" /> Allotted · Release
                            </button>
                          ) : (
                            <p className="mt-1 text-[11px] text-slate-400" title={p.releasedAt}>Released {p.releasedAt.slice(5, 10)}</p>
                          )}
                        </>
                      ) : (
                        <span className="text-slate-400">–</span>
                      )}
                    </td>
                    <td className="max-w-[14rem] truncate px-3 py-2.5 text-xs text-slate-500" title={p.address}>{p.address || "–"}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-end">
                      <button onClick={() => edit(p)} aria-label={`Edit ${p.name}`} title="Edit" className="inline-grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-amber-50 hover:text-amber-600">
                        <Pencil aria-hidden className="size-4" />
                      </button>
                      <button onClick={() => remove(p)} aria-label={`Delete ${p.name}`} title="Delete" className="inline-grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 aria-hidden className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-500 dark:border-white/10">
            <span>
              Showing {page.rows.length} of {page.total} {query ? "matches" : "records"}
            </span>
            {page.hasMore && (
              <button onClick={loadMore} disabled={more} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10">
                {more ? "Loading…" : "Load more"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T | "";
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/10">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          onClick={() => onChange(o)}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 ${
            value === o ? "bg-white text-teal-700 shadow-sm dark:bg-[#18222f] dark:text-teal-300" : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
