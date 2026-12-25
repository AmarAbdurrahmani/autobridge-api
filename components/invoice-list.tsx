"use client";

import { Download } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { checkoutText, errorText } from "@/lib/i18n/checkout";
import { useApp } from "./app-provider";

type Row = { id: string; number: string; date: string; description: string; amount: number; currency: string };

export function InvoiceButton({ id, className = "" }: { id: string; className?: string }) {
  const { locale } = useApp();
  return <a href={`/api/invoices/${id}/pdf`} download className={`btn-ghost h-11 px-5 text-sm ${className}`}><Download aria-hidden className="size-4" />{checkoutText[locale].pdf}</a>;
}

/** There are no accounts: the API key opens the invoices that were paid for it. */
export function InvoiceList() {
  const { locale } = useApp();
  const c = checkoutText[locale];
  const field = useId();
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function show(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setRows(null);
    try {
      const res = await fetch("/api/invoices", { headers: { "x-api-key": key.trim() } });
      const data = await res.json();
      if (res.ok) setRows(data.invoices);
      else setError(data.error);
    } catch {
      setError("other");
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto grid min-h-[62vh] w-full max-w-2xl content-center px-4 py-16">
      <div className="glass p-6 sm:p-8">
        <h1 className="text-2xl font-bold">{c.invoices}</h1>
        <p className="mt-2 text-slate-600">{c.invoicesIntro}</p>
        <form onSubmit={show} className="mt-6 grid gap-3">
          <label htmlFor={field} className="text-sm font-semibold text-slate-800">{c.keyLabel}</label>
          <input id={field} value={key} onChange={(e) => setKey(e.target.value)} required placeholder="ab_pro_all_…" autoComplete="off" spellCheck={false} aria-invalid={error === "invalid_key"} className="field h-12 font-mono text-sm aria-invalid:border-rose-500" />
          <button disabled={busy} className="btn-primary h-12 w-full text-base">{busy ? "…" : c.showInvoices}</button>
        </form>
        {error && <p role="alert" className="mt-5 text-amber-900">{errorText(c, error)}</p>}
        {rows?.length === 0 && <p role="status" className="mt-5 text-slate-600">{c.noInvoices}</p>}
        {rows && rows.length > 0 && (
          <ul className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{r.number} · ${r.amount.toLocaleString("en-US")} {r.currency}</p>
                  <p className="text-sm text-slate-600">{r.description} · {new Date(r.date).toLocaleDateString(locale)}</p>
                </div>
                <InvoiceButton id={r.id} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
