"use client";

import { Globe, Mail } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { checkoutText } from "@/lib/i18n/checkout";
import { markets } from "@/lib/markets";
import { site, waLink } from "@/lib/site";
import { useApp } from "./app-provider";
import { BrandIcon } from "./brand-icon";
import { Flag, Logo } from "./ui";

const link = "inline-flex min-h-8 items-center gap-2.5 text-[15px] text-slate-600 hover:text-slate-900";

export function Footer() {
  const { t, locale, country, setMarket } = useApp();
  const hello = waLink("Hi Amar, I have a question about the AutoBridge API.");
  const product: [string, string][] = [[t.nav.markets, "/#stats"], [t.nav.how, "/#how"], [t.nav.demo, "/#playground"], [t.nav.pricing, "/#pricing"], [t.nav.services, "/#services"], [t.nav.faq, "/#faq"]];
  const contacts: [ReactNode, string, string][] = [
    [<Globe key="i" className="size-4" />, `${t.footer.portfolio} (${site.portfolioLabel})`, site.portfolio],
    [<BrandIcon key="i" name="github" className="size-4" />, `GitHub (${site.githubLabel})`, site.github],
    [<BrandIcon key="i" name="linkedin" className="size-4" />, "LinkedIn", site.linkedin],
    [<BrandIcon key="i" name="whatsapp" className="size-4" />, `WhatsApp (${site.whatsapp})`, hello],
    [<Mail key="i" className="size-4" />, site.email, `mailto:${site.email}`],
  ];
  const legal: [string, string][] = [[t.footer.terms, "/terms"], [t.footer.privacy, "/privacy"], [t.footer.refund, "/refund-policy"], [checkoutText[locale].invoices, "/invoices"]];
  const head = "font-sans text-sm font-semibold text-slate-500";
  return (
    <footer id="contact" className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6">
      <div className="glass p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-8 border-b border-slate-200 pb-9">
          <div className="max-w-lg">
            <Logo large />
            <p className="mt-4 text-lg text-slate-800">{t.footer.tag}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="mr-1 text-[15px] text-slate-600">{t.footer.talk}</span>
            <a href={hello} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${site.whatsapp}`} className="btn-ghost size-12 !rounded-full text-emerald-700"><BrandIcon name="whatsapp" /></a>
            <a href={`mailto:${site.email}`} aria-label={`Email ${site.email}`} className="btn-ghost size-12 !rounded-full"><Mail className="size-5" /></a>
          </div>
        </div>
        <div className="grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-[0.7fr_0.8fr_1.5fr_1.6fr]">
          <div>
            <h2 className={head}>{t.footer.product}</h2>
            <ul className="mt-3">{product.map(([label, href]) => <li key={href}><Link href={href} className={link}>{label}</Link></li>)}</ul>
          </div>
          <div>
            <h2 className={head}>{t.footer.dev}</h2>
            <ul className="mt-3">
              <li><Link href="/docs" className={link}>{t.nav.docs}</Link></li>
              <li><Link href="/docs#market-cars" className={link}>GET /{"{cc}"}/cars</Link></li>
              <li><Link href="/docs#fields" className={link}>JSON schema</Link></li>
              <li><a href="/openapi.json" className={link}>openapi.json</a></li>
            </ul>
            <h2 className={`${head} mt-7`}>{t.footer.legal}</h2>
            <ul className="mt-3">{legal.map(([label, href]) => <li key={href}><Link href={href} className={link}>{label}</Link></li>)}</ul>
          </div>
          <div>
            <h2 className={head}>{t.footer.creator}</h2>
            <p className="mt-3 font-display text-xl font-bold text-slate-900">{site.creator}</p>
            <ul className="mt-2">
              {contacts.map(([icon, label, href]) => (
                <li key={href}><a href={href} className={`${link} break-all`} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}><span className="text-slate-900">{icon}</span>{label}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={head}>{t.nav.markets}</h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4">
              {markets.map((m) => <li key={m.cc}><Link href="/#playground" onClick={() => setMarket(m.cc)} className={link}><Flag cc={m.cc} className="size-4" /><span>{country(m.cc)}</span></Link></li>)}
            </ul>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-6 text-sm text-slate-500">
          <p>© 2026 {site.brand}. {t.footer.rights}</p>
          <p>{t.footer.built} <a href={site.portfolio} target="_blank" rel="noopener noreferrer" className="font-semibold text-slate-800 hover:text-slate-900">{site.creator}</a></p>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppButton() {
  return (
    <a href={waLink("Hi Amar, I have a question about the AutoBridge API.")} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${site.whatsapp}`}
      className="fixed right-4 bottom-4 z-40 grid size-13 place-items-center rounded-full bg-[#25d366] text-[#06210f] shadow-md transition hover:scale-105 sm:right-6 sm:bottom-6">
      <BrandIcon name="whatsapp" className="size-6" />
    </a>
  );
}
