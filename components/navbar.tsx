"use client";

import { ArrowRight, Check, ChevronDown, Globe, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { locales } from "@/lib/i18n";
import { markets } from "@/lib/markets";
import { useApp } from "./app-provider";
import { Flag, Logo } from "./ui";

type Open = "markets" | "language" | "menu" | null;

export function Navbar() {
  const { t, locale, setLocale, setMarket, country } = useApp();
  const [open, setOpen] = useState<Open>(null);
  const bar = useRef<HTMLElement>(null);
  const toggle = (which: Open) => setOpen((o) => (o === which ? null : which));
  const close = () => setOpen(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && setOpen(null);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const links = [
    [t.nav.how, "/#how"], [t.nav.demo, "/#playground"], [t.nav.docs, "/#docs"],
    [t.nav.pricing, "/#pricing"], [t.nav.services, "/#services"], [t.nav.faq, "/#faq"],
  ];

  const marketLinks = markets.map((m) => (
    <Link key={m.cc} href="/#playground" onClick={() => { setMarket(m.cc); close(); }}
      className="flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm text-slate-800 hover:bg-blue-50 hover:text-slate-900">
      <Flag cc={m.cc} />
      <span className="truncate">{country(m.cc)}</span>
      {m.isNew && <span className="ml-auto text-[11px] font-semibold text-violet-700">NEW</span>}
    </Link>
  ));

  return (
    <header ref={bar} className="sticky top-3 z-50 mx-auto w-full max-w-7xl px-3 sm:px-6">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-8 focus:z-10 focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:font-semibold focus:text-white">{t.nav.skip}</a>
      <div className="flex h-16 items-center gap-2 rounded-2xl border border-blue-100/80 bg-white/80 pr-2.5 pl-4 shadow-[0_8px_32px_rgba(37,99,235,0.08)] backdrop-blur-xl">
        <Logo />
        <nav aria-label="Main" className="mx-auto hidden items-center text-[14px] font-medium xl:flex">
          <button type="button" aria-expanded={open === "markets"} aria-controls="nav-markets" onClick={() => toggle("markets")}
            className="flex h-10 cursor-pointer items-center gap-1 rounded-lg px-3 whitespace-nowrap text-slate-600 hover:text-slate-900">
            {t.nav.markets}<ChevronDown className={`size-4 transition-transform ${open === "markets" ? "rotate-180" : ""}`} />
          </button>
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="flex h-10 items-center rounded-lg px-3 whitespace-nowrap text-slate-600 hover:text-slate-900">{label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <button type="button" aria-label={`${t.nav.language}: ${locale.toUpperCase()}`} aria-expanded={open === "language"} aria-controls="nav-language" onClick={() => toggle("language")}
            className="flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-[13px] font-semibold text-slate-800 hover:border-blue-400 hover:text-slate-900">
            <Globe className="size-4 text-blue-600 max-[374px]:hidden" />{locale.toUpperCase()}
          </button>
          <Link href="/#get-key" onClick={close} className="btn-primary hidden h-11 px-4 text-sm whitespace-nowrap sm:inline-flex">{t.nav.cta}<ArrowRight className="size-4" /></Link>
          <button type="button" aria-label={t.nav.menu} aria-expanded={open === "menu"} aria-controls="nav-menu" onClick={() => toggle("menu")}
            className="grid size-11 cursor-pointer place-items-center rounded-xl border border-slate-200 text-slate-800 xl:hidden">
            {open === "menu" ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open === "markets" && (
        <div id="nav-markets" className="menu-panel animate-rise absolute inset-x-6 top-[4.5rem] mx-auto hidden max-w-4xl grid-cols-4 gap-0.5 xl:grid">{marketLinks}</div>
      )}
      {open === "language" && (
        <ul id="nav-language" className="menu-panel animate-rise absolute top-[4.5rem] right-6 w-48">
          {locales.map((l) => (
            <li key={l.code}>
              <button type="button" lang={l.code} aria-current={l.code === locale} onClick={() => { setLocale(l.code); close(); }}
                className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-sm text-slate-800 hover:bg-blue-50 hover:text-slate-900">
                <span className="w-6 font-mono text-xs text-slate-900">{l.code.toUpperCase()}</span>{l.name}
                {l.code === locale && <Check className="ml-auto size-4 text-blue-600" />}
              </button>
            </li>
          ))}
        </ul>
      )}
      {open === "menu" && (
        <div id="nav-menu" className="menu-panel animate-rise scroll-slim absolute inset-x-3 top-[4.5rem] max-h-[calc(100dvh-6.5rem)] overflow-y-auto sm:inset-x-6 xl:hidden">
          <nav aria-label="Main">
            {links.map(([label, href]) => (
              <Link key={href} href={href} onClick={close} className="flex h-12 items-center rounded-lg px-3 font-medium text-slate-900 hover:bg-blue-50">{label}</Link>
            ))}
          </nav>
          <Link href="/#get-key" onClick={close} className="btn-primary my-2 h-12 w-full sm:hidden">{t.nav.cta}<ArrowRight className="size-4" /></Link>
          <p className="mt-2 border-t border-slate-200 px-3 pt-4 pb-1 text-sm font-semibold text-slate-500">{t.nav.markets}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3">{marketLinks}</div>
        </div>
      )}
    </header>
  );
}
