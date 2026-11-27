"use client";

import { adminSignIn } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Field, inputCls, primaryBtn } from "../hospital/ui";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await adminSignIn(email, password);
      if (!result.ok) throw new Error(result.error);
      router.push("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not log in");
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-md sm:p-8"
    >
      <h1 className="text-2xl font-bold text-slate-900">Admin login</h1>
      <p className="mb-5 mt-1 text-sm text-slate-500">For the LifeLine verification team only.</p>

      <div className="space-y-4">
        <Field label="Admin email">
          <input
            required
            type="email"
            autoComplete="username"
            className={inputCls}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Password">
          <input
            required
            type="password"
            autoComplete="current-password"
            className={inputCls}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}

        <button disabled={busy} className={`${primaryBtn} w-full`}>
          {busy ? "Please wait…" : "Log in"}
        </button>
      </div>
    </form>
  );
}
