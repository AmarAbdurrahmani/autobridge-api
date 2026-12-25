"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { dictionaries, isLocale, type Dict, type Locale } from "@/lib/i18n";
import { byCc, defaultMarket, type Market } from "@/lib/markets";
import { site } from "@/lib/site";

const STORE = "autobridge-locale";
const listeners = new Set<() => void>();
let current: Locale | undefined;

function readLocale(): Locale {
  if (!current) {
    let saved: string | null = null;
    try { saved = localStorage.getItem(STORE); } catch {}
    current = isLocale(saved) ? saved : "en";
  }
  return current;
}
const subscribe = (fn: () => void) => (listeners.add(fn), () => void listeners.delete(fn));

type Ctx = {
  t: Dict;
  locale: Locale;
  setLocale: (l: Locale) => void;
  market: Market;
  setMarket: (cc: string) => void;
  /** Country codes that have listings now. */
  live: string[];
  /** Fills {n} and {list} in a text with the number and the names of the live countries. */
  withLive: (text: string) => string;
  country: (cc: string) => string;
  num: (n: number, decimals?: number) => string;
  money: (n: number, cur: string) => string;
};
const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ live, children }: { live: string[]; children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, readLocale, () => "en" as Locale);
  const [market, setMarketState] = useState<Market>(defaultMarket);

  useEffect(() => { document.documentElement.lang = locale; }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    current = next;
    try { localStorage.setItem(STORE, next); } catch {}
    listeners.forEach((fn) => fn());
  }, []);
  const setMarket = useCallback((cc: string) => setMarketState(byCc.get(cc) ?? defaultMarket), []);

  const value = useMemo<Ctx>(() => {
    const names = locale === "en" ? null : new Intl.DisplayNames([locale], { type: "region" });
    const format = new Intl.NumberFormat(locale === "en" ? "en-US" : locale, { useGrouping: "always" } as Intl.NumberFormatOptions);
    const country = (cc: string) => names?.of(cc.toUpperCase()) ?? byCc.get(cc)?.name ?? cc;
    const list = new Intl.ListFormat(locale === "en" ? "en-GB" : locale).format(live.map(country));
    return {
      live, withLive: (text) => text.replace("{n}", String(live.length)).replace("{list}", list),
      t: dictionaries[locale], locale, setLocale, market, setMarket,
      country,
      num: (n, decimals) => (decimals ? n.toLocaleString(locale === "en" ? "en-US" : locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : format.format(n)),
      money: (n, cur) => `${cur} ${format.format(n)}`,
    };
  }, [locale, market, live, setLocale, setMarket]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

const never = () => () => {};
/** The address this page is served from, so copied commands work as they are. */
export const useOrigin = () => useSyncExternalStore(never, () => window.location.origin, () => site.url);
