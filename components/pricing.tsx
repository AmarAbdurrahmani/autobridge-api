"use client";

import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { currencies, planIds, type Currency, type PaidPlan } from "@/lib/plans";
import { useApp } from "./app-provider";
import { CheckoutModal } from "./checkout-modal";
import { Section, SectionHead } from "./ui";

export function Pricing() {
  const { t, num } = useApp();
  const [cur, setCur] = useState<Currency>("EUR");
  const [checkout, setCheckout] = useState<PaidPlan | null>(null);
  const { sign, prices } = currencies[cur];

  return (
    <Section id="pricing">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHead kicker={t.pricing.kicker} a={t.pricing.a} b={t.pricing.b} sub={t.pricing.sub} />
        <div role="group" aria-label={t.pricing.currency} className="flex rounded-xl border border-white/10 bg-white/[0.04] p-1">
          {(Object.keys(currencies) as Currency[]).map((c) => (
            <button key={c} type="button" aria-pressed={cur === c} onClick={() => setCur(c)}
              className={`h-10 cursor-pointer rounded-lg px-4 text-sm font-semibold transition ${cur === c ? "bg-cyan-300 text-slate-950" : "text-slate-300 hover:text-white"}`}>
              {currencies[c].label}
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {t.pricing.plans.map((plan, i) => {
          const popular = i === 2;
          const price = `${sign}${num(prices[planIds[i]])}`;
          return (
            <li key={plan.n} className={`glass flex flex-col p-6 ${popular ? "!border-cyan-300/50 !bg-cyan-300/[0.09]" : "glass-hover"}`}>
              <div className="flex min-h-7 items-center justify-between gap-2">
                <h3 className="text-lg font-bold">{plan.n}</h3>
                {popular && <span className="rounded-full bg-cyan-300 px-3 py-1 text-xs font-bold text-slate-950">{t.pricing.popular}</span>}
              </div>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-1.5">
                <span data-testid={`price-${i}`} className="font-display text-[2.6rem] leading-none font-extrabold tracking-tight text-white tabular-nums">{price}</span>
                <span className="text-sm text-slate-400">{i === 0 ? t.pricing.forever : t.pricing.mo}</span>
              </p>
              <p className="mt-4 font-semibold text-white">{plan.q}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-slate-300">{plan.d}</p>
              <ul className="mt-5 mb-7 grid gap-2.5 border-t border-white/10 pt-5 text-[15px]">
                {plan.f.map((f) => <li key={f} className="flex gap-2.5"><Check aria-hidden className="mt-1 size-4 shrink-0 text-cyan-300" />{f}</li>)}
              </ul>
              {i === 0
                ? <a href="#get-key" className="btn-ghost mt-auto h-12 px-4 text-center">{plan.c}</a>
                : <button type="button" onClick={() => setCheckout(planIds[i] as PaidPlan)} className={`${popular ? "btn-primary" : "btn-ghost"} mt-auto h-12 px-4`}>{plan.c}<span className="sr-only">: {plan.n}</span><ArrowRight className="size-4" /></button>}
            </li>
          );
        })}
      </ul>
      {checkout && <CheckoutModal plan={checkout} currency={cur} onClose={() => setCheckout(null)} />}
    </Section>
  );
}
