"use client";

import { ArrowRight, Bitcoin, CreditCard, TriangleAlert, X } from "lucide-react";
import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { networkById, networks, type Network, type NetworkId, type PublicQuote } from "@/lib/checkout/networks";
import { loadPaddle } from "@/lib/checkout/paddle-client";
import { checkoutText, errorText } from "@/lib/i18n/checkout";
import { currencies, planIds, type Currency, type PaidPlan } from "@/lib/plans";
import { site, waLink } from "@/lib/site";
import { useApp } from "./app-provider";
import { BrandIcon } from "./brand-icon";
import { KeyReady } from "./key-ready";
import { CopyButton } from "./ui";

const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function CheckoutModal({ plan, currency, onClose }: { plan: PaidPlan; currency: Currency; onClose: () => void }) {
  const { t, num, locale } = useApp();
  const c = checkoutText[locale];
  const id = useId();
  const box = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<"card" | "crypto">("card");
  const [network, setNetwork] = useState<NetworkId>("usdt-trc20");
  const [email, setEmail] = useState("");
  const [key, setKey] = useState<string | null>(null);

  const text = t.pricing.plans[planIds.indexOf(plan)];
  const { sign, prices } = currencies[currency];
  const price = `${sign}${num(prices[plan])}`;

  useEffect(() => {
    const el = box.current;
    if (el && !el.open) el.showModal();
  }, []);

  const tabs = [
    { id: "card" as const, label: c.card, sub: null, Icon: CreditCard },
    { id: "crypto" as const, label: c.crypto, sub: "USDT / USDC / BTC", Icon: Bitcoin },
  ];
  const emailField = (error: string | null) => (
    <div>
      <label htmlFor={`${id}-email`} className="text-sm font-semibold text-slate-200">{t.form.email}</label>
      <input id={`${id}-email`} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com"
        aria-invalid={error === "invalid_email"} className="field mt-2 h-12 aria-invalid:border-rose-400/70" />
    </div>
  );

  return (
    <dialog ref={box} aria-labelledby={`${id}-title`} onClose={onClose}
      onPointerDown={(e) => { if (e.target === e.currentTarget && !key) box.current?.close(); }}
      className="m-auto w-[calc(100%-1.5rem)] max-w-2xl bg-transparent p-0 text-slate-300 backdrop:bg-[#04060d]/70 backdrop:backdrop-blur-md">
      <div className="animate-rise relative overflow-clip rounded-3xl border border-white/15 bg-[#0c1428]/80 shadow-[0_30px_90px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl">
        <span aria-hidden className="pointer-events-none absolute -top-40 -right-32 size-96 rounded-full bg-[radial-gradient(closest-side,rgba(6,182,212,0.22),transparent)]" />
        <span aria-hidden className="pointer-events-none absolute top-24 -left-44 size-96 rounded-full bg-[radial-gradient(closest-side,rgba(124,58,237,0.24),transparent)]" />
        <div data-scroll className="scroll-slim relative max-h-[calc(100dvh-1.5rem)] overflow-x-hidden overflow-y-auto p-5 sm:max-h-[calc(100dvh-3rem)] sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 id={`${id}-title`} className="text-xl font-bold">{key ? c.thanks : c.title}</h2>
            <button type="button" onClick={() => box.current?.close()} aria-label={c.close} className="grid size-11 cursor-pointer place-items-center rounded-xl border border-white/10 text-slate-300 hover:border-cyan-400/40 hover:text-white"><X className="size-5" /></button>
          </div>

          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-4">
            <div className="min-w-0">
              <p className="font-display text-lg font-bold text-white">{text.n}</p>
              <p className="text-sm text-slate-300">{text.q} · {c.days}</p>
            </div>
            <p className="shrink-0 font-display text-3xl font-extrabold tracking-tight text-white tabular-nums" data-testid="checkout-price">{price}</p>
          </div>

          {key ? <div className="mt-5"><KeyReady apiKey={key} /></div> : (
            <>
              {site.dataMode === "sample" && <p className="mt-3 px-1 text-sm text-slate-400">{c.sampleNote}</p>}
              <div role="tablist" aria-label={c.title} className="mt-5 grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-black/25 p-1"
                onKeyDown={(e) => {
                  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                  const next = tab === "card" ? "crypto" : "card";
                  setTab(next);
                  document.getElementById(`${id}-${next}`)?.focus();
                }}>
                {tabs.map(({ id: name, label, sub, Icon }) => (
                  <button key={name} id={`${id}-${name}`} type="button" role="tab" aria-selected={tab === name} aria-controls={`${id}-panel`} tabIndex={tab === name ? 0 : -1} onClick={() => setTab(name)}
                    className={`flex min-h-14 cursor-pointer items-center justify-center gap-2.5 rounded-xl border px-2 py-2 text-sm font-semibold transition ${tab === name ? "border-cyan-300/50 bg-cyan-300/[0.12] text-white" : "border-transparent text-slate-300 hover:text-white"}`}>
                    <Icon aria-hidden className="hidden size-5 shrink-0 text-cyan-300 sm:block" />
                    <span>{label}{sub && <span className="block text-xs font-normal text-slate-400">{sub}</span>}</span>
                  </button>
                ))}
              </div>
              <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${tab}`} className="mt-6">
                {tab === "card"
                  ? <CardPay plan={plan} email={email} emailField={emailField} onLeave={() => box.current?.close()} />
                  : (
                    <>
                      <p className="text-sm font-semibold text-slate-200">{c.network}</p>
                      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {networks.map((n) => (
                          <button key={n.id} type="button" aria-pressed={network === n.id} onClick={() => setNetwork(n.id)}
                            className={`h-11 cursor-pointer rounded-xl border text-sm font-semibold transition ${network === n.id ? "border-cyan-300/70 bg-cyan-300/15 text-white" : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-cyan-400/30 hover:text-white"}`}>{n.label}</button>
                        ))}
                      </div>
                      <CryptoPay key={network} plan={plan} network={networkById.get(network)!} email={email} emailField={emailField} onPaid={setKey} />
                    </>
                  )}
              </div>
              <p className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1 border-t border-white/10 pt-4 text-sm text-slate-400">
                {([[t.footer.terms, "/terms"], [t.footer.privacy, "/privacy"], [t.footer.refund, "/refund-policy"]]).map(([label, href]) => <Link key={href} href={href} target="_blank" className="underline decoration-white/20 underline-offset-4 hover:text-white">{label}</Link>)}
              </p>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

