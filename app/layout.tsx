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
export const viewport: Viewport = { themeColor: "#060913", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <span className="animate-drift absolute -top-40 -left-32 size-[42rem] rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.38),transparent)]" />
          <span className="animate-drift absolute top-[8%] -right-40 size-[46rem] rounded-full bg-[radial-gradient(closest-side,rgba(6,182,212,0.24),transparent)] [animation-delay:-9s]" />
          <span className="animate-drift absolute -bottom-52 left-[22%] size-[48rem] rounded-full bg-[radial-gradient(closest-side,rgba(124,58,237,0.28),transparent)] [animation-delay:-17s]" />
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
