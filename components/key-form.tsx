"use client";

import { ArrowRight, Globe } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { markets } from "@/lib/markets";
import { useApp } from "./app-provider";
import { KeyReady } from "./key-ready";
import { Flag } from "./ui";

export function KeyForm() {
  const { t, country } = useApp();
  const id = useId();
  const [email, setEmail] = useState("");
  const [market, setMarket] = useState("all");
  const [status, setStatus] = useState<"idle" | "sending" | "bad" | "fail">("idle");
  const [made, setMade] = useState<{ key?: string; sent: boolean } | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setStatus("bad");
    setStatus("sending");
    try {
      const res = await fetch("/api/keys/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, market }),
      });
      if (!res.ok) return setStatus(res.status === 400 ? "bad" : "fail");
      setMade(await res.json());
      setStatus("idle");
    } catch {
      setStatus("fail");
    }
  }

  if (made) {
    return (
      <div className="glass animate-rise p-4 sm:p-5">
        {made.key ? <KeyReady apiKey={made.key} cc={market === "all" ? "de" : market} mailed={made.sent} /> : (
          <div role="status">
            <p className="font-display text-lg font-bold text-slate-900">{t.form.resent}</p>
            <p className="text-sm text-slate-600">{t.form.resentSub}</p>
          </div>
        )}
        <button type="button" onClick={() => { setMade(null); setEmail(""); }} className="mt-3 cursor-pointer py-1 text-sm font-medium text-blue-600 hover:text-blue-700">{t.form.again}</button>
      </div>
    );
  }

  const error = status === "bad" ? t.form.bad : status === "fail" ? t.form.fail : null;
  return (
    <div>
      <form onSubmit={submit} noValidate className="glass grid gap-2 p-2 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-e`} className="sr-only">{t.form.email}</label>
          <input id={`${id}-e`} type="email" autoComplete="email" inputMode="email" value={email}
            onChange={(e) => { setEmail(e.target.value); if (status !== "sending") setStatus("idle"); }}
            aria-invalid={status === "bad"} aria-describedby={error ? `${id}-err` : undefined}
            placeholder="you@company.com" className="field h-13 aria-invalid:border-rose-500" />
        </div>
        <div className="relative">
          <label htmlFor={`${id}-m`} className="sr-only">{t.form.market}</label>
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center">
            {market === "all" ? <Globe className="size-5 text-blue-600" /> : <Flag cc={market} />}
          </span>
          <select id={`${id}-m`} value={market} onChange={(e) => setMarket(e.target.value)} className="field h-13 cursor-pointer !pl-12">
            <option value="all">{t.form.all}</option>
            {markets.map((m) => <option key={m.cc} value={m.cc}>{country(m.cc)}</option>)}
          </select>
        </div>
        <button disabled={status === "sending"} className="btn-primary h-13 text-base sm:col-span-2">
          {status === "sending" ? t.form.sending : <>{t.form.submit} <ArrowRight className="size-4" /></>}
        </button>
      </form>
      {error && <p id={`${id}-err`} role="alert" className="mt-3 px-2 text-sm text-rose-700">{error}</p>}
      <p className="mt-3 px-2 text-sm text-slate-500">{t.form.note}</p>
    </div>
  );
}
