"use client";

import { ArrowRight, Globe } from "lucide-react";
import { useState } from "react";
import type { CarsResponse } from "@/lib/cars";
import { BALKANS, byCc } from "@/lib/markets";
import { useApp } from "./app-provider";
import { HeroCar, HeroCarSkeleton } from "./car-card";
import { KeyForm } from "./key-form";
import { Flag, LiveDot, Logo } from "./ui";
import { useApi } from "./use-api";

const total = (ccs: string[]) => `${Math.floor(ccs.reduce((sum, cc) => sum + byCc.get(cc)!.total, 0) / 1000)}k`;
const tiles: { cc: string; flags: string[]; count: string }[] = [
  ...["ch", "de", "kr", "fr", "it"].map((cc) => ({ cc, flags: [cc], count: total([cc]) })),
  { cc: "xk", flags: ["xk", "al"], count: total(BALKANS) },
  ...["at", "be", "nl"].map((cc) => ({ cc, flags: [cc], count: total([cc]) })),
  { cc: "all", flags: [], count: "" },
];

export function Hero({ initial }: { initial: CarsResponse }) {
  const { t, country, live, withLive } = useApp();
  const [cc, setCc] = useState("de");
  const endpoint = cc === "all" ? "/v1/cars" : `/v1/${cc}/cars`;
  const { data, error, loading, retry } = useApi<CarsResponse>(`${endpoint}?limit=3`, initial);
  // The last answer stays in `data`, so it can still belong to the country chosen before.
  const switching = loading && data!.cc !== cc;

  return (
    <section className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[1.02fr_1fr] lg:gap-14 lg:pt-20 lg:pb-24">
      <div className="min-w-0">
        <p className="inline-flex items-center gap-2.5 rounded-full border border-blue-100 bg-white/75 px-3.5 py-1.5 text-sm text-slate-800">
          <span className="size-2 rounded-full bg-emerald-500" />{withLive(t.hero.badge)}
        </p>
        <h1 className="mt-6 text-[2.5rem] leading-[1.05] font-bold tracking-[-0.03em] sm:text-6xl">
          {t.hero.a} <span className="text-blue-600">{withLive(t.hero.b)}</span>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">{withLive(t.hero.sub)}</p>
        <div id="get-key" className="mt-8 max-w-xl"><KeyForm /></div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 px-2 text-[15px] font-semibold">
          <a href="#docs" className="py-1 text-blue-600 hover:text-blue-700">{t.hero.readDocs}</a>
          <a href="#playground" className="inline-flex items-center gap-1.5 py-1 text-blue-600 hover:text-blue-700">{t.hero.openDemo}<ArrowRight className="size-4" /></a>
        </div>
      </div>

      <div className="min-w-0 rounded-3xl border border-blue-400/20 bg-[#0B1120]/95 p-3 text-white shadow-[0_20px_50px_rgba(15,23,42,0.25)] backdrop-blur-2xl sm:p-5">
        <div className="grid grid-cols-2 gap-2">
          {tiles.map(({ cc: code, flags, count }) => {
            const on = code === cc;
            return (
              <button key={code} type="button" aria-pressed={on} onClick={() => setCc(code)}
                className={`flex min-h-13 min-w-0 cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition ${on ? "border-white bg-white text-slate-900" : "border-white/10 bg-white/[0.06] text-white hover:border-blue-400/60 hover:bg-white/10"}`}>
                {flags.length ? <span className="flex shrink-0 -space-x-1.5">{flags.map((f) => <Flag key={f} cc={f} />)}</span> : <Globe aria-hidden className="size-5 shrink-0" />}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{code === "all" ? t.form.all : code === "xk" ? t.stats.balkans : country(code)}</span>
                  <span className={`block truncate text-xs ${on ? "text-slate-600" : "text-slate-300"}`}>{code === "all" ? `${live.length} live` : `${count} ${t.play.cars}`}</span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 px-1 text-xs text-slate-400">{t.hero.figures}</p>
        <div className="mx-auto my-4 flex w-fit rounded-full border border-white/60 bg-white/95 px-6 py-2.5 shadow-lg shadow-blue-600/25"><Logo /></div>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3">
          <code className="truncate font-mono text-[13px] text-white"><span className="text-emerald-300">GET</span> {endpoint}</code>
          {!switching && <LiveDot mode={error ? "error" : data!.mode} dark />}
        </div>
        {switching ? (
          <ul aria-busy className="mt-3 grid grid-cols-1 gap-2.5">{[0, 1, 2].map((i) => <HeroCarSkeleton key={i} />)}</ul>
        ) : error ? (
          <div role="alert" className="grid h-[17rem] place-content-center gap-3 text-center text-sm text-slate-200">
            <p>{t.play.error} {error}</p>
            <button type="button" onClick={retry} className="btn-ghost h-10 px-4">{t.play.retry}</button>
          </div>
        ) : !data!.rows.length ? (
          <p className="grid h-[17rem] place-content-center px-6 text-center text-sm text-slate-200">{t.play.off}</p>
        ) : (
          <ul key={data!.cc} aria-busy={loading} className="mt-3 grid grid-cols-1 gap-2.5">
            {data!.rows.map((row, i) => <HeroCar key={row.id} row={row} delay={i * 70} />)}
          </ul>
        )}
      </div>
    </section>
  );
}