function Problem({ code, plan }: { code: string; plan: string }) {
  const { locale } = useApp();
  const c = checkoutText[locale];
  return (
    <div role="alert" className="rounded-xl border border-amber-300/25 bg-amber-300/[0.07] px-4 py-3 text-[15px] text-amber-100">
      <p>{errorText(c, code)}</p>
      {!code.startsWith("invalid_") && (
        <a href={waLink(`Hi Amar, I would like the AutoBridge API ${plan} plan. (${code})`)} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex items-center gap-2 py-1 font-semibold text-white hover:text-cyan-200">
          <BrandIcon name="whatsapp" className="size-4 text-emerald-300" />{c.help}
        </a>
      )}
    </div>
  );
}

type PayProps = { plan: PaidPlan; email: string; emailField: (error: string | null) => React.ReactNode };

function CardPay({ plan, email, emailField, onLeave }: PayProps & { onLeave: () => void }) {
  const { locale } = useApp();
  const c = checkoutText[locale];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay(e: FormEvent) {
    e.preventDefault();
    if (!validEmail(email)) return setError("invalid_email");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout/card", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, plan }) });
      const data = await res.json();
      if (res.ok && data.url) return window.location.assign(data.url);
      if (res.ok) {
        const paddle = await loadPaddle();
        if (!paddle) throw new Error("Paddle is not available");
        // An open <dialog> covers everything else on the page, the Paddle window too, so it has to close first.
        onLeave();
        return paddle.Checkout.open({
          items: [{ priceId: data.priceId, quantity: 1 }],
          customer: { email: email.trim() },
          customData: { plan, email: email.trim().toLowerCase() },
          settings: { displayMode: "overlay", theme: "dark", locale: locale === "sq" ? "en" : locale },
        });
      }
      setError(data.error);
    } catch {
      setError("other");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={pay} noValidate className="grid gap-4">
      {emailField(error)}
      {error && <Problem code={error} plan={plan} />}
      <button disabled={busy} className="btn-primary h-13 w-full text-base">{busy ? c.cardWait : <>{c.cardGo}<ArrowRight className="size-4" /></>}</button>
      <p className="text-center text-sm text-slate-400">{c.cardNote}</p>
    </form>
  );
}

/* A quote is kept until it expires. Someone who pays, closes the page and comes back can still verify. */
const storeName = (plan: string, network: string) => `autobridge-quote-${plan}-${network}`;
function savedQuote(plan: string, network: string): PublicQuote | null {
  try {
    const quote = JSON.parse(localStorage.getItem(storeName(plan, network)) ?? "null") as PublicQuote | null;
    return quote && quote.expiresAt > Date.now() ? quote : null;
  } catch {
    return null;
  }
}

