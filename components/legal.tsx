import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/site";

export const legalPages = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/refund-policy", label: "Refund Policy" },
];

const link = "font-medium text-slate-900 underline decoration-slate-300 underline-offset-4 hover:text-slate-900";
export const MailLink = () => <a href={`mailto:${site.email}`} className={`${link} break-all`}>{site.email}</a>;
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return href.startsWith("/")
    ? <Link href={href} className={link}>{children}</Link>
    : <a href={href} target="_blank" rel="noopener noreferrer" className={link}>{children}</a>;
}

/** Shared layout of the terms, privacy and refund pages. */
export function LegalPage({ path, intro, sections }: { path: string; intro: ReactNode; sections: [string, ReactNode][] }) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-14 pb-16 sm:px-6">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{legalPages.find((p) => p.href === path)!.label}</h1>
      <p className="mt-4 text-sm text-slate-500">Last updated: 25 December 2026</p>
      <nav aria-label="Legal pages" className="mt-6 flex flex-wrap gap-2">
        {legalPages.map((p) => (
          <Link key={p.href} href={p.href} aria-current={p.href === path ? "page" : undefined}
            className="flex h-10 items-center rounded-full border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 hover:border-slate-400 hover:text-slate-900 aria-[current=page]:border-slate-900 aria-[current=page]:bg-slate-100 aria-[current=page]:text-slate-900">{p.label}</Link>
        ))}
      </nav>
      <div className="glass mt-8 p-6 leading-relaxed sm:p-10">
        <div className="text-lg text-slate-800">{intro}</div>
        {sections.map(([title, body], i) => (
          <section key={title} className="mt-8 border-t border-slate-200 pt-7">
            <h2 className="text-xl font-bold">{i + 1}. {title}</h2>
            <div className="mt-3 grid gap-3 [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:pl-5">{body}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
