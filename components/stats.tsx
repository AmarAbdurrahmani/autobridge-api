"use client";

import Link from "next/link";
import { markets, statRows, totalRounded } from "@/lib/markets";
import { useApp } from "./app-provider";
import { Flag, Section, SectionHead } from "./ui";

export function Stats() {
  const { t, num, country, setMarket } = useApp();
  const max = statRows[0].total;
  return (
    <Section id="stats">
      <SectionHead kicker={t.stats.kicker} a={t.stats.a} b={t.stats.b} sub={t.stats.sub} />
      <div className="glass mt-10 p-5 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <div>
            <p className="text-sm font-semibold text-slate-400">{t.stats.label}</p>
            <p className="mt-1 font-display text-5xl font-extrabold tracking-tight text-white tabular-nums sm:text-6xl">{num(totalRounded)}+</p>
          </div>
          <p className="max-w-xs text-sm text-slate-400 sm:text-right">{t.stats.note}</p>
        </div>
        <ul className="mt-8">
          {statRows.map((row) => (
            <li key={row.id}>
              <Link href="/#playground" onClick={() => setMarket(row.cc)}
                className="group -mx-3 grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 rounded-xl px-3 py-2 hover:bg-white/[0.05] sm:grid-cols-[180px_1fr_90px]">
                <span className="flex items-center gap-2.5 text-sm font-medium text-slate-200 group-hover:text-white">
                  <span className="flex -space-x-1.5">{row.flags.map((f) => <Flag key={f} cc={f} />)}</span>
                  <span className="truncate">{row.name ? t.stats.balkans : country(row.cc)}</span>
                </span>
                <span className="text-right font-mono text-[13px] text-slate-300 tabular-nums sm:order-3">{num(row.total)}</span>
                <span className="col-span-2 h-2.5 overflow-hidden rounded-full border border-white/[0.07] bg-white/[0.05] sm:order-2 sm:col-span-1">
                  <span className="block h-full rounded-full bg-cyan-400/80 transition-colors group-hover:bg-cyan-300" style={{ width: `${Math.max(0.8, (row.total / max) * 100)}%` }} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 pt-6">
          <span className="mr-2 text-sm font-semibold text-slate-400">{t.stats.fresh}</span>
          {markets.filter((m) => m.isNew).map((m) => (
            <Link key={m.cc} href="/#playground" onClick={() => setMarket(m.cc)} className="flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] pr-4 pl-2.5 text-sm text-slate-200 transition hover:border-cyan-400/30 hover:text-white">
              <Flag cc={m.cc} />{country(m.cc)}
            </Link>
          ))}
        </div>
      </div>
    </Section>
  );
}
