import React from "react";
import { Link } from "@/lib/router-compat";
import ProductCard from "./ProductCard";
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
    <section id="products" className="py-16 lg:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">
            Our products
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            What Would You Like to Print?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                    link="/catalog"
                    fit="contain"
                  />
                );
              })
            : fallback.map((p) => <ProductCard key={p.title} {...p} />)}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/collection"
            className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            View the full collection
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProductShowcase;