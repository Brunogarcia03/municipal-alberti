import { Suspense } from "react";

import Bulletin from "@/components/Bulletin";
import Hero from "@/components/Hero";
import Footer from "@/components/resources/Footer";
import LastNews from "@/components/resources/LastNews";
import PubliModal from "@/components/resources/PubliModal";
import { getAllHeroImage, getPublicidad } from "@/utils/api/global.api";

const page = async () => {
  // En paralelo: antes eran dos await en serie.
  const [imagesHero, publicidad] = await Promise.all([
    getAllHeroImage(),
    getPublicidad(),
  ]);

  return (
    <>
      <PubliModal publicidad={publicidad} />

      <main className="flex flex-col items-center justify-center w-full overflow-hidden">
        <Hero imagesHero={imagesHero} />
        <Bulletin />
        <section className="w-[90vw] sm:w-[95vw] md:max-w-[1560px] mx-auto text-black py-16 md:py-24">
          {/* LastNews hace su propio fetch: no bloquea el resto de la página */}
          <Suspense fallback={<div className="w-full min-h-[320px]" />}>
            <LastNews />
          </Suspense>
        </section>

        <Footer dark />
      </main>
    </>
  );
};

export default page;
