"use client";

import { useEffect } from "react";
import { loadPaddle, paddleReady } from "@/lib/checkout/paddle-client";
import { checkoutText } from "@/lib/i18n/checkout";
import { useApp } from "./app-provider";

/** The default payment link in Paddle points here. Paddle.js reads ?_ptxn= and opens the payment window by itself. */
export function PaddlePay() {
  const { locale } = useApp();
  useEffect(() => { loadPaddle().catch((err) => console.error("Paddle did not load:", err)); }, []);
  return (
    <div className="grid min-h-[62vh] place-content-center px-4 text-center">
      <h1 className="text-2xl font-bold">{paddleReady ? checkoutText[locale].cardWait : checkoutText[locale].errors.not_configured}</h1>
    </div>
  );
}
