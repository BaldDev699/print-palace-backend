import React, { useEffect, useState } from "react";
import { ArrowRight, Palette, ShieldCheck, Zap } from "lucide-react";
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
  { id: "f1", name: "Custom T-Shirts", meta: "Made to order", image: customTshirtMockup },
  { id: "f2", name: "Personalized Hoodies", meta: "Made to order", image: customHoodieMockup },
  { id: "f3", name: "Branded Caps", meta: "Made to order", image: customCapMockup },
];

const trust = [
  { icon: ShieldCheck, label: "Verified manufacturers" },
  { icon: Zap, label: "Fast delivery" },
  { icon: Palette, label: "Fully custom designs" },
];

const Hero = () => {
  const { data } = useCatalog();
  const [start, setStart] = useState(0);

  const fromCatalog = FEATURED.map((slug) => data?.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => !!p && p.variants.length > 0)
    .map((p) => ({
      id: p.id,
      name: p.name,
      meta: `From $${(p.price_usd_cents / 100).toFixed(2)}`,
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
          className="aspect-[4/5] animate-in fade-in duration-700 overflow-hidden rounded-3xl bg-gradient-to-b from-white to-neutral-200 p-3 shadow-2xl ring-1 ring-white/20"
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
    <section className="relative overflow-hidden bg-neutral-950 text-white">
      <style>{`
        @keyframes heroFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        .hero-float { animation: heroFloat 6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .hero-float { animation: none; } }
      `}</style>

      {/* Background */}
      <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:24px_24px]" />
      <div className="pointer-events-none absolute -left-40 top-0 h-[28rem] w-[28rem] rounded-full bg-primary/25 blur-[140px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[32rem] w-[32rem] rounded-full bg-primary/20 blur-[160px]" />

      <div className="container relative mx-auto grid items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8 lg:py-24">
        {/* Text */}
        <div>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
            Custom prints,
            <span className="block text-primary">uniquely yours.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base text-white/70 sm:text-lg">
            Pick a piece, add your artwork, and a verified manufacturer makes it. Hoodies, jackets,
            tees and more, printed on the front and the back.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/collection"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5 hover:opacity-95"
            >
              Start Designing <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-lg text-white/55">
            {trust.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-primary" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Product stack */}
        <div className="relative mx-auto h-[380px] w-full max-w-md sm:h-[480px] lg:h-[560px] lg:max-w-lg">
          {card(left, "left-0 top-14 z-10 w-[46%] -rotate-6 opacity-90", "0s")}
          {card(right, "right-0 top-6 z-10 w-[46%] rotate-6 opacity-90", "1.5s")}
          {card(center, "left-1/2 top-0 z-20 w-[58%] -translate-x-1/2", "0.8s")}

          {/* Caption for the centre piece */}
          <div
            key={center.id}
            className="absolute bottom-2 left-1/2 z-30 flex w-max max-w-[90%] -translate-x-1/2 animate-in fade-in slide-in-from-bottom-2 items-center gap-3 rounded-full border border-white/15 bg-neutral-900/80 px-5 py-2.5 shadow-xl backdrop-blur duration-700 sm:bottom-6"
          >
            <span className="truncate text-sm font-semibold">{center.name}</span>
            
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;