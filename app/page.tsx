import { Docs } from "@/components/docs";
import { Cta, Faq } from "@/components/faq";
import { Hero } from "@/components/hero";
import { Pipeline } from "@/components/pipeline";
import { Playground } from "@/components/playground";
import { Pricing } from "@/components/pricing";
import { Services } from "@/components/services";
import { Stats } from "@/components/stats";
import { defaultMarket } from "@/lib/markets";
import { emptyCars, getCars } from "@/lib/scrapers/cars";

export const revalidate = 600;

export default async function Home() {
  // Rendered into the page so there are cars on screen before the first request finishes.
  const list = await getCars(defaultMarket, { limit: 12 }).catch(() => emptyCars(defaultMarket));
  const hero = { ...list, rows: list.rows.slice(0, 3) };
  return (
    <>
      <Hero initial={hero} />
      <Playground initial={list} />
      <Stats />
      <Pipeline />
      <Pricing />
      <Services />
      <Docs sampleId={list.rows[0]?.id ?? ""} />
      <Faq />
      <Cta />
    </>
  );
}
