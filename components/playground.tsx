"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CarsResponse } from "@/lib/cars";
import { markets } from "@/lib/markets";
import { site } from "@/lib/site";
import { useApp, useOrigin } from "./app-provider";
import { CarCard } from "./car-card";
import { Code } from "./code";
import { CopyButton, Flag, LiveDot, Section, SectionHead } from "./ui";
import { useApi } from "./use-api";

const makes = ["any", "bmw", "mercedes-benz", "audi", "volkswagen", "porsche", "tesla", "hyundai"];
const tabs = ["cars.json", "request.sh", "market.yml"] as const;

export function Playground({ initial }: { initial: CarsResponse }) {
  const { t, market, setMarket, country } = useApp();
  const origin = useOrigin();
  const [tab, setTab] = useState<(typeof tabs)[number]>("cars.json");
  const [make, setMake] = useState("any");
  // Page and selection belong to one market and make, so they reset when either changes.
  const scope = `${market.cc}:${make}`;
  const [pageAt, setPageAt] = useState({ scope, page: 1 });
  const [pick, setPick] = useState<{ at: string; row: number } | null>(null);
  const page = pageAt.scope === scope ? pageAt.page : 1;
  const list = useRef<HTMLUListElement>(null);

  const path = `/v1/${market.cc}/cars?${make === "any" ? "" : `make=${make}&`}limit=12${page > 1 ? `&page=${page}` : ""}`;
  const { data, error, loading, ms, retry } = useApi<CarsResponse>(path, initial);
  const res = data!;
  const active = pick?.at === path ? pick.row : null;

  // Keep the chosen country visible when it was picked elsewhere on the page.
  useEffect(() => {
    const box = list.current;
    const el = box?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!box || !el) return;
    const item = el.parentElement!;
    if (item.offsetTop < box.scrollTop || item.offsetTop + item.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = item.offsetTop - 80;
    if (box.scrollWidth > box.clientWidth) box.scrollLeft = item.offsetLeft - 60;
  }, [market]);

  const files = useMemo(() => ({
    "cars.json": JSON.stringify(res, null, 2),
    "request.sh": `# ${market.name}${make === "any" ? "" : `, ${make}`}, page ${page}\ncurl "${origin}${path}" \\\n  -H "x-api-key: YOUR_KEY"`,
    "market.yml": `cc: ${market.cc}\nmarket: ${market.name}\nsource: ${market.domain}\nsrc: ${market.src}\ncurrency: ${market.cur}\nlisted: ${market.total}\nstatus: ${market.isNew ? "new" : "live"}\nendpoints:\n  - cars: /v1/${market.cc}/cars\n  - listing: /v1/${market.cc}/listing\n  - makes: /v1/${market.cc}/makes\n  - models: /v1/${market.cc}/models`,
  }), [res, market, make, page, origin, path]);

  const previewProps: PreviewProps = {
    res, loading, active,
    onSelect: (row) => { setTab("cars.json"); setPick({ at: path, row }); },
    onPage: (next) => setPageAt({ scope, page: next }),
  };

  return (
    <Section id="playground">
      <SectionHead center {...t.play} />
      <div className="glass mt-12 overflow-hidden">
        <div className="flex h-12 items-center gap-2 border-b border-white/10 px-4">
          <span aria-hidden className="hidden gap-2 sm:flex"><i className="size-3 rounded-full bg-[#ff5f57]" /><i className="size-3 rounded-full bg-[#febc2e]" /><i className="size-3 rounded-full bg-[#28c840]" /></span>
          <p className="truncate font-mono text-[13px] text-slate-400 sm:ml-2">autobridge / markets / <span className="text-white">{market.name.toLowerCase()}</span></p>
          <span className="ml-auto flex items-center gap-3">
            <span className="hidden font-mono text-xs text-slate-400 tabular-nums sm:inline" aria-live="polite">{loading ? `${t.play.loading}…` : ms ? `${ms} ms` : ""}</span>
            <LiveDot />
          </span>
        </div>

        <div className="grid lg:h-[660px] lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)_390px]">
          <div className="flex min-h-0 min-w-0 flex-col border-b border-white/10 lg:border-r lg:border-b-0">
            <p className="hidden px-4 pt-4 pb-2 text-[13px] font-semibold text-slate-400 lg:block">{t.play.list} · {markets.length}</p>
            <ul ref={list} className="scroll-slim relative flex gap-2 overflow-auto p-3 lg:block lg:min-h-0 lg:flex-1 lg:p-0 lg:pb-3">
              {markets.map((m) => {
                const on = m.cc === market.cc;
                return (
                  <li key={m.cc} className="shrink-0">
                    <button type="button" aria-pressed={on} data-cc={m.cc} onClick={() => setMarket(m.cc)}
                      className={`flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-full border px-3 text-sm whitespace-nowrap transition-colors lg:h-10 lg:rounded-none lg:border-0 lg:border-l-2 lg:px-4 ${on ? "border-cyan-300/70 bg-cyan-300/10 font-semibold text-white lg:border-cyan-300" : "border-white/10 text-slate-300 hover:bg-white/[0.05] hover:text-white lg:border-transparent"}`}>
                      <Flag cc={m.cc} />
                      <span className="truncate">{country(m.cc)}</span>
                      <span className={`ml-auto rounded px-1.5 py-0.5 text-[10px] font-bold ${m.isNew ? "bg-violet-400/15 text-violet-300" : "bg-emerald-400/10 text-emerald-300"}`}>{m.isNew ? "NEW" : "LIVE"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex min-h-0 min-w-0 flex-col">
            <div className="flex items-center gap-1 border-b border-white/10 pr-2.5 pl-2">
              <div role="tablist" aria-label="Files" className="no-bar flex min-w-0 flex-1 overflow-x-auto">
                {tabs.map((name) => (
                  <button key={name} type="button" role="tab" aria-selected={tab === name} aria-controls="play-code" onClick={() => setTab(name)}
                    className={`h-12 cursor-pointer border-b-2 px-3 font-mono text-[13px] whitespace-nowrap transition-colors ${tab === name ? "border-cyan-300 text-white" : "border-transparent text-slate-400 hover:text-white"}`}>
                    {tab === name || name === "request.sh" ? (name === "request.sh" ? name : `${market.cc}.${name}`) : name}
                  </button>
                ))}
              </div>
              <CopyButton text={files[tab]} label={tab} />
            </div>
            <div className="no-bar flex shrink-0 items-center gap-2 overflow-x-auto border-b border-white/10 px-4 py-2.5 lg:flex-wrap">
              <span className="shrink-0 font-mono text-[13px] text-slate-400">?make=</span>
              {makes.map((m) => (
                <button key={m} type="button" aria-pressed={make === m} data-make={m} onClick={() => setMake(m)}
                  className={`h-8 shrink-0 cursor-pointer rounded-full border px-3 font-mono text-[12.5px] transition ${make === m ? "border-cyan-300 bg-cyan-300 font-semibold text-slate-950" : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-cyan-400/40 hover:text-white"}`}>
                  {m}
                </button>
              ))}
            </div>
            <div id="play-code" role="tabpanel" className="flex min-h-0 flex-1 flex-col">
              {error ? (
                <div role="alert" className="grid min-h-60 flex-1 place-content-center gap-4 p-6 text-center">
                  <p>{t.play.error} {error}</p>
                  <button type="button" onClick={retry} className="btn-ghost mx-auto h-10 px-4 text-sm">{t.play.retry}</button>
                </div>
              ) : (
                <Code code={files[tab]} lang={tab === "cars.json" ? "json" : tab === "request.sh" ? "sh" : "yml"} activeRow={tab === "cars.json" ? active : null} label={tab} className="h-[380px] lg:h-auto lg:min-h-0 lg:flex-1" />
              )}
            </div>
          </div>

          <div className="flex min-h-0 min-w-0 flex-col border-t border-white/10 lg:col-span-2 lg:max-xl:hidden xl:col-span-1 xl:border-t-0 xl:border-l">
            <Preview {...previewProps} />
          </div>
        </div>
        <div className="hidden flex-col border-t border-white/10 lg:max-xl:flex"><Preview {...previewProps} wide /></div>
      </div>
      {site.dataMode === "sample" && <p className="mt-4 text-center text-sm text-slate-400">{t.play.sample}</p>}
    </Section>
  );
}

type PreviewProps = {
  res: CarsResponse;
  loading: boolean;
  active: number | null;
  onSelect: (row: number) => void;
  onPage: (page: number) => void;
  wide?: boolean;
};

function Preview({ res, loading, active, onSelect, onPage, wide = false }: PreviewProps) {
  const { t, num } = useApp();
  const box = useRef<HTMLUListElement>(null);
  useEffect(() => { box.current?.scrollTo({ top: 0 }); }, [res]);
  const arrow = "grid size-9 cursor-pointer place-items-center rounded-lg border border-white/10 text-slate-200 hover:border-cyan-400/40 disabled:cursor-default disabled:opacity-35";
  return (
    <>
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 text-[13px] text-slate-400">
        <span>{t.play.preview} · <span className="font-mono text-slate-300">{res.source}</span></span>
        <span className="tabular-nums" data-testid="total">{num(res.total)} {t.play.cars}</span>
      </div>
      <ul ref={box} aria-busy={loading} className={`scroll-slim relative grid content-start gap-2.5 grid-cols-1 overflow-y-auto p-3 transition-opacity ${loading ? "opacity-60" : ""} ${wide ? "max-h-[460px] !grid-cols-2" : "max-h-[560px] lg:max-h-none lg:min-h-0 lg:flex-1"}`}>
        {res.rows.map((row, i) => <CarCard key={row.id} row={row} domain={res.source} active={active === i} onSelect={() => onSelect(i)} />)}
      </ul>
      <div className="flex h-14 shrink-0 items-center justify-between border-t border-white/10 px-3">
        <button type="button" className={arrow} aria-label={t.play.older} disabled={res.page <= 1 || loading} onClick={() => onPage(res.page - 1)}><ChevronLeft className="size-4" /></button>
        <span className="font-mono text-[13px] text-slate-400 tabular-nums">{num(res.page)} / {num(res.pages)}</span>
        <button type="button" className={arrow} aria-label={t.play.newer} disabled={res.page >= res.pages || loading} onClick={() => onPage(res.page + 1)}><ChevronRight className="size-4" /></button>
      </div>
    </>
  );
}
