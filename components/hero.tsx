"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import type { CarsResponse } from "@/lib/cars";
import { useApp } from "./app-provider";
import { HeroCar } from "./car-card";
import { KeyForm } from "./key-form";
import { Flag, LiveDot } from "./ui";
import { useApi } from "./use-api";

const pills = [
  { cc: "de", flags: ["de"] }, { cc: "ch", flags: ["ch"] }, { cc: "kr", flags: ["kr"] },
  { cc: "xk", flags: ["xk", "al"], balkans: true }, { cc: "fr", flags: ["fr"] }, { cc: "it", flags: ["it"] },
];

export function Hero({ initial }: { initial: CarsResponse }) {
  const { t, country, num } = useApp();
  const [cc, setCc] = useState("de");
  const { data, error, loading, retry } = useApi<CarsResponse>(`/v1/${cc}/cars?limit=3`, initial);

  return (
    <section className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[1.02fr_1fr] lg:gap-14 lg:pt-20 lg:pb-24">
      <div className="min-w-0">
        <p className="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm text-slate-800">
          <span className="size-2 rounded-full bg-emerald-500" />{t.hero.badge}
        </p>
        <h1 className="mt-6 text-[2.5rem] leading-[1.05] font-bold tracking-[-0.03em] sm:text-6xl">
          {t.hero.a} <span className="text-slate-500">{t.hero.b}</span>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">{t.hero.sub}</p>
        <div id="get-key" className="mt-8 max-w-xl"><KeyForm /></div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 px-2 text-[15px] font-semibold">
          <a href="#docs" className="py-1 text-slate-900 hover:text-slate-600">{t.hero.readDocs}</a>
          <a href="#playground" className="inline-flex items-center gap-1.5 py-1 text-slate-900 hover:text-slate-600">{t.hero.openDemo}<ArrowRight className="size-4" /></a>
        </div>
      </div>

      <div className="glass min-w-0 p-3 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {pills.map((p) => {
            const on = p.cc === cc;
            return (
              <button key={p.cc} type="button" aria-pressed={on} onClick={() => setCc(p.cc)}
                className={`flex h-10 cursor-pointer items-center gap-2 rounded-full border pr-4 pl-2.5 text-sm font-medium transition ${on ? "border-slate-900 bg-slate-100 text-slate-900" : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-400 hover:text-slate-900"}`}>
                <span className="flex -space-x-1.5">{p.flags.map((f) => <Flag key={f} cc={f} />)}</span>
                {p.balkans ? t.stats.balkans : country(p.cc)}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <code className="truncate font-mono text-[13px] text-slate-800"><span className="text-emerald-700">GET</span> /v1/{cc}/cars</code>
          <LiveDot mode={data!.mode} />
        </div>
        {error ? (
          <div role="alert" className="grid h-[17rem] place-content-center gap-3 text-center text-sm">
            <p>{t.play.error} {error}</p>
            <button type="button" onClick={retry} className="btn-ghost h-10 px-4">{t.play.retry}</button>
          </div>
        ) : (
          <ul key={data!.cc} aria-busy={loading} className="mt-3 grid grid-cols-1 gap-2.5">
            {data!.rows.map((row, i) => <HeroCar key={row.id} row={row} delay={i * 70} />)}
          </ul>
        )}
        <p className="mt-4 flex justify-between gap-3 px-1 text-[13px] text-slate-500">
          <span className="font-mono">{data!.source}</span>
          <span className="tabular-nums">{num(data!.total)} {t.play.cars}</span>
        </p>
      </div>
    </section>
  );
}
