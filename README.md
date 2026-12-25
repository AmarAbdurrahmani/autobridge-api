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

## The listings are sample data

`lib/cars.ts` generates cars from a small catalogue, and `app/cars/[file]` draws their pictures. The vehicle counts in `lib/markets.ts` are fixed numbers. To go live:

1. Replace `searchCars()`, `searchAll()`, `getListing()`, `listMakes()` and `listModels()` in `lib/cars.ts` with calls to your own data. Keep the return types and nothing else has to change.
2. Update the totals in `lib/markets.ts`.
3. Set `NEXT_PUBLIC_DATA_MODE=live` to hide the notice under the playground.

## Where things are

| What | File |
| --- | --- |
| Name, contacts, links | `lib/site.ts` |
| Countries, sources, totals | `lib/markets.ts` |
| Texts in 6 languages | `lib/i18n/` |
| Prices | `components/pricing.tsx` |
| Endpoints shown in the docs | `lib/endpoints.ts` |
| API | `app/v1/[...path]/route.ts` |
| Free keys and limits | `lib/keys.ts`, `app/api/keys/route.ts` |

## Settings

See `.env.example`. Sign-up emails are not stored: set `LEAD_WEBHOOK_URL` to receive them. The request counter lives in memory per server instance, so use Redis or a database before you sell limits. Paid plans open WhatsApp; there is no checkout.
