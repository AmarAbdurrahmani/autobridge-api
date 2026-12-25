import type { Metadata, Viewport } from "next";
import { AppProvider } from "@/components/app-provider";
import { Footer, WhatsAppButton } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { site } from "@/lib/site";
import "./globals.css";

const title = "AutoBridge API: car data from 25+ countries as JSON";
const description = "One API for car listings from 25+ countries: prices, mileage, photos and source links in the same JSON format. 100 free requests a day.";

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
