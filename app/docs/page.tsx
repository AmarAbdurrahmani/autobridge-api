import type { Metadata } from "next";
import { DocsIntro } from "@/components/docs-intro";
import { Docs } from "@/components/docs";
import { searchCars } from "@/lib/cars";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Endpoints, parameters, limits, errors and the 13-field schema of the AutoBridge API.",
  alternates: { canonical: "/docs" },
};

export default function DocsPage() {
  return (
    <>
      <DocsIntro />
      <Docs full sampleId={searchCars("ch", { limit: 1 }, "")!.rows[0].id} />
    </>
  );
}
