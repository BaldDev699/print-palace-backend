import React, { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useCatalog } from "@/hooks/useCatalog";
import customTshirtMockup from "@/assets/custom-tshirt-mockup.jpg";
import customHoodieMockup from "@/assets/custom-hoodie-mockup.jpg";
import customCapMockup from "@/assets/custom-cap-mockup.jpg";

// Catalog designs shown in the hero (slugs from catalog_products)
const FEATURED = [
  "horse-track-jacket",
  "washed-raglan-hoodie-cd-and-sleeve-print",
  "pinstripe-polo-jersey-47",
  "stunna-girl-raglan-baby-tee",
  "varsity-bomber-jacket-graffiti-logo",
  "waffle-long-sleeve-sleeve-print",
];

// Shown while the catalog loads or if it fails
const fallback = [
  { id: "f1", name: "Custom T-Shirts", image: customTshirtMockup },
  { id: "f2", name: "Personalized Hoodies", image: customHoodieMockup },
  { id: "f3", name: "Branded Caps", image: customCapMockup },
];

const promises = ["Verified manufacturers", "Fast delivery", "Fully custom designs"];

// Faint paper grain
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.6'/%3E%3C/svg%3E")`;

const Hero = () => {
  const { data } = useCatalog();
  const [start, setStart] = useState(0);

  const fromCatalog = FEATURED.map((slug) => data?.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => !!p && p.variants.length > 0)
    .map((p) => ({
      id: p.id,
      name: p.name,
      image: p.variants[0].front_url,
    }));

  const items = fromCatalog.length >= 3 ? fromCatalog : fallback;
  const isPhoto = items === fallback;

  useEffect(() => {
    const id = setInterval(() => setStart((s) => s + 1), 4500);
    return () => clearInterval(id);
  }, []);

  const pick = (offset: number) => items[(start + offset) % items.length];
  const left = pick(0);
  const center = pick(1);
  const right = pick(2);

  const card = (item: typeof left, className: string, delay: string) => (
    <div className={`absolute ${className}`}>
      <div className="hero-float" style={{ animationDelay: delay }}>
        <div
          key={item.id}
          className="aspect-[4/5] animate-in fade-in duration-700 overflow-hidden rounded-3xl bg-gradient-to-b from-[#fffaf5] to-[#efe3d6] p-3 shadow-2xl shadow-black/50"
        >
          <img
            src={item.image}
            alt={item.name}
            className={`h-full w-full ${isPhoto ? "rounded-2xl object-cover" : "object-contain mix-blend-multiply"}`}
          />
        </div>
      </div>
    </div>
  );

  return (
    <section className="relative overflow-hidden bg-[#14100d] text-[#f6eee6]">
      <style>{`
        @keyframes heroFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        .hero-float { animation: heroFloat 7s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .hero-float { animation: none; } }
      `}</style>

      {/* Soft light behind the pieces, then the grain */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 65% at 75% 50%, rgba(255,229,208,0.10), transparent 70%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay"
        style={{ backgroundImage: GRAIN }}
      />

      <div className="container relative mx-auto grid items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:py-28">
        {/* Text */}
        <div>
          <h1 className="text-5xl font-medium leading-[1.02] tracking-[-0.025em] sm:text-6xl lg:text-7xl xl:text-[5.25rem]">
            Custom prints,
            <span className="block italic text-primary">uniquely yours.</span>
          </h1>

          <p className="mt-8 max-w-lg text-xl font-normal leading-relaxed text-[#f6eee6]/75 [font-family:var(--font-heading)]">
            Pick a piece, add your artwork, and a verified manufacturer makes it. Hoodies, jackets,
            tees and more, printed on the front and the back.
          </p>

          <div className="mt-9">
            <Link
              to="/collection"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-base font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:brightness-110"
            >
              Start Designing <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ul className="mt-14 flex flex-col gap-2 sm:flex-row sm:gap-0">
            {promises.map((label) => (
              <li
                key={label}
                className="text-lg italic text-[#f6eee6]/65 [font-family:var(--font-heading)] sm:border-l sm:border-white/20 sm:px-6 sm:first:border-l-0 sm:first:pl-0"
              >
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Product stack */}
        <div className="relative mx-auto h-[380px] w-full max-w-md sm:h-[460px] lg:h-[540px] lg:max-w-lg">
          {card(left, "left-0 top-14 z-10 w-[46%] -rotate-6 opacity-90", "0s")}
          {card(right, "right-0 top-6 z-10 w-[46%] rotate-6 opacity-90", "1.5s")}
          {card(center, "left-1/2 top-4 z-20 w-[58%] -translate-x-1/2", "0.8s")}
        </div>
      </div>
    </section>
  );
};

export default Hero;