import { Docs } from "@/components/docs";
import { Cta, Faq } from "@/components/faq";
import { Hero } from "@/components/hero";
import { Pipeline } from "@/components/pipeline";
import { Playground } from "@/components/playground";
import { Pricing } from "@/components/pricing";
import { Services } from "@/components/services";
import { Stats } from "@/components/stats";
import { searchCars } from "@/lib/cars";
import { defaultMarket } from "@/lib/markets";
import { getCars } from "@/lib/scrapers/cars";
import { site } from "@/lib/site";

export const revalidate = 600;

export default async function Home() {
  // Rendered into the page so there are cars on screen before the first request finishes.
  const list = (await getCars(defaultMarket.cc, { limit: 12 }, site.url))!;
  const hero = { ...list, rows: list.rows.slice(0, 3) };
  return (
    <>
      <Hero initial={hero} />
      <Playground initial={list} />
      <Stats />
      <Pipeline />
      <Pricing />
      <Services />
      <Docs sampleId={searchCars("ch", { limit: 1 }, "")!.rows[0].id} />
      <Faq />
      <Cta />
    </>
  );
}
