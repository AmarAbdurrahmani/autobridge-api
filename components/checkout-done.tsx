"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { checkoutText, errorText } from "@/lib/i18n/checkout";
import { waLink } from "@/lib/site";
import { useApp } from "./app-provider";
import { InvoiceButton } from "./invoice-list";
import { KeyReady } from "./key-ready";

/** The customer lands here after a payment. Asks our API until the provider confirms it. */
export function CheckoutDone() {
  const { locale } = useApp();
  const c = checkoutText[locale];
  const q = useSearchParams();
  const provider = q.get("provider") ?? "";
  const id = q.get("checkout_id") ?? q.get("id") ?? "";
  const [state, setState] = useState<{ key?: string; invoiceId?: string; error?: string; tries: number }>({ tries: 0 });

  useEffect(() => {
    if (state.key || state.error) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(provider === "nowpayments" ? `/api/payments/nowpayments/create?id=${encodeURIComponent(id)}` : `/api/checkout/card?provider=${encodeURIComponent(provider)}&id=${encodeURIComponent(id)}`);
        const data = await res.json();
        if (data.key) setState({ key: data.key, invoiceId: data.invoiceId, tries: 0 });
        else if (res.ok || (res.status === 502 && state.tries < 5)) setState({ tries: state.tries + 1 });
        else setState({ error: data.error, tries: 0 });
      } catch {
        setState({ tries: state.tries + 1 });
      }
    }, state.tries === 0 ? 0 : Math.min(3000 + state.tries * 1000, 15_000));
    return () => clearTimeout(timer);
  }, [state, provider, id]);

  return (
    <div className="mx-auto grid min-h-[62vh] w-full max-w-xl content-center px-4 py-16">
      <div className="glass p-6 sm:p-8">
        <h1 className="text-2xl font-bold">{state.key ? c.thanks : state.error ? c.title : c.checking}</h1>
        <div className="mt-5">
          {state.key ? <KeyReady apiKey={state.key} />
            : state.error ? <p role="alert" className="text-amber-900">{errorText(c, state.error)}</p>
            : <p role="status">{state.tries > 2 ? c.slow : "…"}</p>}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {state.invoiceId && <InvoiceButton id={state.invoiceId} />}
          <Link href="/" className="btn-ghost h-11 px-5 text-sm">{c.back}</Link>
          {!state.key && <a href={waLink(`Hi Amar, I paid for the AutoBridge API. Payment: ${provider} ${id}`)} target="_blank" rel="noopener noreferrer" className="btn-ghost h-11 px-5 text-sm">{c.help}</a>}
        </div>
      </div>
    </div>
  );
}
