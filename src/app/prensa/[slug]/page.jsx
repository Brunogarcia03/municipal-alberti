import { getOneNews } from "@/utils/api/global.api";
import NewsContentRenderer from "@/providers/NewsContentRenderer";
import { formatDate } from "@/utils/tools";
import Image from "next/image";
import { notFound } from "next/navigation";
import Footer from "@/components/resources/Footer";
import LastNews from "@/components/resources/LastNews";

import Words from "@/components/ui/anim/Words";
import ButtonShare from "@/components/resources/ButtonShare";

export async function generateMetadata({ params }) {
  const { slug } = await params;

  const news = await getOneNews(slug);
  const n = news[0];

  if (!n) return { title: "Noticia no encontrada | Municipalidad de Alberti" };

  return {
    title: `${n.titulo} | Municipalidad de Alberti`,
    description:
      n.descripcion ||
      n.contenido?.[0]?.children?.[0]?.text ||
      "Noticia publicada por la Municipalidad de Alberti.",
    openGraph: {
      title: n.titulo,
      description: `Noticia publicada por la Municipalidad de Alberti. ${n.titulo}`,
      images: n.imagen?.url
        ? [{ url: n.imagen.url, width: 1200, height: 630, alt: n.titulo }]
        : [],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: n.titulo,
      description:
        n.descripcion || "Noticia publicada por la Municipalidad de Alberti.",
      images: n.imagen?.url ? [n.imagen.url] : [],
    },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;

  const news = await getOneNews(slug);

  if (!news[0]) notFound();

  const fecha = formatDate(news[0].createdAt);

  return (
    <main className="flex flex-col items-center justify-center w-full h-full overflow-hidden bg-white text-black white-container -mt-10">
      <section className="pt-[calc(10rem)] md:pt-[calc(13rem)] w-[90vw] sm:w-[85vw] md:max-w-[1560px] mx-auto">
        <div className="flex flex-col items-start">
          <div className="flex items-center justify-between w-full text-gray mb-4">
            <p>{fecha}</p>
            <ButtonShare news={news} />
          </div>
          <Words yPercent={110}>
            <h1 className="font-light leading-[1.15] relative w-full md:w-[80vw] mb-4 text-2xl md:text-4xl lg:text-5xl italic uppercase text-blue overflow-hidden">
              {news[0].titulo}
            </h1>
          </Words>
          {news[0].imagen?.url && (
          <picture className="w-full object-contain">
            <div className="w-full rounded-md mt-3">
              <Image
                src={news[0].imagen.url}
                alt={`Imagen principal de la noticia ${news[0].titulo}`}
                width={news[0].imagen.width}
                height={news[0].imagen.height}
                className="w-auto max-h-[calc(0.25rem*60)] min-h-[calc(0.25rem*60)] md:max-h-[calc(0.25rem*140)] md:min-h-[calc(0.25rem*140)] h-full mx-auto rounded-md"
              />
            </div>
          </picture>
          )}
        </div>

        <div className="w-full px-2 h-[1px] bg-gray rounded-md my-[1rem]" />

        <div className="prose prose-p:prose-lg prose-h2:prose-xl prose-h1:prose-2xl max-w-5xl mx-auto my-5">
          <NewsContentRenderer content={news[0].contenido ?? []} />
        </div>
      </section>

      <section className="w-[90vw] sm:w-[95vw] md:max-w-[1560px] mx-auto my-12 md:my-16">
        <LastNews currentSlug={slug} />
      </section>

      <Footer dark />
    </main>
  );
}
