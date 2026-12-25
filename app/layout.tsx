import type { Metadata, Viewport } from "next";
import { AppProvider } from "@/components/app-provider";
import { Footer, WhatsAppButton } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { site } from "@/lib/site";
import "./globals.css";

const title = "AutoBridge API: car listings as clean JSON";
const description = "Real car listings from 8 European countries as JSON: prices, mileage, photos and source links. 100 free requests a day.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s | AutoBridge API" },
  description,
  authors: [{ name: site.creator, url: site.portfolio }],
  creator: site.creator,
  openGraph: { title, description, siteName: site.brand, type: "website", url: "/" },
  twitter: { card: "summary", title, description },
};
export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-br from-blue-50/80 via-white to-sky-100/60">
          <div className="absolute -top-40 -left-40 size-[40rem] rounded-full bg-[radial-gradient(closest-side,rgb(191_219_254/0.55),transparent)]" />
          <div className="absolute -right-40 -bottom-40 size-[44rem] rounded-full bg-[radial-gradient(closest-side,rgb(186_230_253/0.6),transparent)]" />
        </div>
        <AppProvider>
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
          <WhatsAppButton />
        </AppProvider>
      </body>
    </html>
  );
}
