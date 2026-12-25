import type { Metadata } from "next";
import { DocsIntro } from "@/components/docs-intro";
import { Docs } from "@/components/docs";
import { defaultMarket } from "@/lib/markets";
import { emptyCars, getCars } from "@/lib/scrapers/cars";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Endpoints, parameters, limits, errors and the 13-field schema of the AutoBridge API.",
  alternates: { canonical: "/docs" },
};

export const revalidate = 600;

export default async function DocsPage() {
  const { rows } = await getCars(defaultMarket, { limit: 1 }).catch(() => emptyCars(defaultMarket));
  return (
    <>
      <DocsIntro />
      <Docs full sampleId={rows[0]?.id ?? ""} />
    </>
  );
}
