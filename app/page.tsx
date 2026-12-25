import { Docs } from "@/components/docs";
import { Cta, Faq } from "@/components/faq";
import { Hero } from "@/components/hero";
import { Pipeline } from "@/components/pipeline";
import { Playground } from "@/components/playground";
import { Pricing } from "@/components/pricing";
import { Services } from "@/components/services";
import { Stats } from "@/components/stats";
import { searchCars } from "@/lib/cars";
import { site } from "@/lib/site";

export default function Home() {
  // Rendered into the page so there are cars on screen before the first request finishes.
  const hero = searchCars("ch", { limit: 3 }, site.url)!;
  const list = searchCars("ch", { limit: 12 }, site.url)!;
  return (
    <>
      <Hero initial={hero} />
      <Playground initial={list} />
      <Stats />
      <Pipeline />
      <Pricing />
      <Services />
      <Docs sampleId={list.rows[0].id} />
      <Faq />
      <Cta />
    </>
  );
}
