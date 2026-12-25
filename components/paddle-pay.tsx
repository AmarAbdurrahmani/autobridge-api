"use client";

import Script from "next/script";
import { useApp } from "./app-provider";
import { checkoutText } from "@/lib/i18n/checkout";

type PaddleEvent = { name?: string; data?: { transaction_id?: string } };
declare global {
  interface Window {
    Paddle?: { Environment: { set: (env: string) => void }; Initialize: (options: { token: string; eventCallback: (e: PaddleEvent) => void }) => void };
  }
}

/** Paddle.js reads ?_ptxn= from the address and opens the payment window by itself. */
export function PaddlePay() {
  const { locale } = useApp();
  const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
  return (
    <div className="grid min-h-[62vh] place-content-center px-4 text-center">
      <h1 className="text-2xl font-bold">{token ? checkoutText[locale].cardWait : checkoutText[locale].errors.not_configured}</h1>
      {token && (
        <Script src="https://cdn.paddle.com/paddle/v2/paddle.js" onReady={() => {
          if (token.startsWith("test_")) window.Paddle?.Environment.set("sandbox");
          window.Paddle?.Initialize({
            token,
            eventCallback: (e) => {
              // A full page load is wanted here: it also removes the Paddle window.
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              if (e.name === "checkout.completed" && e.data?.transaction_id) window.location.assign(`/checkout/done?provider=paddle&id=${e.data.transaction_id}`);
            },
          });
        }} />
      )}
    </div>
  );
}
