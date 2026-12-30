import React, { useMemo, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Link } from "@/lib/router-compat";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useCatalog, type CatalogProduct } from "@/hooks/useCatalog";
import { blankProducts } from "@/data/blankProducts";
import signatureTeeImage from "@/assets/collection-signature-tee.jpg";
import artisanHoodieImage from "@/assets/collection-artisan-hoodie.jpg";
import innovatorCapImage from "@/assets/collection-innovator-cap.jpg";
import explorerJacketImage from "@/assets/collection-explorer-jacket.jpg";
import creatorToteImage from "@/assets/collection-creator-tote.jpg";
import varsityJacketImage from "@/assets/collection-varsity-jacket.jpg";

const formatPrice = (cents: number, max: number) => {
  const f = (c: number) => `$${(c / 100).toFixed(2)}`;
  return cents === max ? f(cents) : `${f(cents)} – ${f(max)}`;
};

// Faint paper grain
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.6'/%3E%3C/svg%3E")`;

// Same look for every card
const CARD =
  "group block w-full rounded-2xl border border-[#1f1a17]/[0.08] bg-white p-3 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#1f1a17]/15 hover:shadow-xl hover:shadow-[#4a2c12]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffbf8]";

// Turn a colour name like "Black / cream trim" into swatch colours
const COLOR_WORDS: [string, string][] = [
  ["heather grey", "#b9bbbe"], ["light grey", "#c4c5c7"], ["grey-olive", "#77795f"],
  ["sky blue", "#8fc8dc"], ["light-blue", "#a9cbe8"], ["light blue", "#a9cbe8"],
  ["forest green", "#1f4a2e"], ["burgundy", "#5e1a2b"], ["raspberry", "#b2234f"],
  ["charcoal", "#3a3a3a"], ["maroon", "#6e1f26"], ["navy", "#1b2a4e"], ["black", "#111111"],
  ["white", "#ffffff"], ["cream", "#f1e6c8"], ["khaki", "#c9b68a"], ["camel", "#b98a55"],
  ["brown", "#5a3a28"], ["yellow", "#e8c633"], ["pink", "#f2b6c6"], ["purple", "#5a2f6e"],
  ["sage", "#7e9a88"], ["olive", "#6b6b3f"], ["green", "#1f5a37"], ["blue", "#2347c5"],
  ["red", "#b3202a"], ["grey", "#8d8f93"], ["gray", "#8d8f93"],
  ["leopard", "#a67c3e"], ["camo", "#556b3a"], ["tree", "#6f6a45"],
];
const swatchColors = (name: string): string[] => {
  const parts = name.toLowerCase().split(/[\/,]/).slice(0, 2);
  const found = parts.map((p) => COLOR_WORDS.find(([k]) => p.includes(k))?.[1]).filter(Boolean) as string[];
  return found.length ? found : ["#9ca3af"];
};
const swatchStyle = (name: string): React.CSSProperties => {
  const [a, b] = swatchColors(name);
  return { background: b ? `linear-gradient(135deg, ${a} 50%, ${b} 50%)` : a };
};

const Swatch = ({ color, active, onClick }: {
  color: string; active: boolean; onClick?: () => void;
}) => (
  <button
    type="button"
    title={color}
    aria-label={color}
    onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClick?.(); }}
    className={cn(
      "h-8 w-8 rounded-full border border-black/15 transition-all hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      active && "scale-110 ring-2 ring-primary ring-offset-2 ring-offset-[#fffbf8]",
    )}
    style={swatchStyle(color)}
  />
);

/* ------------------------------ items ------------------------------ */

const ROGE_CATEGORY = "Originals";
const BLANK_CATEGORY = "Other Products";

const rogeItems = [
  { id: "roge-signature-tee", name: "Roge Signature Tee", image: signatureTeeImage, description: "Our classic tee, minimalist style and comfort. 100% organic cotton.", price: "$29.99" },
  { id: "roge-artisan-hoodie", name: "Roge Artisan Hoodie", image: artisanHoodieImage, description: "A premium hoodie with a unique handcrafted design.", price: "$59.99" },
  { id: "roge-innovator-cap", name: "The Innovator Cap", image: innovatorCapImage, description: "Sleek and modern, designed for forward-thinkers. Adjustable fit.", price: "$24.99" },
  { id: "roge-explorer-jacket", name: "Urban Explorer Jacket", image: explorerJacketImage, description: "Lightweight, versatile and water-resistant for urban adventures.", price: "$89.99" },
  { id: "roge-creator-tote", name: "Canvas Creator Tote", image: creatorToteImage, description: "Durable canvas tote, roomy enough for all your creative essentials.", price: "$34.99" },
  { id: "roge-varsity-jacket", name: "Visionary Varsity Jacket", image: varsityJacketImage, description: "A modern take on the classic varsity jacket.", price: "$129.99" },
];
type RogeItem = (typeof rogeItems)[number];
type BlankItem = (typeof blankProducts)[number];

