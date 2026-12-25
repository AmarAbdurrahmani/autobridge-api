"use client";

import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { amountDue, billings, currencies, planIds, type Billing, type Currency, type PaidPlan } from "@/lib/plans";
import { useApp } from "./app-provider";
import { CheckoutModal } from "./checkout-modal";
import { Section, SectionHead } from "./ui";

export function Pricing() {
  const { t, num } = useApp();
  const [cur, setCur] = useState<Currency>("EUR");
  const [billing, setBilling] = useState<Billing>("monthly");
  const [checkout, setCheckout] = useState<PaidPlan | null>(null);
  const { sign, prices } = currencies[cur];
  const yearly = billing === "yearly";
  const money = (n: number) => `${sign}${num(n, Number.isInteger(n) ? 0 : 2)}`;

  return (
    <Section id="pricing">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHead kicker={t.pricing.kicker} a={t.pricing.a} b={t.pricing.b} sub={t.pricing.sub} />
        <div role="group" aria-label={t.pricing.currency} className="flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          {(Object.keys(currencies) as Currency[]).map((c) => (
            <button key={c} type="button" aria-pressed={cur === c} onClick={() => setCur(c)}
              className={`h-10 cursor-pointer rounded-lg px-4 text-sm font-semibold transition ${cur === c ? "bg-blue-600 text-white" : "text-slate-600 hover:text-slate-900"}`}>
              {currencies[c].label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-10 flex flex-wrap items-center gap-3">
        <div role="group" aria-label={t.pricing.billing} className="flex rounded-full border border-blue-100 bg-white/75 p-1 shadow-sm backdrop-blur-xl">
          {billings.map((b) => (
            <button key={b} type="button" aria-pressed={billing === b} onClick={() => setBilling(b)}
              className={`h-11 cursor-pointer rounded-full px-6 text-sm font-semibold transition ${billing === b ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25" : "text-slate-600 hover:text-slate-900"}`}>
              {t.pricing[b]}
            </button>
          ))}
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">{t.pricing.yearlyBadge}</span>
      </div>
      <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {t.pricing.plans.map((plan, i) => {
          const popular = i === 2;
          const month = prices[planIds[i]];
          const year = amountDue(cur, planIds[i], "yearly");
          const half = yearly && i > 0;
          return (
            <li key={plan.n} className={`glass glass-hover flex flex-col p-6 ${popular ? "!border-blue-600 ring-1 ring-blue-600" : ""}`}>
              <div className="flex min-h-7 items-center justify-between gap-2">
                <h3 className="text-lg font-bold">{plan.n}</h3>
                {popular && <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">{t.pricing.popular}</span>}
              </div>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-1.5">
                <span data-testid={`price-${i}`} className="font-display text-[2.6rem] leading-none font-bold tracking-tight text-slate-900 tabular-nums">{money(half ? year / 12 : month)}</span>
                <span className="text-sm text-slate-500">{i === 0 ? t.pricing.forever : t.pricing.mo}</span>
                {half && <s className="text-sm text-slate-500 tabular-nums">{money(month)}{t.pricing.mo}</s>}
              </p>
              {half && <p data-testid={`billed-${i}`} className="mt-2 text-sm font-semibold text-emerald-700">{t.pricing.billed.replace("{p}", money(year))}</p>}
              <p className="mt-4 font-semibold text-slate-900">{plan.q}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">{plan.d}</p>
              <ul className="mt-5 mb-7 grid gap-2.5 border-t border-slate-200 pt-5 text-[15px]">
                {plan.f.map((f) => <li key={f} className="flex gap-2.5"><Check aria-hidden className="mt-1 size-4 shrink-0 text-blue-600" />{f}</li>)}
              </ul>
              {i === 0
                ? <a href="#get-key" className="btn-ghost mt-auto h-12 px-4 text-center">{plan.c}</a>
                : <button type="button" onClick={() => setCheckout(planIds[i] as PaidPlan)} className={`${popular ? "btn-primary" : "btn-ghost"} mt-auto h-12 px-4`}>{plan.c}<span className="sr-only">: {plan.n}</span><ArrowRight className="size-4" /></button>}
            </li>
          );
        })}
      </ul>
      {checkout && <CheckoutModal plan={checkout} billing={billing} currency={cur} onClose={() => setCheckout(null)} />}
    </Section>
  );
}
