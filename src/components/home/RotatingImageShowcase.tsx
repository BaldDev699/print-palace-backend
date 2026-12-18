import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useCatalog } from "@/hooks/useCatalog";
import showcaseCollection1 from "@/assets/showcase-collection-1.jpg";
import showcasePrintingProcess from "@/assets/showcase-printing-process.jpg";
import showcaseTeamUniforms from "@/assets/showcase-team-uniforms.jpg";
import showcaseEmbroidery from "@/assets/showcase-embroidery.jpg";
import showcasePromotionalItems from "@/assets/showcase-promotional-items.jpg";

interface Slide {
  key: string;
  images: string[];
  alt: string;
  label: string;
  title: string;
  link: string;
}

const FEATURED: { slug: string; title: string }[] = [
  { slug: "horse-track-jacket", title: "Track jackets with a statement back print" },
  { slug: "washed-raglan-hoodie-cd-and-sleeve-print", title: "Washed hoodies with the CD print" },
  { slug: "pinstripe-polo-jersey-47", title: "Pinstripe jerseys, numbered and ready" },
  { slug: "stunna-girl-raglan-baby-tee", title: "Stunna Girl baby tees in 11 colourways" },
  { slug: "varsity-bomber-jacket-graffiti-logo", title: "Varsity bombers with graffiti branding" },
];

const staticSlides: Slide[] = [
  { key: "a", images: [showcaseCollection1], alt: "Collection of custom printed apparel", label: "Apparel", title: "Tees, hoodies and totes with your design", link: "/designer" },
  { key: "b", images: [showcasePrintingProcess], alt: "Screen printing process in action", label: "Printing", title: "Professional printing, done right", link: "/designer" },
  { key: "c", images: [showcaseTeamUniforms], alt: "Team wearing matching custom uniforms", label: "Teams & Business", title: "Matching uniforms for your whole team", link: "/designer" },
  { key: "d", images: [showcaseEmbroidery], alt: "Custom embroidery on a logo design", label: "Embroidery", title: "Premium stitched logos that last", link: "/designer" },
  { key: "e", images: [showcasePromotionalItems], alt: "Custom printed promotional items", label: "Promotional", title: "Banners, flags, bands and more", link: "/designer" },
];

const INTERVAL = 4500;

const RotatingImageShowcase = () => {
  const { data } = useCatalog();

  const slides: Slide[] = useMemo(() => {
    const fromCatalog = FEATURED.map(({ slug, title }) => {
      const p = data?.find((x) => x.slug === slug);
      const v = p?.variants[0];
      if (!p || !v) return null;
      return {
        key: slug,
        images: [v.front_url, v.back_url],
        alt: `${p.name} - front and back`,
        label: p.category,
        title,
        link: "/collection",
      } as Slide;
    }).filter((s): s is Slide => s !== null);
    return fromCatalog.length >= 3 ? fromCatalog : staticSlides;
  }, [data]);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const safeIndex = index % slides.length;

  const next = useCallback(() => setIndex((i) => (i + 1) % slides.length), [slides.length]);
  const prev = useCallback(
    () => setIndex((i) => (i - 1 + slides.length) % slides.length),
    [slides.length],
  );

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(next, INTERVAL);
    return () => clearTimeout(id);
  }, [index, paused, next]);

  const current = slides[safeIndex];
  const isProduct = current.images.length > 1;

  return (
    <section className="py-16 md:py-24 bg-muted/40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">
            Inspiration
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Latest Styles & Inspiration
          </h2>
        </div>

        <div
          className={`relative w-full max-w-5xl mx-auto aspect-[4/3] sm:aspect-[16/9] overflow-hidden rounded-2xl shadow-xl ${
            isProduct ? "bg-white" : "bg-neutral-900"
          }`}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {slides.map((slide, i) => {
            const active = i === safeIndex;
            const product = slide.images.length > 1;
            return (
              <div
                key={slide.key}
                className="absolute inset-0"
                style={{ opacity: active ? 1 : 0, transition: "opacity 1000ms ease" }}
                aria-hidden={!active}
              >
                {product ? (
                  <div
                    className="flex h-full w-full items-center justify-center gap-2 bg-white px-4 pb-28 pt-6 sm:gap-6 sm:px-16"
                    style={{
                      transform: active ? "scale(1.04)" : "scale(1)",
                      transition: "transform 6000ms ease-out",
                    }}
                  >
                    {slide.images.map((src, k) => (
                      <img
                        key={k}
                        src={src}
                        alt={k === 0 ? slide.alt : ""}
                        loading="lazy"
                        className="h-full w-1/2 object-contain"
                      />
                    ))}
                  </div>
                ) : (
                  <img
                    src={slide.images[0]}
                    alt={slide.alt}
                    className="h-full w-full object-cover"
                    style={{
                      transform: active ? "scale(1.08)" : "scale(1)",
                      transition: "transform 6000ms ease-out",
                    }}
                  />
                )}
              </div>
            );
          })}

          {/* Dark gradient so the caption is always readable */}
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

          {/* Caption */}
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div key={current.key} className="animate-in fade-in slide-in-from-bottom-2 duration-700">
              <span className="inline-block rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                {current.label}
              </span>
              <h3 className="mt-3 text-xl sm:text-3xl font-bold text-white max-w-xl leading-tight">
                {current.title}
              </h3>
            </div>
            <Link
              to={current.link}
              className="shrink-0 inline-flex items-center justify-center rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-neutral-900 hover:bg-white/90 transition-colors"
            >
              {isProduct ? "Shop the look" : "Design yours"}
            </Link>
          </div>

          {/* Arrows */}
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 hidden sm:flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur hover:bg-white hover:text-black transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={next}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur hover:bg-white hover:text-black transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Dots */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            {slides.map((slide, i) => (
              <button
                key={slide.key}
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-500 ${
                  i === safeIndex
                    ? "w-8 bg-primary"
                    : isProduct
                      ? "w-2 bg-neutral-400 hover:bg-neutral-600"
                      : "w-2 bg-white/60 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default RotatingImageShowcase;