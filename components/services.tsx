"use client";

import { ArrowRight, BellRing, Calculator, CarFront, Check, Database, Globe } from "lucide-react";
import { site, waLink } from "@/lib/site";
import { useApp } from "./app-provider";
import { BrandIcon } from "./brand-icon";
import { Section, SectionHead } from "./ui";

const icons = [CarFront, Calculator, BellRing, Globe, Database];
const topics = ["a stock page for my dealership", "an import price calculator", "WhatsApp and Telegram alerts", "a new market adapter", "a custom data feed"];

export function Services() {
  const { t } = useApp();
  const s = t.services;
  return (
    <Section id="services">
      <SectionHead kicker={s.kicker} a={s.a} b={s.b} sub={s.sub} />
      <a href={waLink("Hi Amar, I would like to talk about the AutoBridge API.")} target="_blank" rel="noopener noreferrer"
        className="glass glass-hover mt-7 inline-flex min-h-12 items-center gap-3 px-5 py-3 text-slate-200">
        <BrandIcon name="whatsapp" className="size-5 shrink-0 text-emerald-300" />
        <span>{s.talk} <strong className="font-semibold whitespace-nowrap text-white">WhatsApp {site.whatsapp}</strong></span>
      </a>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <article className="glass relative flex flex-col overflow-hidden p-7 sm:p-10 md:col-span-2 lg:row-span-2">
          <span aria-hidden className="absolute -right-24 -bottom-32 size-96 rounded-full bg-blue-600/30 blur-3xl" />
          <div className="relative flex flex-1 flex-col">
            <p className="text-sm font-semibold text-cyan-300">{s.tag}</p>
            <h3 className="mt-3 max-w-md text-3xl leading-tight font-extrabold tracking-tight sm:text-[2.6rem]">{s.main.t}</h3>
            <p className="mt-4 max-w-lg leading-relaxed text-slate-300 sm:text-lg">{s.main.d}</p>
            <ul className="mt-7 grid gap-3 text-slate-200 sm:grid-cols-2">
              {s.main.f.map((f) => <li key={f} className="flex gap-2.5"><Check aria-hidden className="mt-1 size-4 shrink-0 text-cyan-300" />{f}</li>)}
            </ul>
            <div className="mt-auto flex flex-wrap items-end justify-between gap-5 pt-12">
              <div>
                <p className="text-sm text-slate-400">{s.fixed}</p>
                <p className="font-display text-4xl font-extrabold text-white">{s.from} €890</p>
              </div>
              <a href={waLink("Hi Amar, I would like a full website built on the AutoBridge API.")} target="_blank" rel="noopener noreferrer" className="btn-primary h-13 px-6">{s.start}<ArrowRight className="size-4" /></a>
            </div>
          </div>
        </article>
        {s.items.map((item, i) => {
          const Icon = icons[i];
          return (
            <article key={i} className="glass glass-hover flex flex-col p-6">
              <div className="flex items-center justify-between">
                <Icon aria-hidden className="size-6 text-cyan-300" />
                <span className="text-[13px] text-slate-400">{item.g}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold">{item.t}</h3>
              <p className="mt-2 mb-5 leading-relaxed text-slate-300">{item.d}</p>
              <a href={waLink(`Hi Amar, I would like to ask about ${topics[i]}.`)} target="_blank" rel="noopener noreferrer"
                className="mt-auto inline-flex items-center gap-1.5 self-start py-1.5 font-semibold text-cyan-300 hover:text-cyan-200">{s.ask}<span className="sr-only">: {item.t}</span><ArrowRight className="size-4" /></a>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
