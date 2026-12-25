"use client";

import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Mode } from "@/lib/cars";
import { useApp } from "./app-provider";

export function Flag({ cc, className = "size-5" }: { cc: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/flags/${cc}.svg`} alt="" width={20} height={20} className={`${className} shrink-0 rounded-full ring-1 ring-slate-900/10`} />;
}

/** The brand as a European number plate: blue strip, name, two inspection seals, API. */
export function Logo({ large = false }: { large?: boolean }) {
  const seal = `rounded-full ring-1 ring-inset ${large ? "size-2.5" : "size-[7px]"}`;
  return (
    <Link href="/" aria-label="AutoBridge API" className="inline-flex shrink-0 items-stretch overflow-hidden rounded-md border-[1.5px] border-slate-900/90 bg-white bg-linear-to-b from-white via-white to-slate-200/70 shadow-sm">
      <span aria-hidden className={`flex flex-col items-center justify-center bg-[#1D4ED8] font-mono leading-none font-bold text-white ${large ? "px-2 text-base" : "px-1 text-[11px] sm:px-1.5 sm:text-xs"}`}>{"{ }"}</span>
      <span aria-hidden className={`flex items-center font-display font-extrabold tracking-wider whitespace-nowrap text-slate-900 ${large ? "gap-2 px-2.5 py-1.5 text-lg sm:gap-2.5 sm:px-3.5 sm:text-2xl" : "gap-1.5 px-1.5 py-1 text-[11px] min-[375px]:text-xs sm:gap-2 sm:px-2.5 sm:text-sm"}`}>
        AUTOBRIDGE
        <span className="flex flex-col gap-0.5">
          <span className={`${seal} bg-linear-to-br from-slate-200 to-slate-400 ring-slate-500/50`} />
          <span className={`${seal} bg-linear-to-br from-amber-300 to-amber-500 ring-amber-700/50`} />
        </span>
        API
      </span>
    </Link>
  );
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

export function CopyButton({ text, className = "", label }: { text: string; className?: string; label?: string }) {
  const { t } = useApp();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      aria-label={label ? `${t.form.copy}: ${label}` : undefined}
      onClick={async () => {
        await copyText(text);
        setDone(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setDone(false), 1600);
      }}
      className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-[13px] font-medium text-slate-800 transition hover:border-blue-400 hover:text-slate-900 ${className}`}
    >
      {done ? <Check className="size-3.5 text-emerald-700" /> : <Copy className="size-3.5" />}
      <span aria-live="polite">{done ? t.form.copied : t.form.copy}</span>
    </button>
  );
}

export function SectionHead({ kicker, a, b, sub, center = false }: { kicker: string; a: string; b: string; sub?: string; center?: boolean }) {
  return (
    <div data-reveal className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-sm font-semibold text-blue-600">{kicker}</p>
      <h2 className="mt-3 text-3xl leading-[1.12] font-bold tracking-tight sm:text-[2.75rem]">
        {a} <span className="text-blue-600">{b}</span>
      </h2>
      {sub && <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">{sub}</p>}
    </div>
  );
}

export function Section({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return <section id={id} className={`mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24 ${className}`}>{children}</section>;
}

/** Says whether the rows on screen are real. */
export function LiveDot({ mode, dark = false }: { mode: Mode | "error"; dark?: boolean }) {
  if (mode === "none" || mode === "error") return <span className={`font-mono text-xs font-semibold ${dark ? "text-slate-300" : "text-slate-500"}`}>{mode === "none" ? "COMING SOON" : "OFFLINE"}</span>;
  return (
    <span className={`inline-flex items-center gap-2 font-mono text-xs font-semibold ${dark ? "text-emerald-300" : "text-emerald-700"}`}>
      <span className="relative flex size-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500 opacity-50 [animation-duration:2s]" />
        <span className="relative size-2 rounded-full bg-emerald-500" />
      </span>
      {mode === "live" ? "LIVE" : "CACHED"}
    </span>
  );
}
