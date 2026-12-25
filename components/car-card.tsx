"use client";

import { ArrowUpRight } from "lucide-react";
import type { CarRow } from "@/lib/cars";
import { useApp } from "./app-provider";

/** Sample images are served by this app, so load them from the current host. */
const localImage = (url: string) => url.replace(/^https?:\/\/[^/]+(?=\/cars\/)/, "");

export function CarPhoto({ row, className }: { row: CarRow; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={localImage(row.img)} alt={row.t} width={320} height={200} loading="lazy" className={`${className} shrink-0 rounded-lg border border-white/10 bg-panel object-cover`} />;
}

/** Compact card used in the hero. */
export function HeroCar({ row, delay }: { row: CarRow; delay: number }) {
  const { t, money, num } = useApp();
  return (
    <li className="animate-rise flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] p-2.5 sm:gap-4" style={{ animationDelay: `${delay}ms` }}>
      <CarPhoto row={row} className="h-15 w-24 sm:h-[4.25rem] sm:w-28" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-white sm:text-[15px]">{row.t}</p>
        <p className="mt-0.5 truncate text-[13px] text-slate-400">{num(row.km)} km · {t.fuel[row.f]}</p>
        <p className="mt-0.5 font-display font-bold text-white tabular-nums sm:hidden">{money(row.p, row.cur)}</p>
      </div>
      <p className="hidden shrink-0 pr-1.5 font-display font-bold text-white tabular-nums sm:block">{money(row.p, row.cur)}</p>
    </li>
  );
}

/** Full card used in the playground preview. Selecting it marks the matching JSON row. */
export function CarCard({ row, domain, active, onSelect }: { row: CarRow; domain: string; active: boolean; onSelect: () => void }) {
  const { t, money, num } = useApp();
  return (
    <li className={`relative rounded-xl border p-3 transition-colors ${active ? "border-cyan-300/60 bg-cyan-300/[0.08]" : "border-white/10 bg-white/[0.04] hover:border-cyan-400/30"}`}>
      <div className="flex gap-3.5">
        <CarPhoto row={row} className="h-20 w-32" />
        <div className="min-w-0 flex-1">
          <button type="button" onClick={onSelect} aria-pressed={active} className="block w-full cursor-pointer truncate text-left text-[15px] font-semibold text-white after:absolute after:inset-0 after:rounded-xl">{row.t}</button>
          <p className="mt-0.5 truncate text-[13px] text-slate-400">{num(row.km)} km · {t.fuel[row.f]} · {t.gear[row.g]}</p>
          <p className="mt-1 font-display text-lg leading-tight font-bold text-cyan-200 tabular-nums">{money(row.p, row.cur)}</p>
          {row.cur !== "EUR" && <p className="text-xs text-slate-400 tabular-nums">≈ {money(row.eur, "EUR")}</p>}
        </div>
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-slate-400">
        <span className="truncate">{row.city}</span>
        <a href={row.u} target="_blank" rel="noopener noreferrer nofollow" className="relative z-10 inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-2 py-1 font-mono text-[11px] text-slate-200 hover:border-cyan-400/40 hover:text-white">
          {domain}<ArrowUpRight className="size-3" />
        </a>
      </div>
    </li>
  );
}