type Entry =
  | { kind: "catalog"; key: string; category: string; search: string; product: CatalogProduct }
  | { kind: "roge"; key: string; category: string; search: string; item: RogeItem }
  | { kind: "blank"; key: string; category: string; search: string; item: BlankItem };

/* --------------------------- catalog card --------------------------- */

const CatalogCard = ({ product, index, onOpen }: {
  product: CatalogProduct; index: number; onOpen: (p: CatalogProduct, variant: number) => void;
}) => {
  const v = product.variants[0];

  return (
    <div
      className="animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <button type="button" onClick={() => onOpen(product, 0)} className={CARD}>
        <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#f3e9de]">
          <img
            src={v.front_url}
            alt={`${product.name} - ${v.color}`}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-contain p-6 mix-blend-multiply transition-all duration-500 group-hover:scale-105 group-hover:opacity-0"
          />
          <img
            src={v.back_url}
            alt={`${product.name} - ${v.color} (back)`}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-contain p-6 mix-blend-multiply opacity-0 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
          />
        </span>

        <span className="mt-4 flex items-start justify-between gap-3 px-2 pb-2">
          <span className="line-clamp-2 text-xl font-medium leading-snug text-[#1f1a17] [font-family:var(--font-heading)]">
            {product.name}
          </span>
          <span className="shrink-0 pt-1 text-sm font-semibold text-[#1f1a17]">
            {formatPrice(product.price_usd_cents, product.price_usd_cents_max)}
          </span>
        </span>
      </button>
    </div>
  );
};

/* ------------------- photo card (Roge + blank products) ------------------- */

