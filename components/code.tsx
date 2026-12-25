"use client";

import { memo, useEffect, useMemo, useRef } from "react";

const TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)|([{}[\],])/g;

function paintJson(line: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const cls = m[2] !== undefined ? "text-sky-300" : m[1] ? "text-emerald-300" : m[3] ? "text-violet-300" : m[4] ? "text-amber-300" : "text-slate-400";
    out.push(<span key={m.index} className={cls}>{m[1] && m[2] !== undefined ? m[1] : m[0]}</span>);
    if (m[1] && m[2] !== undefined) out.push(m[2]);
    last = m.index + m[0].length;
  }
  out.push(line.slice(last));
  return out;
}

function paintShell(line: string) {
  return line.split(/("[^"]*"|'[^']*'|^\s*#.*$|\bcurl\b|\s-{1,2}[A-Za-z-]+)/g).map((part, i) => {
    const cls = /^\s*#/.test(part) ? "text-slate-400" : /^["']/.test(part) ? "text-emerald-300" : part === "curl" ? "text-sky-300" : /^\s-/.test(part) ? "text-amber-300" : "";
    return <span key={i} className={cls}>{part}</span>;
  });
}

function paintYaml(line: string) {
  const m = /^(\s*-?\s*[\w-]+:)(.*)$/.exec(line);
  return m ? <><span className="text-sky-300">{m[1]}</span><span className="text-emerald-300">{m[2]}</span></> : line;
}

const painters = { json: paintJson, sh: paintShell, yml: paintYaml };

type Props = { code: string; lang: keyof typeof painters; activeRow?: number | null; numbers?: boolean; className?: string; label: string };

/** Highlighted, scrollable code. For a cars response, `activeRow` marks and scrolls to that row. */
export const Code = memo(function Code({ code, lang, activeRow = null, numbers = true, className = "", label }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => {
    let row = -1;
    return code.split("\n").map((text) => {
      if (text === "    {") row++;
      const own = row >= 0 && text.startsWith("    ") ? row : -1;
      return { text, own };
    });
  }, [code]);

  useEffect(() => {
    const el = box.current;
    if (!el || activeRow === null) return;
    const target = el.querySelector<HTMLElement>(`[data-row="${activeRow}"]`);
    if (target) el.scrollTo({ top: target.offsetTop - 40, behavior: "smooth" });
  }, [activeRow, code]);

  return (
    <div ref={box} tabIndex={0} role="region" aria-label={label} className={`scroll-slim relative overflow-auto bg-[#050812]/70 py-4 font-mono text-[12.5px] leading-[1.7] text-slate-300 ${className}`}>
      <pre className="w-max min-w-full font-mono">
        {lines.map(({ text, own }, i) => (
          <div key={i} data-row={own >= 0 ? own : undefined} className={`pr-6 ${own >= 0 && own === activeRow ? "bg-cyan-300/10" : ""}`}>
            {numbers && <span aria-hidden className="mr-5 inline-block w-11 text-right text-slate-600 select-none">{i + 1}</span>}
            {!numbers && <span aria-hidden className="inline-block w-4" />}
            {painters[lang](text)}
          </div>
        ))}
      </pre>
    </div>
  );
});
