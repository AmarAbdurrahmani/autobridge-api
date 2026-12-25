import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/site";

export const legalPages = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/refund-policy", label: "Refund Policy" },
];

const link = "font-medium text-cyan-200 underline decoration-cyan-300/40 underline-offset-4 hover:text-white";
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
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{legalPages.find((p) => p.href === path)!.label}</h1>
      <p className="mt-4 text-sm text-slate-400">Last updated: 25 December 2026</p>
      <nav aria-label="Legal pages" className="mt-6 flex flex-wrap gap-2">
        {legalPages.map((p) => (
          <Link key={p.href} href={p.href} aria-current={p.href === path ? "page" : undefined}
            className="flex h-10 items-center rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-slate-200 hover:border-cyan-400/40 hover:text-white aria-[current=page]:border-cyan-300/60 aria-[current=page]:bg-cyan-300/15 aria-[current=page]:text-white">{p.label}</Link>
        ))}
      </nav>
      <div className="glass mt-8 p-6 leading-relaxed sm:p-10">
        <div className="text-lg text-slate-200">{intro}</div>
        {sections.map(([title, body], i) => (
          <section key={title} className="mt-8 border-t border-white/10 pt-7">
            <h2 className="text-xl font-bold">{i + 1}. {title}</h2>
            <div className="mt-3 grid gap-3 [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:pl-5">{body}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
