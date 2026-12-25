const en = {
  nav: { markets: "Markets", how: "How it works", demo: "Live Demo", docs: "Docs", pricing: "Pricing", services: "Services", faq: "FAQ", cta: "Get a free key", menu: "Menu", skip: "Skip to content", language: "Language" },
  hero: {
    badge: "API for car data · 8 countries live",
    a: "The API for car data.", b: "Real listings from 8 countries.",
    sub: "Built for dealers, importers and marketplaces. Ask one endpoint for any country and get prices, mileage, photos and the link to the original ad as clean JSON. Live now: Germany, Italy, France, Spain, the Netherlands, Belgium, Austria and Luxembourg.",
    figures: "Reference figures per market.",
    readDocs: "Read the docs", openDemo: "Try the live demo",
  },
  form: {
    email: "Your email", market: "Market", all: "All markets", submit: "Get your FREE key", sending: "Creating your key…",
    note: "No card. 100 requests a day, free.", done: "Your key is ready", doneSub: "Copy it now. It is shown only once.",
    copy: "Copy", copied: "Copied", again: "Create another key", bad: "Enter a full email address, like name@company.com.", fail: "The key could not be created. Try again in a moment.",
    mailed: "We also sent it to your email.", resent: "This email already has a key", resentSub: "We sent it to your inbox. Check the spam folder too.",
  },
  play: {
    kicker: "Markets", a: "Open a country.", b: "See what it answers.",
    sub: "Pick a market, filter by make and read the response. Select a car to find its row in the JSON.",
    list: "Markets", preview: "Preview", cars: "cars", loading: "Loading", error: "The request failed.", retry: "Try again",
    off: "This market is not connected yet.", older: "Previous page", newer: "Next page",
  },
  stats: {
    kicker: "Car statistics", a: "How many cars,", b: "market by market.", sub: "Select a bar to open that market in the playground.",
    label: "Vehicles for sale", note: "Reference figures per market, not the number of cars in the API. Only the markets marked LIVE have listings today.", balkans: "Balkans", fresh: "New markets",
  },
  how: {
    kicker: "How it works", a: "How one row", b: "gets made.", sub: "Every site writes its ads differently. You always get the same 13 fields.",
    steps: [
      { t: "Asked", d: "You call one endpoint with a country, a make or a page number." },
      { t: "Cleaned", d: "Fuel, gearbox, price and mileage are read in the local language and turned into fixed values." },
      { t: "Delivered", d: "You get JSON with a photo, a price in euros and the link to the source." },
    ],
    normT: "From the ad to the JSON", normS: "Pick an example or type the words from an ad yourself.", input: "Text in the ad", none: "No fuel or gearbox found in this text",
  },
  bento: [
    { t: "One shape for every country", d: "Write your code once. Adding a market means changing two letters in the URL." },
    { t: "Two prices per car", d: "The price as advertised, and the same price in euros for comparing." },
    { t: "Always the source", d: "Each row names the site it came from and links to it." },
    { t: "Fixed fuel and gearbox values", d: "Four fuels, two gearboxes. Nothing to translate." },
    { t: "Works from the browser", d: "CORS is open, so a static page can call it without a server." },
    { t: "OpenAPI file included", d: "Import openapi.json into Postman or generate a client." },
  ],
  pricing: {
    kicker: "Pricing", a: "One flat price.", b: "Every endpoint.", sub: "Start free and move up when your traffic does.",
    currency: "Currency", popular: "Most Popular", forever: "/forever", mo: "/mo",
    billing: "Billing period", monthly: "Monthly", yearly: "Yearly", yearlyBadge: "Yearly · Pay 6 months, get 12 (50% OFF)", billed: "Billed {p} yearly — 6 months FREE",
    plans: [
      { n: "Free", q: "100 requests a day", d: "Build and test your integration before paying.", f: ["All endpoints and fields", "One market or all of them", "Photo and source link in every row"], c: "Get a free key" },
      { n: "Pro", q: "5,000 requests a day", d: "For one site with stock that is always current.", f: ["Everything in Free", "All markets on one key", "Prices in local currency and euros", "Support on WhatsApp"], c: "Get access" },
      { n: "Business", q: "25,000 requests a day", d: "For several sites or a growing marketplace.", f: ["Everything in Pro", "Several sites on one key", "Full listing details", "New markets on request"], c: "Get access" },
      { n: "Enterprise", q: "Unlimited requests", d: "For marketplaces that search all day long.", f: ["Everything in Business", "No daily limit", "Your own field names", "Custom work included"], c: "Get access" },
    ],
  },
  services: {
    kicker: "Services", a: "Done for you.", b: "Skip the integration.", sub: "Tell me what you need and we agree on the price before any work starts.",
    talk: "Talk it through first:", tag: "Most requested", fixed: "Fixed price, agreed first", from: "from", start: "Start my build", ask: "Ask about this",
    main: { t: "Full website, built for you", d: "A finished marketplace or dealer site on live data, with your brand and your domain.", f: ["Design, build and launch", "Search, filters and car pages", "Any mix of markets", "Hosted for you or handed over"] },
    items: [
      { g: "Dealers", t: "Stock page for your dealership", d: "Your cars online and up to date, inside the website you already have." },
      { g: "Importers", t: "Import price calculator", d: "Compare a car across countries with transport, duty and VAT added." },
      { g: "Automation", t: "WhatsApp and Telegram alerts", d: "A message as soon as a car matches your search and your price." },
      { g: "Coverage", t: "New market adapter", d: "A country or site that is missing, added in the same JSON format." },
      { g: "Data", t: "Custom data feeds", d: "Daily CSV, XML or JSON exports in the format your system expects." },
    ],
  },
  docs: { kicker: "Developer docs", a: "Five endpoints.", b: "Run them here.", sub: "Copy the cURL command or send the request from this page.", full: "Open the full docs" },
  faq: {
    kicker: "FAQ", a: "Questions,", b: "answered.",
    items: [
      { q: "Do I need a card for the free key?", a: "No. Enter your email, copy the key and start. The free plan is 100 requests a day and does not expire." },
      { q: "Is the format the same in every country?", a: "Yes. Every row has the same 13 fields with the same names. Only the country code in the URL changes." },
      { q: "Which currency are the prices in?", a: "Both. “p” and “cur” hold the price as advertised, and “eur” holds the same price in euros." },
      { q: "Can I link to the original ad?", a: "Yes. The “u” field holds the source link and “src” names the site." },
      { q: "What happens when I reach the daily limit?", a: "The API answers with status 429 until the limit resets. Every response tells you how many requests are left." },
      { q: "My country is not on the list. Can you add it?", a: "Usually, yes. Send the country and the site you need on WhatsApp and you get a price and a date." },
    ],
  },
  cta: { a: "Your first request is", b: "a minute away.", sub: "Create a key, paste the command, see cars." },
  footer: { tag: "Car data for importers, dealers, marketplaces and the developers who build them.", talk: "Talk to a person", product: "Product", dev: "Developers", creator: "Creator", portfolio: "Portfolio", legal: "Legal", terms: "Terms of Service", privacy: "Privacy Policy", refund: "Refund Policy", built: "Designed and built by", rights: "All rights reserved." },
  fuel: { petrol: "Petrol", diesel: "Diesel", hybrid: "Hybrid", electric: "Electric" },
  gear: { automatic: "Automatic", manual: "Manual" },
};
export default en;
export type Dict = typeof en;
