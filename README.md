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

## Where the listings come from

Every row is a real advert. `live: true` marks a connected market, and `mode` is `live` (read in the last 10 minutes), `cached` (older) or `none` (not connected, no rows).

Connected: Germany, Italy, France, Austria, Belgium, the Netherlands, Spain and Luxembourg. `lib/scrapers/autoscout24.ts` reads the public search pages of AutoScout24, keeps each page for 10 minutes and stops for 10 minutes when a site refuses. It says who it is and follows robots.txt. AutoScout24's terms of use still apply, so get their written permission or a data licence before you sell this data.

Not connected, and why:

- **Switzerland:** autoscout24.ch answers with a bot check.
- **South Korea:** the robots.txt of api.encar.com and ci.encar.com closes both to all automated access.
- **Kosovo and Albania:** the robots.txt of MerrJep prohibits collecting content for price or listing aggregation.
- **The others** have no source yet.

### Partner feeds for all other markets

Every market that does not come from AutoScout24 shows listings that you send yourself, from a source that allows it. Set `ADMIN_INGEST_SECRET`, copy `feed.example.json`, fill in real listings and send the file:

```sh
curl -X POST https://your-domain/api/v1/ingest -H "x-admin-secret: YOUR_SECRET" -H "Content-Type: application/json" --data-binary @feed-ch.json
```

- Each delivery replaces the market's earlier listings and stays in Upstash (`listings:<cc>`) for 24 hours. After that the market shows "Coming soon" until the next delivery.
- At most 500 listings, each with all 13 fields. If one is wrong, nothing is saved and the answer names the row and the fields. An empty `rows` list removes the market's listings.
- The title `t` must contain the make, for example "2021 BMW X5", because `?make=` searches the title.
- Send only listings and photos you may publish. Do not send pages collected from sites that forbid it, such as the ones above. Check data licences too: Auto.dev, for example, covers only the USA and does not allow passing its data on through an API without an Enterprise agreement.

### Import a CSV file

A dealer can usually export the stock as CSV (in Excel: Save As, "CSV UTF-8"). `feed.example.csv` has the column names for a dealer who has no export. Put the file into `feeds/`, which git ignores, and run:

```sh
node scripts/import-csv.mjs feeds/dealer.csv xk
```

This only shows the result: which column became which field, the first rows, and the rows that are left out with the reason. Add `--send` to publish it for 24 hours. It replaces the market's earlier listings, so put several dealers of one market into one file.

- The columns are found by name in the languages of the markets. If one is missed, name it: `--map city=Branch`. The fields are `id`, `t` (title), `make`, `model`, `variant`, `p` (price), `cur`, `eur`, `y` (year), `km`, `miles`, `f` (fuel), `g` (gearbox), `city`, `img` and `u` (link).
- For values that are the same in every row: `--city Name`, `--link https://dealer.example/cars`, `--cur EUR` and `--source "Dealer name"`.
- Prices are turned into euros with the daily rates of the European Central Bank (hryvnia: National Bank of Ukraine). There is no rate for the Moroccan dirham, so those files need a column `EUR`.
- Node.js 22.18 or newer is required.

### Several dealer files at once

`node scripts/map-dealer-feeds.mjs` reads every CSV and XML file in `feeds/` and writes one clean file per country, `feeds/ready-<cc>.csv`, for the import above. The country comes from a country column or from the file name, for example `feeds/auto-ilir-xk.csv`. Rows without an `https` link, a photo that opens or another needed value are left out and listed with the reason in `feeds/skipped.csv`. For dealers who leave out the city, add `--city xk=Prizren`. It sends nothing.

### Real listings from public sources

`node scripts/fetch-real-feeds.mjs` writes `feeds/real-<cc>.csv` from sources that document public reuse. So far that is the United States only: vehicles the US government sells on GSA Auctions. The price is the highest bid so far, which every title says. On Vercel, `/api/cron/us-feed` does all of this by itself twice a day, as set in `vercel.json`; it needs `CRON_SECRET` and `GSA_API_KEY`. It leaves a feed from a US dealer alone, and when GSA does not answer it keeps the listings from before until their 24 hours are over. GSA's conditions: no sign of being affiliated with GSA, no logo, no bid button. For daily use put a free key from https://api.data.gov/signup/ into `.env.local` as `GSA_API_KEY`.

