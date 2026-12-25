import { CheckoutEventNames, initializePaddle, type Paddle } from "@paddle/paddle-js";

/** Client-side tokens start with live_ or test_. Anything else, like a placeholder, counts as not set. */
const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN?.trim() ?? "";
export const paddleReady = /^(live|test)_/.test(token);

let loading: Promise<Paddle | undefined> | undefined;

/** Loads Paddle.js once. On a page opened with ?_ptxn= it also opens that payment by itself. */
export function loadPaddle() {
  if (!paddleReady) return Promise.resolve(undefined);
  loading ??= initializePaddle({
    token,
    environment: token.startsWith("test_") ? "sandbox" : "production",
    eventCallback: (e) => {
      // A full page load is wanted here: it also removes the Paddle window.
      if (e.name === CheckoutEventNames.CHECKOUT_COMPLETED && e.data?.transaction_id) {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`/checkout/done?provider=paddle&id=${e.data.transaction_id}`);
      }
    },
  }).catch((err) => {
    loading = undefined;
    throw err;
  });
  return loading;
}
