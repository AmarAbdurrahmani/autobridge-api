"use client";

import { ArrowRight, Plus } from "lucide-react";
import { useId, useState } from "react";
import { site, waLink } from "@/lib/site";
import { useApp } from "./app-provider";
import { BrandIcon } from "./brand-icon";
import { Section, SectionHead } from "./ui";

export function Faq() {
  const { t } = useApp();
  const id = useId();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section id="faq" className="grid gap-10 lg:grid-cols-[1fr_1.7fr]">
      <SectionHead kicker={t.faq.kicker} a={t.faq.a} b={t.faq.b} />
      <ul className="grid gap-3">
        {t.faq.items.map((item, i) => {
          const on = open === i;
          return (
            <li key={i} className={`glass ${on ? "!border-slate-300" : "glass-hover"}`}>
              <h3>
                <button type="button" aria-expanded={on} aria-controls={`${id}-${i}`} onClick={() => setOpen(on ? null : i)}
                  className="flex min-h-15 w-full cursor-pointer items-center justify-between gap-5 rounded-2xl px-5 py-4 text-left text-[17px] font-semibold text-slate-900 sm:px-6">
                  {item.q}<Plus aria-hidden className={`size-5 shrink-0 text-slate-900 transition-transform duration-200 ${on ? "rotate-45" : ""}`} />
                </button>
              </h3>
              <div id={`${id}-${i}`} inert={!on} className={`grid transition-[grid-template-rows] duration-300 ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="overflow-hidden"><p className="max-w-2xl px-5 pb-5 leading-relaxed text-slate-600 sm:px-6">{item.a}</p></div>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function Cta() {
  const { t } = useApp();
  return (
    <Section className="!pt-4">
      <div className="glass relative overflow-hidden px-6 py-14 text-center sm:px-10 sm:py-20">
        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-3xl leading-tight font-bold tracking-tight sm:text-5xl">{t.cta.a} <span className="text-slate-500">{t.cta.b}</span></h2>
          <p className="mt-4 text-lg text-slate-600">{t.cta.sub}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#get-key" className="btn-primary h-13 px-7">{t.nav.cta}<ArrowRight className="size-4" /></a>
            <a href={waLink("Hi Amar, I have a question about the AutoBridge API.")} target="_blank" rel="noopener noreferrer" className="btn-ghost h-13 px-6"><BrandIcon name="whatsapp" className="size-5 text-emerald-700" />{site.whatsapp}</a>
          </div>
        </div>
      </div>
    </Section>
  );
}
