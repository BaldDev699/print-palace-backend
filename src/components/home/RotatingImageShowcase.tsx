import React from "react";
import { Link } from "@/lib/router-compat";
import showcaseCollection1 from "@/assets/showcase-collection-1.jpg";
import showcasePrintingProcess from "@/assets/showcase-printing-process.jpg";
import showcaseTeamUniforms from "@/assets/showcase-team-uniforms.jpg";
import showcaseEmbroidery from "@/assets/showcase-embroidery.jpg";
import showcasePromotionalItems from "@/assets/showcase-promotional-items.jpg";

const photos = [
  { src: showcaseCollection1, alt: "Collection of custom printed apparel", big: true },
  { src: showcasePrintingProcess, alt: "Screen printing in progress" },
  { src: showcaseTeamUniforms, alt: "Team wearing matching custom uniforms" },
  { src: showcaseEmbroidery, alt: "Custom embroidery on a logo design" },
  { src: showcasePromotionalItems, alt: "Custom printed promotional items" },
];

const RotatingImageShowcase = () => {
  return (
    <section className="bg-[#f8efe6] py-20 text-[#1f1a17] md:py-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-xl text-4xl font-medium leading-[1.05] tracking-[-0.02em] sm:text-5xl">
            Latest styles &amp; <span className="italic text-primary">inspiration</span>
          </h2>
          <Link
            to="/collection"
            className="text-base font-semibold underline decoration-primary decoration-2 underline-offset-8 transition-colors hover:text-primary"
          >
            Browse the collection
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 md:h-[34rem] md:grid-cols-4 md:grid-rows-2 md:gap-4">
          {photos.map((photo) => (
            <div
              key={photo.alt}
              className={`group relative overflow-hidden rounded-2xl bg-neutral-200 ${
                photo.big ? "col-span-2 aspect-[4/3] md:row-span-2 md:aspect-auto" : "aspect-square md:aspect-auto"
              }`}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RotatingImageShowcase;