const PhotoCard = ({ to, image, name, description, price, index }: {
  to: string; image: string; name: string; description: string; price?: string; index: number;
}) => (
  <div
    className="animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both"
    style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
  >
    <Link to={to} className={CARD}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#f3e9de]">
        <img
          src={image}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>

      <div className="mt-4 px-2 pb-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-xl font-medium leading-snug text-[#1f1a17]">{name}</h3>
          {price && <span className="shrink-0 pt-1 text-sm font-semibold text-[#1f1a17]">{price}</span>}
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-[#1f1a17]/60">{description}</p>
      </div>
    </Link>
  </div>
);

/* ---------------------------- quick view ---------------------------- */

const QuickView = ({ product, startIndex, onClose }: {
  product: CatalogProduct | null; startIndex: number; onClose: () => void;
}) => {
  const [idx, setIdx] = useState(startIndex);
  const [side, setSide] = useState<"front" | "back">("front");
  React.useEffect(() => { setIdx(startIndex); setSide("front"); }, [product, startIndex]);
  if (!product) return null;
  const v = product.variants[idx] ?? product.variants[0];

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-4xl gap-0 overflow-y-auto rounded-2xl border-0 p-0 [&>button]:z-20">
        <div className="grid md:grid-cols-2">
          <div className="bg-[#f3e9de] p-6">
            <img
              src={side === "front" ? v.front_url : v.back_url}
              alt={`${product.name} - ${v.color} ${side}`}
              className="aspect-[4/5] w-full object-contain mix-blend-multiply"
            />
            <div className="mt-2 flex justify-center gap-6">
              {(["front", "back"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSide(s)}
                  className={cn(
                    "border-b-2 pb-1 text-sm font-semibold capitalize transition-colors",
                    side === s
                      ? "border-primary text-[#1f1a17]"
                      : "border-transparent text-[#1f1a17]/50 hover:text-[#1f1a17]",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col bg-[#fffbf8] p-6 text-[#1f1a17] sm:p-8">
            <p className="text-lg italic text-primary [font-family:var(--font-heading)]">{product.category}</p>
            <DialogTitle className="mt-1 text-3xl font-medium leading-tight tracking-[-0.01em] sm:text-4xl">
              {product.name}
            </DialogTitle>
            <DialogDescription className="mt-1 text-base text-[#1f1a17]/60">
              Roge Collection
            </DialogDescription>
            <p className="mt-5 text-2xl font-semibold">
              {formatPrice(product.price_usd_cents, product.price_usd_cents_max)}
            </p>

            <div className="mt-7">
              <p className="text-base font-semibold">
                Colour: <span className="font-normal text-[#1f1a17]/65">{v.color}</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {product.variants.map((variant, i) => (
                  <Swatch key={variant.id} color={variant.color} active={i === idx} onClick={() => setIdx(i)} />
                ))}
              </div>
            </div>

            <div className="mt-auto pt-8">
              <Link
                to={`/designer?catalogItem=${v.item_no}`}
                className="flex w-full items-center justify-center rounded-full bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-all hover:brightness-110"
              >
                Customize this piece
              </Link>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

/* -------------------------------- page ------------------------------- */

const CollectionPage = () => {
  const { data, isLoading, error } = useCatalog();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<{ product: CatalogProduct; variant: number } | null>(null);

  const products = data ?? [];
  const entries: Entry[] = useMemo(
    () => [
      ...products.map((product): Entry => ({
        kind: "catalog",
        key: product.id,
        category: product.category,
        search: [product.name, product.category, ...product.variants.map((v) => v.color)].join(" ").toLowerCase(),
        product,
      })),
      ...rogeItems.map((item): Entry => ({
        kind: "roge",
        key: item.id,
        category: ROGE_CATEGORY,
        search: `${item.name} ${item.description} ${ROGE_CATEGORY}`.toLowerCase(),
        item,
      })),
      ...blankProducts.map((item): Entry => ({
        kind: "blank",
        key: item.id,
        category: BLANK_CATEGORY,
        search: `${item.name} ${item.category} ${item.description} ${BLANK_CATEGORY} blank`.toLowerCase(),
        item,
      })),
    ],
    [products],
  );

  const categories = useMemo(() => ["All", ...Array.from(new Set(entries.map((e) => e.category)))], [entries]);

  const filtered = entries.filter((e) => {
    if (category !== "All" && e.category !== category) return false;
    const q = query.trim().toLowerCase();
    return !q || e.search.includes(q);
  });

  return (
    <div className="flex min-h-screen flex-col bg-[#fffbf8] text-[#1f1a17]">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#14100d] text-[#f6eee6]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay"
          style={{ backgroundImage: GRAIN }}
        />
        <div className="container relative mx-auto px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <h1 className="max-w-3xl text-5xl font-medium leading-[1.02] tracking-[-0.025em] sm:text-6xl lg:text-7xl">
            Pick a piece.
            <span className="block italic text-primary">Make it yours.</span>
          </h1>
          <p className="mt-7 max-w-xl text-xl leading-relaxed text-[#f6eee6]/70 [font-family:var(--font-heading)]">
            Ready-to-produce designs from Roge, plus other products you can design from scratch.
            Choose one and it opens straight in the designer.
          </p>
        </div>
      </section>

      {/* Sticky controls */}
      <div className="sticky top-20 z-30 border-b border-[#1f1a17]/10 bg-[#fffbf8]/95 backdrop-blur">
        <div className="container mx-auto flex flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="-mx-4 flex gap-7 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={cn(
                  "shrink-0 border-b-2 pb-1 text-[15px] font-semibold transition-colors",
                  c === category
                    ? "border-primary text-[#1f1a17]"
                    : "border-transparent text-[#1f1a17]/55 hover:text-[#1f1a17]",
                )}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="relative lg:w-72">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products or colours"
              className="h-10 w-full border-0 border-b border-[#1f1a17]/30 bg-transparent pr-14 text-sm outline-none transition-colors placeholder:text-[#1f1a17]/45 focus:border-primary"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-sm font-semibold text-primary hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="container mx-auto flex-grow px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {error && (
          <p className="mb-8 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            Could not load the Lipiza Kisasi pieces: {(error as Error).message}
          </p>
        )}

        {isLoading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-[#1f1a17]/[0.08] bg-white p-3">
                <div className="aspect-[4/5] animate-pulse rounded-xl bg-[#f3e9de]" />
                <div className="mx-2 mt-4 h-4 w-2/3 animate-pulse rounded bg-[#f3e9de]" />
                <div className="mx-2 mb-2 mt-2 h-3 w-1/3 animate-pulse rounded bg-[#f3e9de]" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && (
          <>
            <p className="mb-8 text-lg italic text-[#1f1a17]/55 [font-family:var(--font-heading)]">
              Showing {filtered.length} of {entries.length} products
            </p>
            {filtered.length === 0 ? (
              <div className="py-24 text-center">
                <p className="text-2xl font-medium [font-family:var(--font-heading)]">
                  No products match your search
                </p>
                <button
                  onClick={() => { setQuery(""); setCategory("All"); }}
                  className="mt-4 text-sm font-semibold underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((e, i) => {
                  if (e.kind === "catalog") {
                    return <CatalogCard key={e.key} product={e.product} index={i} onOpen={(product, variant) => setOpen({ product, variant })} />;
                  }
                  if (e.kind === "roge") {
                    return (
                      <PhotoCard
                        key={e.key}
                        to="/designer"
                        image={e.item.image}
                        name={e.item.name}
                        description={e.item.description}
                        price={e.item.price}
                        index={i}
                      />
                    );
                  }
                  return (
                    <PhotoCard
                      key={e.key}
                      to={`/designer?template=${e.item.id}`}
                      image={e.item.image}
                      name={e.item.name}
                      description={e.item.description}
                      index={i}
                    />
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      <QuickView product={open?.product ?? null} startIndex={open?.variant ?? 0} onClose={() => setOpen(null)} />
      <Footer />
    </div>
  );
};

export default CollectionPage;