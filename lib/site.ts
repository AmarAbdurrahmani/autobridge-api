/** Everything about the brand and its owner lives here. Change it once, it changes everywhere. */
export const site = {
  brand: "AutoBridge API",
  creator: "Amar Abdurrahmani",
  portfolio: "https://amarabdurrahmani.com",
  portfolioLabel: "amarabdurrahmani.com",
  github: "https://github.com/AmarAbdurrahmani",
  githubLabel: "github.com/AmarAbdurrahmani",
  linkedin: "https://www.linkedin.com/in/amar-abdurrahmani-48bb7a36b",
  email: "abdurrahmaniamar@gmail.com",
  whatsapp: "+383 48 881 191",
  whatsappDigits: "38348881191",
  /** Public address of the deployment, without a trailing slash. */
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000")
  ).replace(/\/$/, ""),
  /** "sample" shows a small notice under the playground. Set to "live" once real listings are connected. */
  dataMode: process.env.NEXT_PUBLIC_DATA_MODE === "live" ? "live" : "sample",
} as const;

export const waLink = (message: string) =>
  `https://wa.me/${site.whatsappDigits}?text=${encodeURIComponent(message)}`;
