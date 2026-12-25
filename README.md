# AutoBridge API

Landing page, live playground, documentation and a working `/v1` API. Next.js (App Router), TypeScript, Tailwind CSS.

Created by [Amar Abdurrahmani](https://amarabdurrahmani.com) · [GitHub](https://github.com/AmarAbdurrahmani) · [LinkedIn](https://www.linkedin.com/in/amar-abdurrahmani-48bb7a36b)

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Node.js 20.9 or newer is required.

## Deploy it

Install Git, Node.js and the [GitHub CLI](https://cli.github.com), then double-click `deploy.bat` (Windows) or run `./deploy.sh` (Mac, Linux). On the first run a browser window asks you to sign in to GitHub and Vercel. The script creates `AmarAbdurrahmani/autobridge-api`, pushes the code, sets `KEY_SECRET` and deploys.

## Real and sample listings

Every answer has a `mode`: `live` and `cached` rows are real, `sample` rows are generated.

Germany is real. `lib/scrapers/autoscout24.ts` reads the public search pages of autoscout24.de, keeps each page for 10 minutes and stops for 10 minutes when the site refuses. It says who it is and follows robots.txt. AutoScout24's terms of use still apply, so get their written permission or a data licence before you sell this data. autoscout24.ch answers with a bot check and is not read.

All other markets, `/v1/cars`, `/makes` and `/models` use sample data from `lib/cars.ts`. The vehicle counts in `lib/markets.ts` are fixed numbers. To add a market:

1. Write a source like `lib/scrapers/autoscout24.ts`, add it to `sources` in `lib/scrapers/cars.ts` and set `live: true` in `lib/markets.ts`.
2. Update the totals in `lib/markets.ts`.
3. When every market is real, set `NEXT_PUBLIC_DATA_MODE=live` to hide the sample notice in the checkout.

## Where things are

| What | File |
| --- | --- |
| Name, contacts, links | `lib/site.ts` |
| Countries, sources, totals | `lib/markets.ts` |
| Texts in 6 languages | `lib/i18n/` |
| Prices and limits | `lib/plans.ts` |
| Checkout | `components/checkout-modal.tsx`, `lib/checkout/`, `app/api/checkout/` |
| Endpoints shown in the docs | `lib/endpoints.ts` |
| API | `app/v1/[...path]/route.ts` |
| Free keys and limits | `lib/keys.ts`, `app/api/keys/route.ts` |

## Settings

See `.env.example`. Sign-up emails are not stored: set `LEAD_WEBHOOK_URL` to receive them. The request counter lives in memory per server instance, so use Redis or a database before you sell limits.

## Payments

Payments stay off until you add your details in Vercel (Project, Settings, Environment Variables) and deploy again. Until then the checkout offers WhatsApp instead. **Connect real listings before you charge anyone.**

**Crypto.** Set `WALLET_TRC20`, `WALLET_BEP20` (used for USDT and USDC) and `WALLET_BTC`. Check each address twice: payments go straight to it and cannot be reversed. Every checkout gets its own exact amount, up to 1 dollar below the USD price, which ties the payment to the customer. `POST /api/checkout/crypto` looks the transaction up on TronGrid, BNB Smart Chain or mempool.space and creates the key only if address, coin, amount, time and confirmations are right.

**Card, with Creem.** Create three products, then set `CREEM_API_KEY` and the three `CREEM_PRODUCT_...` ids. Keys that start with `creem_test_` use the test system.

**Card, with Paddle.** Create three prices, then set `PADDLE_API_KEY`, `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` and the three `NEXT_PUBLIC_PADDLE_PRICE_...` ids. The card tab stays off until all five are set, because the API key is needed to confirm a payment and issue the key. In Paddle, set the default payment link to `https://your-domain/checkout/pay` and get the domain approved. If both providers are set, Creem is used.

After a card payment the customer returns to `/checkout/done`, which asks the provider for the status and shows the key.

Before you sell at volume:

- A key works for 31 days. Use one-time products. For automatic renewals, add a webhook that issues the next key.
- The card price and currency come from the product you create at Creem or Paddle, so keep them equal to `lib/plans.ts`.
- Used transactions and request counts are kept in memory. Move both to a database.
- Set `LEAD_WEBHOOK_URL` so that you have a record of every payment and key.
