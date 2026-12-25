"use client";

import { Play } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { endpoints, fields, type Endpoint } from "@/lib/endpoints";
import { markets } from "@/lib/markets";
import { useApp, useOrigin } from "./app-provider";
import { Code } from "./code";
import { CopyButton, Section, SectionHead } from "./ui";

function EndpointCard({ ep, sampleId }: { ep: Endpoint; sampleId: string }) {
  const { t, country } = useApp();
  const origin = useOrigin();
  const id = useId();
  const [values, setValues] = useState(() => Object.fromEntries(ep.params.map((p) => [p.name, p.name === "id" ? sampleId : p.value])));
  const [out, setOut] = useState<{ status: number; ms: number; body: string } | "loading" | null>(null);

  const query = ep.params.filter((p) => p.name !== "cc" && values[p.name]).map((p) => `${p.name}=${encodeURIComponent(values[p.name].trim())}`).join("&");
  const path = `/v1${ep.path.replace("{cc}", values.cc ?? "")}${query ? `?${query}` : ""}`;
  const curl = `curl "${origin}${path}" \\\n  -H "x-api-key: YOUR_KEY"`;

  async function run() {
    setOut("loading");
    const started = performance.now();
    try {
      const res = await fetch(path);
      const body = JSON.stringify(await res.json(), null, 2);
      setOut({ status: res.status, ms: Math.max(1, Math.round(performance.now() - started)), body });
    } catch {
      setOut({ status: 0, ms: 0, body: JSON.stringify({ error: { code: "network", message: "No answer from the server." } }, null, 2) });
    }
  }

  return (
    <article id={ep.id} className="glass grid overflow-hidden lg:grid-cols-2">
      <div className="min-w-0 p-6 sm:p-7">
        <p className="font-mono text-[15px] text-white"><span className="mr-2.5 rounded-md bg-emerald-400/15 px-2 py-1 text-xs font-bold text-emerald-300">GET</span>{ep.path}</p>
        <h3 className="mt-4 text-xl font-bold">{ep.title}</h3>
        <p className="mt-1.5 leading-relaxed text-slate-300">{ep.text}</p>
        <form onSubmit={(e) => { e.preventDefault(); run(); }} className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {ep.params.map((p) => {
              const fid = `${id}-${p.name}`;
              const options = p.name === "cc" ? markets.map((m) => m.cc) : p.options;
              const set = (v: string) => setValues((s) => ({ ...s, [p.name]: v }));
              return (
                <div key={p.name} className="min-w-0">
                  <label htmlFor={fid} className="font-mono text-[13px] text-sky-300">{p.name}{p.required && <span className="ml-1.5 font-sans text-xs text-slate-400">required</span>}</label>
                  {options
                    ? <select id={fid} value={values[p.name]} onChange={(e) => set(e.target.value)} className="field mt-1.5 h-10 cursor-pointer !px-3 font-mono text-sm">
                        {options.map((o) => <option key={o} value={o}>{p.name === "cc" ? `${o} · ${country(o)}` : o || "any"}</option>)}
                      </select>
                    : <input id={fid} value={values[p.name]} onChange={(e) => set(e.target.value)} autoComplete="off" spellCheck={false} className="field mt-1.5 h-10 !px-3 font-mono text-sm" />}
                  <p className="mt-1 text-xs text-slate-400">{p.note}</p>
                </div>
              );
            })}
          </div>
          <button className="btn-primary mt-6 h-11 px-5 text-sm"><Play className="size-3.5 fill-current" />Send request</button>
        </form>
      </div>
      <div className="flex min-w-0 flex-col border-t border-white/10 lg:border-t-0 lg:border-l">
        <div className="flex h-12 items-center justify-between border-b border-white/10 pr-2 pl-4 text-[13px] text-slate-400"><span>cURL</span><CopyButton text={curl} label={`cURL ${ep.path}`} /></div>
        <Code code={curl} lang="sh" numbers={false} label={`cURL ${ep.path}`} className="shrink-0" />
        <div className="flex h-11 shrink-0 items-center justify-between border-y border-white/10 px-4 text-[13px] text-slate-400" aria-live="polite">
          <span>Response</span>
          {out === "loading" ? <span>{t.play.loading}…</span> : out && <span className={`font-mono ${out.status === 200 ? "text-emerald-300" : "text-rose-300"}`}>{out.status || "ERR"} · {out.ms} ms</span>}
        </div>
        {out && out !== "loading"
          ? <Code code={out.body} lang="json" label={`Response ${ep.path}`} className="h-72 lg:h-auto lg:max-h-[26rem] lg:min-h-52 lg:flex-1" />
          : <p className="grid min-h-36 flex-1 place-content-center bg-[#050812]/70 p-6 text-center text-sm text-slate-400">Send the request to see the answer here.</p>}
      </div>
    </article>
  );
}

export function Docs({ sampleId, full = false }: { sampleId: string; full?: boolean }) {
  const { t } = useApp();
  return (
    <Section id="docs">
      {!full && <SectionHead kicker={t.docs.kicker} a={t.docs.a} b={t.docs.b} sub={t.docs.sub} />}
      <div className={`grid gap-4 ${full ? "" : "mt-10"}`}>
        {endpoints.map((ep) => <EndpointCard key={ep.id} ep={ep} sampleId={sampleId} />)}
        <div id="fields" className="glass overflow-hidden">
          <div className="p-6 pb-4 sm:px-7">
            <h3 className="text-xl font-bold">The 13 fields of a row</h3>
            <p className="mt-1.5 text-slate-300">Same names and same order in every market.</p>
          </div>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Fields">
            <table className="w-full text-left text-[15px]">
              <thead className="border-y border-white/10 text-[13px] text-slate-400">
                <tr><th className="py-2.5 pr-4 pl-6 font-semibold sm:pl-7">Field</th><th className="px-4 font-semibold">Type</th><th className="px-4 pr-6 font-semibold">Meaning</th></tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {fields.map(([name, type, text]) => (
                  <tr key={name} className="hover:bg-white/[0.03]">
                    <td className="py-2.5 pr-4 pl-6 font-mono text-sm text-sky-300 sm:pl-7">{name}</td>
                    <td className="px-4 font-mono text-sm text-amber-300">{type}</td>
                    <td className="px-4 py-2.5 pr-6 text-slate-300">{text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {!full && <Link href="/docs" className="btn-ghost mt-6 h-12 px-5">{t.docs.full}</Link>}
    </Section>
  );
}
