"use client";

import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useApp } from "./app-provider";

export function Flag({ cc, className = "size-5" }: { cc: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/flags/${cc}.svg`} alt="" width={20} height={20} className={`${className} shrink-0 rounded-full ring-1 ring-white/20`} />;
}

export function Logo({ large = false }: { large?: boolean }) {
  return (
    <Link href="/" aria-label="AutoBridge API" className="flex shrink-0 items-center gap-2.5">
      <svg viewBox="0 0 34 24" className={large ? "h-8" : "h-6"} fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path className="stroke-cyan-300" d="M9 2C5.500 2 6 4.500 6 7.500S5.500 12 2 12C5.500 12 6 13.500 6 16.500S5.500 22 9 22" />
        <path className="stroke-cyan-300" d="M25 2c3.500 0 3 2.500 3 5.500S28.500 12 32 12C28.500 12 28 13.500 28 16.500S28.500 22 25 22" />
        <path className="stroke-white" d="M11 16a6 6 0 0 1 12 0" />
      </svg>
      <span className={`font-display font-extrabold tracking-tight text-white ${large ? "text-2xl" : "text-[17px]"}`}>AUTOBRIDGE</span>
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
      className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-3 text-[13px] font-medium text-slate-200 transition hover:border-cyan-400/40 hover:text-white ${className}`}
    >
      {done ? <Check className="size-3.5 text-emerald-300" /> : <Copy className="size-3.5" />}
      <span aria-live="polite">{done ? t.form.copied : t.form.copy}</span>
    </button>
  );
}

export function SectionHead({ kicker, a, b, sub, center = false }: { kicker: string; a: string; b: string; sub?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-sm font-semibold text-cyan-300">{kicker}</p>
      <h2 className="mt-3 text-3xl leading-[1.12] font-extrabold tracking-tight sm:text-[2.75rem]">
        {a} <span className="text-cyan-300">{b}</span>
      </h2>
      {sub && <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">{sub}</p>}
    </div>
  );
}

export function Section({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return <section id={id} className={`mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24 ${className}`}>{children}</section>;
}

export function LiveDot({ label = "LIVE" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-emerald-300">
      <span className="relative flex size-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-70" />
        <span className="relative size-2 rounded-full bg-emerald-400" />
      </span>
      {label}
    </span>
  );
}
