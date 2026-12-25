"use client";

import { ArrowRight, Check, Globe } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { markets } from "@/lib/markets";
import { useApp, useOrigin } from "./app-provider";
import { Code } from "./code";
import { CopyButton, Flag } from "./ui";

export function KeyForm() {
  const { t, country } = useApp();
  const origin = useOrigin();
  const id = useId();
  const [email, setEmail] = useState("");
  const [market, setMarket] = useState("all");
  const [status, setStatus] = useState<"idle" | "sending" | "bad" | "fail">("idle");
  const [key, setKey] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setStatus("bad");
    setStatus("sending");
    try {
      const res = await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, market }),
      });
      if (!res.ok) return setStatus(res.status === 400 ? "bad" : "fail");
      setKey((await res.json()).key);
      setStatus("idle");
    } catch {
      setStatus("fail");
    }
  }

  if (key) {
    const curl = `curl "${origin}/v1/${market === "all" ? "ch" : market}/cars" \\\n  -H "x-api-key: ${key}"`;
    return (
      <div className="glass animate-rise p-4 sm:p-5" role="status">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-emerald-300"><Check className="size-4" /></span>
          <div>
            <p className="font-display text-lg font-bold text-white">{t.form.done}</p>
            <p className="text-sm text-slate-300">{t.form.doneSub}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 p-1.5 pl-3">
          <code data-testid="api-key" className="no-bar min-w-0 flex-1 overflow-x-auto font-mono text-[13px] whitespace-nowrap text-cyan-200">{key}</code>
          <CopyButton text={key} label="API key" />
        </div>
        <div className="mt-2 overflow-hidden rounded-xl border border-white/10">
          <Code code={curl} lang="sh" numbers={false} label="cURL" className="max-h-28 !py-3" />
        </div>
        <button type="button" onClick={() => { setKey(null); setEmail(""); }} className="mt-3 cursor-pointer py-1 text-sm font-medium text-cyan-300 hover:text-cyan-200">{t.form.again}</button>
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
            placeholder="you@company.com" className="field h-13 aria-invalid:border-rose-400/70" />
        </div>
        <div className="relative">
          <label htmlFor={`${id}-m`} className="sr-only">{t.form.market}</label>
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center">
            {market === "all" ? <Globe className="size-5 text-cyan-300" /> : <Flag cc={market} />}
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
      {error && <p id={`${id}-err`} role="alert" className="mt-3 px-2 text-sm text-rose-300">{error}</p>}
      <p className="mt-3 px-2 text-sm text-slate-400">{t.form.note}</p>
    </div>
  );
}
