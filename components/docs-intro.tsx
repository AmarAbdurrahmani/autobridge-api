"use client";

import { endpoints } from "@/lib/endpoints";
import { useOrigin } from "./app-provider";
import { Code } from "./code";
import { CopyButton } from "./ui";

const errors: [string, string, string][] = [
  ["400", "bad_page, bad_limit, missing_id, missing_make", "A parameter is missing or out of range."],
  ["401", "invalid_key, expired_key", "The key is wrong or has expired."],
  ["403", "market_not_in_plan", "The key was created for another market."],
  ["404", "unknown_market, unknown_make, listing_not_found, not_found", "The thing you asked for does not exist."],
  ["429", "rate_limited", "The limit is used up. Wait until X-RateLimit-Reset."],
  ["503", "source_unavailable, try_again", "The source site or the key check is not answering. Try again in a few minutes."],
];

export function DocsIntro() {
  const origin = useOrigin();
  const js = `const res = await fetch("${origin}/v1/de/cars?make=bmw", {\n  headers: { "x-api-key": "YOUR_KEY" },\n});\nconst { total, rows } = await res.json();`;
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Documentation</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">Every endpoint is a GET request that answers with JSON. The forms below send real requests, so you can try each one before you write any code.</p>
      <nav aria-label="Endpoints" className="mt-7 flex flex-wrap gap-2">
        {[...endpoints.map((e) => [e.id, e.path]), ["fields", "Fields"], ["errors", "Errors"]].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="flex h-10 items-center rounded-full border border-slate-200 bg-slate-50 px-4 font-mono text-[13px] text-slate-800 hover:border-blue-400 hover:text-slate-900">{label}</a>
        ))}
      </nav>
      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        <section className="glass min-w-0 p-6 sm:p-7">
          <h2 className="text-xl font-bold">Quickstart</h2>
          <p className="mt-2 leading-relaxed text-slate-600">Create a free key on the home page and send it in the <code className="font-mono text-sm text-slate-900">x-api-key</code> header. The base address is <code className="font-mono text-sm break-all text-slate-900">{origin}/v1</code>.</p>
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
            <div className="flex h-12 items-center justify-between border-b border-slate-200 pr-2 pl-4 text-[13px] text-slate-500"><span>JavaScript</span><CopyButton text={js} label="JavaScript" /></div>
            <Code code={js} lang="sh" numbers={false} label="JavaScript" />
          </div>
          <p className="mt-5 leading-relaxed text-slate-600">A free key allows 100 requests a day. Each response reports the state of your limit in <code className="font-mono text-sm text-slate-900">X-RateLimit-Remaining</code> and <code className="font-mono text-sm text-slate-900">X-RateLimit-Reset</code>.</p>
        </section>
        <section id="errors" className="glass min-w-0 p-6 sm:p-7">
          <h2 className="text-xl font-bold">Errors</h2>
          <p className="mt-2 leading-relaxed text-slate-600">Errors use the matching HTTP status and a body with <code className="font-mono text-sm text-slate-900">error.code</code> and <code className="font-mono text-sm text-slate-900">error.message</code>.</p>
          <dl className="mt-4 divide-y divide-slate-200">
            {errors.map(([status, codes, text]) => (
              <div key={status} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3 py-3">
                <dt className="font-mono text-sm font-semibold text-rose-700">{status}</dt>
                <dd><p>{text}</p><p className="mt-0.5 font-mono text-xs leading-relaxed text-slate-500">{codes}</p></dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
