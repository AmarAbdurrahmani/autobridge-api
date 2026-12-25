"use client";

import { ArrowRight, Braces, Coins, FileJson, Fuel, Link2, MonitorSmartphone } from "lucide-react";
import { useId, useState } from "react";
import { normalize, normalizeExamples } from "@/lib/normalize";
import { useApp } from "./app-provider";
import { Code } from "./code";
import { Flag, Section, SectionHead } from "./ui";

const stepCode = [
  "GET /v1/xk/cars\n    ?make=audi&page=1",
  '"Naftë"     → "diesel"\n"Automatik" → "automatic"',
  '{ "f": "diesel",\n  "g": "automatic" }',
];
const spans = ["lg:col-span-4", "lg:col-span-2", "lg:col-span-2", "lg:col-span-4", "lg:col-span-3", "lg:col-span-3"];
const icons = [Braces, Coins, Link2, Fuel, MonitorSmartphone, FileJson];

export function Pipeline() {
  const { t } = useApp();
  const id = useId();
  const [raw, setRaw] = useState(normalizeExamples[0].raw);
  const result = normalize(raw);
  const found = Object.keys(result).length > 0;

  return (
    <Section id="how">
      <SectionHead kicker={t.how.kicker} a={t.how.a} b={t.how.b} sub={t.how.sub} />
      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {t.how.steps.map((step, i) => (
          <li key={i} className="glass glass-hover flex flex-col p-6">
            <h3 className="text-xl font-bold"><span className="mr-2 text-cyan-300">{i + 1}.</span>{step.t}</h3>
            <p className="mt-2.5 mb-5 leading-relaxed text-slate-300">{step.d}</p>
            <pre className="mt-auto overflow-x-auto rounded-xl border border-white/10 bg-black/30 p-4 font-mono text-[12.5px] leading-relaxed text-slate-200">{stepCode[i]}</pre>
          </li>
        ))}
      </ol>

      <div className="glass mt-4 grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
        <div className="min-w-0">
          <h3 className="text-xl font-bold">{t.how.normT}</h3>
          <p className="mt-2 text-slate-300">{t.how.normS}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {normalizeExamples.map((ex) => (
              <button key={ex.raw} type="button" aria-pressed={raw === ex.raw} onClick={() => setRaw(ex.raw)}
                className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-full border py-1.5 pr-4 pl-2.5 text-left text-sm transition ${raw === ex.raw ? "border-cyan-300/70 bg-cyan-300/15 text-white" : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-cyan-400/30 hover:text-white"}`}>
                <Flag cc={ex.cc} />{ex.raw}
              </button>
            ))}
          </div>
          <label htmlFor={id} className="mt-5 block text-sm font-semibold text-slate-300">{t.how.input}</label>
          <input id={id} value={raw} onChange={(e) => setRaw(e.target.value)} maxLength={120} spellCheck={false} className="field mt-2 h-12 font-mono text-sm" />
        </div>
        <ArrowRight aria-hidden className="mx-auto size-6 rotate-90 text-cyan-300 lg:rotate-0" />
        <div aria-live="polite" className="min-w-0 overflow-hidden rounded-xl border border-white/10">
          {found
            ? <Code code={JSON.stringify(result, null, 2)} lang="json" label="JSON" className="grid min-h-36 content-center text-[15px]" />
            : <p className="grid min-h-36 place-content-center bg-[#050812]/70 p-6 text-center text-sm text-slate-300">{t.how.none}</p>}
        </div>
      </div>

      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {t.bento.map((item, i) => {
          const Icon = icons[i];
          return (
            <li key={i} className={`glass glass-hover p-6 ${spans[i]}`}>
              <Icon aria-hidden className="size-6 text-cyan-300" />
              <h3 className="mt-4 text-lg font-bold">{item.t}</h3>
              <p className="mt-1.5 max-w-md leading-relaxed text-slate-300">{item.d}</p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
