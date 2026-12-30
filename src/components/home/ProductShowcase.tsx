import React from "react";
import { Link } from "@/lib/router-compat";
import ProductCard from "@/components/home/ProductCard";
import { useCatalog } from "@/hooks/useCatalog";
import customTshirtMockup from "@/assets/custom-tshirt-mockup.jpg";
import customHoodieMockup from "@/assets/custom-hoodie-mockup.jpg";
import customCapMockup from "@/assets/custom-cap-mockup.jpg";

const FEATURED = [
  "horse-track-jacket",
  "washed-raglan-hoodie-cd-and-sleeve-print",
  "pinstripe-polo-jersey-47",
  "stunna-girl-raglan-baby-tee",
  "varsity-bomber-jacket-graffiti-logo",
  "waffle-long-sleeve-sleeve-print",
];

const fallback = [
  {
    title: "Custom T-Shirts",
    description: "High-quality cotton t-shirts, perfect for events, teams, or personal style.",
    imageUrl: customTshirtMockup,
  },
  {
    title: "Personalized Hoodies",
    description: "Comfortable and stylish hoodies. Ideal for groups, merchandise, or everyday wear.",
    imageUrl: customHoodieMockup,
  },
  {
    title: "Branded Caps & Hats",
    description: "Custom caps and hats for your brand, team, or event. Various styles available.",
    imageUrl: customCapMockup,
  },
];

const ProductShowcase = () => {
  const { data } = useCatalog();

  const featured = FEATURED.map((slug) => data?.find((p) => p.slug === slug)).filter(
    (p): p is NonNullable<typeof p> => !!p && p.variants.length > 0,
  );

  return (
    <section id="products" className="bg-[#fffbf8] py-20 text-[#1f1a17] lg:py-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-xl text-4xl font-medium leading-[1.05] tracking-[-0.02em] sm:text-5xl">
            What would you like to <span className="italic text-primary">print?</span>
          </h2>
          <Link
            to="/collection"
            className="text-base font-semibold text-[#1f1a17] underline decoration-primary decoration-2 underline-offset-8 transition-colors hover:text-primary"
          >
            View the full collection
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {featured.length > 0
            ? featured.map((p) => {
                const v = p.variants[0];
                const n = p.variants.length;
                return (
                  <ProductCard
                    key={p.id}
                    title={p.name}
                    description={`${n} ${n === 1 ? "colour" : "colours"} · ${p.category}`}
                    imageUrl={v.front_url}
                    backImageUrl={v.back_url}
                    link="/collection"
                    fit="contain"
                  />
                );
              })
            : fallback.map((p) => <ProductCard key={p.title} {...p} />)}
        </div>
      </div>
    </section>
  );
};

export default ProductShowcase;