function CryptoPay({ plan, network, email, emailField, onPaid }: PayProps & { network: Network; onPaid: (key: string) => void }) {
  const { locale } = useApp();
  const c = checkoutText[locale];
  const id = useId();
  const [quote, setQuote] = useState<PublicQuote | null>(() => savedQuote(plan, network.id));
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [txid, setTxid] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (quote) return;
    const abort = new AbortController();
    fetch(`/api/checkout/crypto?plan=${plan}&network=${network.id}`, { signal: abort.signal })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) return setQuoteError(data.error);
        try { localStorage.setItem(storeName(plan, network.id), JSON.stringify(data)); } catch {}
        setQuote(data);
      })
      .catch(() => { if (!abort.signal.aborted) setQuoteError("other"); });
    return () => abort.abort();
  }, [quote, plan, network.id, attempt]);

  async function verify(e: FormEvent) {
    e.preventDefault();
    if (!validEmail(email)) return setError("invalid_email");
    if (!/^(0x)?[0-9a-f]{64}$/i.test(txid.trim())) return setError("invalid_txid");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout/crypto", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, txid, token: quote!.token }) });
      const data = await res.json();
      if (res.ok) {
        try { localStorage.removeItem(storeName(plan, network.id)); } catch {}
        return onPaid(data.key);
      }
      setError(data.error);
    } catch {
      setError("other");
    }
    setBusy(false);
  }

  if (quoteError) {
    return (
      <div className="mt-5 grid gap-3">
        <Problem code={quoteError} plan={plan} />
        {quoteError !== "not_configured" && <button type="button" onClick={() => { setQuoteError(null); setAttempt((n) => n + 1); }} className="btn-ghost h-11 px-5 text-sm">{c.retry}</button>}
      </div>
    );
  }
  if (!quote) return <p role="status" className="grid min-h-44 place-content-center text-sm text-slate-400">{c.loading}</p>;

  const row = "flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 p-1.5 pl-3.5";
  return (
    <form onSubmit={verify} noValidate className="mt-5 grid gap-5">
      <div className="grid gap-5 sm:grid-cols-[176px_minmax(0,1fr)]">
        <Qr value={network.id === "btc" ? `bitcoin:${quote.address}?amount=${quote.amount}` : quote.address} label={c.qr} />
        <div className="grid content-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-200">{c.amount}</p>
            <div className={`${row} mt-2`}>
              <span data-testid="crypto-amount" className="min-w-0 flex-1 font-mono text-[15px] font-semibold text-white">{quote.amount} {network.coin}</span>
              <CopyButton text={quote.amount} label={c.amount} />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-200">{c.address}</p>
            <div className={`${row} mt-2`}>
              <code data-testid="crypto-address" className="min-w-0 flex-1 font-mono text-[13px] leading-snug break-all text-cyan-200">{quote.address}</code>
              <CopyButton text={quote.address} label={c.address} />
            </div>
          </div>
        </div>
      </div>
      <div className="flex gap-3 rounded-xl border border-amber-300/25 bg-amber-300/[0.07] px-4 py-3 text-sm leading-relaxed text-amber-100">
        <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-300" />
        <p><strong className="font-semibold text-white">{c.only.replace("{coin}", network.coin).replace("{chain}", network.chain)}</strong> {c.exact} {c.hours.replace("{h}", String(network.validHours))}</p>
      </div>
      <p className="-mt-2 text-sm text-slate-400">{c.usd} ${currencies.USD.prices[plan]}</p>
      {emailField(error)}
      <div>
        <label htmlFor={`${id}-tx`} className="text-sm font-semibold text-slate-200">{c.txid}</label>
        <input id={`${id}-tx`} value={txid} onChange={(e) => setTxid(e.target.value)} autoComplete="off" spellCheck={false} aria-invalid={error === "invalid_txid"} aria-describedby={`${id}-hint`} className="field mt-2 h-12 font-mono text-sm aria-invalid:border-rose-400/70" />
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-slate-400">{c.txidHint}</p>
      </div>
      {error && <Problem code={error} plan={plan} />}
      <button disabled={busy} className="btn-primary h-13 w-full text-base">{busy ? c.verifying : c.verify}</button>
    </form>
  );
}

function Qr({ value, label }: { value: string; label: string }) {
  const { path, size } = useMemo(() => {
    const { modules } = QRCode.create(value, { errorCorrectionLevel: "M" });
    let d = "";
    for (let y = 0; y < modules.size; y++) for (let x = 0; x < modules.size; x++) if (modules.get(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return { path: d, size: modules.size };
  }, [value]);
  return (
    <svg role="img" aria-label={label} viewBox={`-4 -4 ${size + 8} ${size + 8}`} shapeRendering="crispEdges" className="mx-auto w-44 rounded-2xl bg-white">
      <path d={path} fill="#060913" />
    </svg>
  );
}
