"use client";

import { Check } from "lucide-react";
import { useApp, useOrigin } from "./app-provider";
import { Code } from "./code";
import { CopyButton } from "./ui";

/** A finished key with its copy button and a first request. */
export function KeyReady({ apiKey, cc = "de", mailed = false }: { apiKey: string; cc?: string; mailed?: boolean }) {
  const { t } = useApp();
  const origin = useOrigin();
  return (
    <div role="status">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700"><Check className="size-4" /></span>
        <div>
          <p className="font-display text-lg font-bold text-slate-900">{t.form.done}</p>
          <p className="text-sm text-slate-600">{t.form.doneSub}{mailed && ` ${t.form.mailed}`}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5 pl-3">
        <code data-testid="api-key" className="no-bar min-w-0 flex-1 overflow-x-auto font-mono text-[13px] whitespace-nowrap text-slate-900">{apiKey}</code>
        <CopyButton text={apiKey} label="API key" />
      </div>
      <div className="mt-2 overflow-hidden rounded-xl border border-slate-200">
        <Code code={`curl "${origin}/v1/${cc}/cars" \\\n  -H "x-api-key: ${apiKey}"`} lang="sh" numbers={false} label="cURL" className="max-h-28 !py-3" />
      </div>
    </div>
  );
}