The vehicle counts in `lib/markets.ts` are fixed reference numbers, and 0 means that there is none. To add a market, write a source like `lib/scrapers/autoscout24.ts`, and use it in `lib/scrapers/cars.ts`.

## Where things are

| What | File |
| --- | --- |
| Name, contacts, links | `lib/site.ts` |
| Countries, sources, totals | `lib/markets.ts` |
| Texts in 6 languages | `lib/i18n/` |
| Prices and limits | `lib/plans.ts` |
| Checkout | `components/checkout-modal.tsx`, `lib/checkout/`, `app/api/checkout/`, `app/api/payments/` |
| Invoices | `lib/invoices.ts`, `lib/invoice-pdf.ts`, `app/api/invoices/` |
| Endpoints shown in the docs | `lib/endpoints.ts` |
| API | `app/v1/[...path]/route.ts` |
| Free keys and limits | `lib/keys.ts`, `lib/store.ts`, `lib/mail.ts`, `app/api/keys/create/route.ts` |

## Settings

See `.env.example`. With the two `UPSTASH_` variables, each email address gets one free key, saved in Upstash Redis, and requests are counted there. With `RESEND_API_KEY` the key is also emailed. To reach customers, verify a domain in Resend and set `RESEND_FROM`. Without these variables the key is only shown on the page and requests are counted in memory.

## Payments

Payments stay off until you add your details in Vercel (Project, Settings, Environment Variables) and deploy again. Until then the checkout offers WhatsApp instead. **Connect real listings before you charge anyone.**

**Crypto, with NOWPayments.** Set `NOWPAYMENTS_API_KEY` and `NOWPAYMENTS_IPN_SECRET`; the Upstash variables must be set too. The checkout makes a payment page in US dollars and the customer picks the coin there. NOWPayments reports to `/api/payments/nowpayments/webhook`. A signed `finished` payment that matches the order activates the key, writes the invoice and emails both. Partial, repeated and wrong-asset deposits activate nothing: they are held for you to check, as NOWPayments advises, and appear in the logs and at `LEAD_WEBHOOK_URL`.

**Invoices.** Every crypto payment gets a numbered invoice in Upstash. `/api/invoices/<id>/pdf` makes the PDF. Customers find it after paying, in the email and on `/invoices`, which opens with their API key. The seller on it comes from `lib/site.ts`. Paddle sends the invoices for card payments.

**Card, with Creem.** Create six products, one per plan and billing period, then set `CREEM_API_KEY` and the six `CREEM_PRODUCT_...` ids. Keys that start with `creem_test_` use the test system.

**Card, with Paddle.** Create six prices, one per plan and billing period, then set `PADDLE_API_KEY`, `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` and the six `NEXT_PUBLIC_PADDLE_PRICE_..._MONTHLY` and `..._YEARLY` ids. A plan cannot be paid by card until its price, the token and the API key are set, because the API key is needed to confirm a payment and issue the key. In Paddle, set the default payment link to `https://your-domain/checkout/pay` and get the domain approved. If both providers are set, Creem is used.

**Paddle subscriptions.** In Paddle, create a notification destination for `https://your-domain/api/webhooks/paddle` with the event `transaction.completed`, and set its secret as `PADDLE_WEBHOOK_SECRET`. The Upstash variables must be set too. After each paid renewal the customer's key stays the same and works until the end of the new period. Without the webhook a key stops after its first period, even if Paddle keeps charging.

After a card payment the customer returns to `/checkout/done`, which asks the provider for the status and shows the key.

Before you sell at volume:

- A monthly key works for 31 days, a yearly key for 366. A year costs six months (`YEARLY_MONTHS` in `lib/plans.ts`). Creem has no renewal webhook here, so use one-time products there.
- The card price and currency come from the product you create at Creem or Paddle, so keep them equal to `lib/plans.ts`.
- Set `LEAD_WEBHOOK_URL` so that you have a record of every payment and key.
