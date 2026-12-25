"use client";

import { ArrowRight, Bitcoin, CreditCard, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { loadPaddle } from "@/lib/checkout/paddle-client";
import { checkoutText, errorText } from "@/lib/i18n/checkout";
import { markets } from "@/lib/markets";
import { amountDue, currencies, planIds, type Billing, type Currency, type PaidPlan } from "@/lib/plans";
import { waLink } from "@/lib/site";
import { useApp } from "./app-provider";
import { BrandIcon } from "./brand-icon";

const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function CheckoutModal({ plan, billing, currency, onClose }: { plan: PaidPlan; billing: Billing; currency: Currency; onClose: () => void }) {
  const { t, num, locale, live, withLive } = useApp();
  const c = checkoutText[locale];
  const id = useId();
  const box = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<"card" | "crypto">("card");
  const [email, setEmail] = useState("");

  const text = t.pricing.plans[planIds.indexOf(plan)];
  const price = `${currencies[currency].sign}${num(amountDue(currency, plan, billing))}`;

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
      <label htmlFor={`${id}-email`} className="text-sm font-semibold text-slate-800">{t.form.email}</label>
      <input id={`${id}-email`} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com"
        aria-invalid={error === "invalid_email"} className="field mt-2 h-12 aria-invalid:border-rose-500" />
    </div>
  );

  return (
    <dialog ref={box} aria-labelledby={`${id}-title`} onClose={onClose}
      onPointerDown={(e) => { if (e.target === e.currentTarget) box.current?.close(); }}
      className="m-auto w-[calc(100%-1.5rem)] max-w-2xl bg-transparent p-0 text-slate-600 backdrop:bg-slate-900/30">
      <div className="animate-rise relative overflow-clip rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div data-scroll className="scroll-slim relative max-h-[calc(100dvh-1.5rem)] overflow-x-hidden overflow-y-auto p-5 sm:max-h-[calc(100dvh-3rem)] sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 id={`${id}-title`} className="text-xl font-bold">{c.title}</h2>
            <button type="button" onClick={() => box.current?.close()} aria-label={c.close} className="grid size-11 cursor-pointer place-items-center rounded-xl border border-slate-200 text-slate-600 hover:border-blue-400 hover:text-slate-900"><X className="size-5" /></button>
          </div>

          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
            <div className="min-w-0">
              <p className="font-display text-lg font-bold text-slate-900">{text.n} · {t.pricing[billing]}</p>
              <p className="text-sm text-slate-600">{text.q} · {billing === "yearly" ? c.year : c.days}</p>
            </div>
            <p className="shrink-0 font-display text-3xl font-bold tracking-tight text-slate-900 tabular-nums" data-testid="checkout-price">{price}</p>
          </div>

          <>
              {live.length < markets.length && <p className="mt-3 px-1 text-sm text-slate-500">{withLive(c.sampleNote)}</p>}
              <div role="tablist" aria-label={c.title} className="mt-5 grid grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-slate-50 p-1"
                onKeyDown={(e) => {
                  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                  const next = tab === "card" ? "crypto" : "card";
                  setTab(next);
                  document.getElementById(`${id}-${next}`)?.focus();
                }}>
                {tabs.map(({ id: name, label, sub, Icon }) => (
                  <button key={name} id={`${id}-${name}`} type="button" role="tab" aria-selected={tab === name} aria-controls={`${id}-panel`} tabIndex={tab === name ? 0 : -1} onClick={() => setTab(name)}
                    className={`flex min-h-14 cursor-pointer items-center justify-center gap-2.5 rounded-xl border px-2 py-2 text-sm font-semibold transition ${tab === name ? "border-blue-600 bg-blue-50 text-blue-700" : "border-transparent text-slate-600 hover:text-slate-900"}`}>
                    <Icon aria-hidden className="hidden size-5 shrink-0 text-blue-600 sm:block" />
                    <span>{label}{sub && <span className="block text-xs font-normal text-slate-500">{sub}</span>}</span>
                  </button>
                ))}
              </div>
              <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${tab}`} className="mt-6">
                {tab === "card"
                  ? <CardPay plan={plan} billing={billing} email={email} emailField={emailField} onLeave={() => box.current?.close()} />
                  : <CryptoPay plan={plan} billing={billing} email={email} emailField={emailField} />}
              </div>
              <p className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1 border-t border-slate-200 pt-4 text-sm text-slate-500">
                {([[t.footer.terms, "/terms"], [t.footer.privacy, "/privacy"], [t.footer.refund, "/refund-policy"]]).map(([label, href]) => <Link key={href} href={href} target="_blank" className="underline decoration-slate-300 underline-offset-4 hover:text-slate-900">{label}</Link>)}
              </p>
          </>
        </div>
      </div>
    </dialog>
  );
}

function Problem({ code, plan }: { code: string; plan: string }) {
  const { locale } = useApp();
  const c = checkoutText[locale];
  return (
    <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[15px] text-amber-900">
      <p>{errorText(c, code)}</p>
      {!code.startsWith("invalid_") && (
        <a href={waLink(`Hi Amar, I would like the AutoBridge API ${plan} plan. (${code})`)} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex items-center gap-2 py-1 font-semibold text-blue-600 hover:text-blue-700">
          <BrandIcon name="whatsapp" className="size-4 text-emerald-700" />{c.help}
        </a>
      )}
    </div>
  );
}

type PayProps = { plan: PaidPlan; billing: Billing; email: string; emailField: (error: string | null) => React.ReactNode };

function CardPay({ plan, billing, email, emailField, onLeave }: PayProps & { onLeave: () => void }) {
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
      const res = await fetch("/api/checkout/card", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, plan, billing }) });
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
          customData: { plan, billing, email: email.trim().toLowerCase() },
          settings: { displayMode: "overlay", theme: "light", locale: locale === "sq" ? "en" : locale },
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
      {error && <Problem code={error} plan={`${plan} ${billing}`} />}
      <button disabled={busy} className="btn-primary h-13 w-full text-base">{busy ? c.cardWait : <>{c.cardGo}<ArrowRight className="size-4" /></>}</button>
      <p className="text-center text-sm text-slate-500">{c.cardNote}</p>
    </form>
  );
}

/* The last payment page stays in this browser for a week, for someone who closes it before the payment is confirmed. */
const LAST = "autobridge-crypto-order";
function lastOrder(): string | null {
  try {
    const { order, at } = JSON.parse(localStorage.getItem(LAST) ?? "{}");
    return /^[0-9a-f]{32}$/.test(order) && Date.now() - at < 7 * 86_400_000 ? order : null;
  } catch {
    return null;
  }
}

function CryptoPay({ plan, billing, email, emailField }: PayProps) {
  const { locale } = useApp();
  const c = checkoutText[locale];
  const [last] = useState(lastOrder);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay(e: FormEvent) {
    e.preventDefault();
    if (!validEmail(email)) return setError("invalid_email");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/nowpayments/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, plan, billing }) });
      const data = await res.json();
      if (res.ok) {
        try { localStorage.setItem(LAST, JSON.stringify({ order: data.order, at: Date.now() })); } catch {}
        return window.location.assign(data.url);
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
      <p className="text-sm text-slate-500">{c.usd} <strong className="font-semibold text-slate-900">${amountDue("USD", plan, billing).toLocaleString("en-US")}</strong></p>
      {error && <Problem code={error} plan={`${plan} ${billing}`} />}
      <button disabled={busy} className="btn-primary h-13 w-full text-base">{busy ? c.cardWait : <>{c.cryptoGo}<ArrowRight className="size-4" /></>}</button>
      <p className="text-center text-sm text-slate-500">{c.cryptoNote}</p>
      {last && <Link href={`/checkout/done?provider=nowpayments&id=${last}`} className="text-center text-sm font-semibold text-blue-600 hover:text-blue-700">{c.resume}</Link>}
    </form>
  );
}
