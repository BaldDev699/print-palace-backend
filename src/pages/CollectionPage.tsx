import React, { useMemo, useState } from "react";
import { ArrowRight, Search, Sparkles, X } from "lucide-react";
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

// Turn a colour name like "Black / cream trim" into swatch colours.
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

const Swatch = ({ color, active, onClick, onHover, size = "sm" }: {
  color: string; active: boolean; onClick?: () => void; onHover?: () => void; size?: "sm" | "lg";
}) => (
  <button
    type="button"
    title={color}
    aria-label={color}
    onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClick?.(); }}
    onMouseEnter={onHover}
    className={cn(
      "rounded-full border border-black/15 transition-all hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      size === "sm" ? "h-5 w-5" : "h-8 w-8",
      active && "ring-2 ring-primary ring-offset-2 ring-offset-background scale-110",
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
  const [idx, setIdx] = useState(0);
  const v = product.variants[idx];
  const shown = product.variants.slice(0, 7);
  const extra = product.variants.length - shown.length;

  return (
    <div
      className="group animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <button
        type="button"
        onClick={() => onOpen(product, idx)}
        className="relative block aspect-[4/5] w-full overflow-hidden rounded-3xl bg-gradient-to-b from-neutral-50 to-neutral-200/80 text-left shadow-sm ring-1 ring-black/5 transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <img
          src={v.front_url}
          alt={`${product.name} - ${v.color}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-contain p-6 mix-blend-multiply transition-opacity duration-500 group-hover:opacity-0"
        />
        <img
          src={v.back_url}
          alt={`${product.name} - ${v.color} (back)`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-contain p-6 mix-blend-multiply opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[13px] font-semibold uppercase tracking-wider text-neutral-700 shadow-sm backdrop-blur">
          {product.category}
        </span>
        <span className="absolute bottom-4 left-1/2 -translate-x-1/2 translate-y-2 rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          Quick view
        </span>
      </button>

      <div className="px-1 pt-6 font-sans">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground">{product.name}</h3>
          <span className="shrink-0 text-sm font-semibold text-primary">
            {formatPrice(product.price_usd_cents, product.price_usd_cents_max)}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground"></p>
        <div className="mt-3 flex items-center gap-2">
          {shown.map((variant, i) => (
            <Swatch key={variant.id} color={variant.color} active={i === idx} onHover={() => setIdx(i)} onClick={() => setIdx(i)} />
          ))}
          {extra > 0 && <span className="text-xs text-muted-foreground">+{extra}</span>}
        </div>
      </div>
    </div>
  );
};

/* ------------------- photo card (Roge + blank products) ------------------- */

const PhotoCard = ({ to, image, name, description, badge, price, index }: {
  to: string; image: string; name: string; description: string; badge: string; price?: string; index: number;
}) => (
  <Link
    to={to}
    className="group block animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both"
    style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
  >
    <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-neutral-900 shadow-sm ring-1 ring-black/5 transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-2xl">
      <img
        src={image}
        alt={name}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-700 shadow-sm backdrop-blur">
        {badge}
      </span>
      <span className="absolute bottom-4 left-1/2 -translate-x-1/2 translate-y-2 rounded-full bg-white px-4 py-1.5 text-xs font-medium text-neutral-900 opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        Customize
      </span>
    </div>
    <div className="px-1 pt-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground">{name}</h3>
        {price && <span className="shrink-0 text-sm font-semibold text-primary">{price}</span>}
      </div>
      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{description}</p>
    </div>
  </Link>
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
      <DialogContent className="max-w-4xl gap-0 overflow-hidden rounded-3xl border-0 p-0 [&>button]:z-20">
        <div className="grid md:grid-cols-2">
          <div className="relative bg-gradient-to-b from-neutral-50 to-neutral-200/80 p-6">
            <img
              src={side === "front" ? v.front_url : v.back_url}
              alt={`${product.name} - ${v.color} ${side}`}
              className="aspect-[4/5] w-full object-contain mix-blend-multiply"
            />
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 rounded-full bg-white p-1 shadow-md ring-1 ring-black/5">
              {(["front", "back"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSide(s)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-colors",
                    side === s ? "bg-neutral-900 text-white" : "text-neutral-600 hover:text-neutral-900",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col p-6 sm:p-8">
            <span className="text-xl font-bold uppercase tracking-widest text-primary">{product.category}</span>
            <DialogTitle className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">{product.name}</DialogTitle>
            <DialogDescription className="mt-1 text-lg text-muted-foreground font-semibold">
             Roge Collection
            </DialogDescription>
            <p className="mt-4 text-2xl font-bold text-primary">
              {formatPrice(product.price_usd_cents, product.price_usd_cents_max)}
            </p>

            <div className="mt-6">
              <p className="text-lg font-lg font-semibold text-foreground">
                Colour Choice: <span className="font-sans text-muted-foreground">{v.color}</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {product.variants.map((variant, i) => (
                  <Swatch key={variant.id} size="lg" color={variant.color} active={i === idx} onClick={() => setIdx(i)} />
                ))}
              </div>
            </div>

            <div className="mt-auto pt-8">
              <Link
                to={`/designer?catalogItem=${v.item_no}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Customize this piece <ArrowRight className="h-4 w-4" />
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
  const colourways = products.reduce((n, p) => n + p.variants.length, 0);
  const lowest = products.length ? Math.min(...products.map((p) => p.price_usd_cents)) : 0;

  const filtered = entries.filter((e) => {
    if (category !== "All" && e.category !== category) return false;
    const q = query.trim().toLowerCase();
    return !q || e.search.includes(q);
  });

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/30 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-primary/20 blur-[140px]" />
        <div className="container relative mx-auto px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white/85 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> The collection
          </span>
          <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            Pick a piece. <span className="text-primary">Make it yours.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base text-white/85 sm:text-lg">
            Ready-to-produce designs from Roge, plus other products you can design from
            scratch. Choose one and it opens straight in the designer
          </p>

        </div>
      </section>

      {/* Sticky controls */}
      <div className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur font-semibold">
        <div className="container mx-auto flex flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products or colours"
              className="h-10 w-full rounded-full border border-border bg-background pl-9 pr-9 text-sm outline-none focus:ring-2 focus:ring-ring lg:w-72"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors",
                  c === category ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted",
                )}
              >
                {c}
              </button>
            ))}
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
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i}>
                <div className="aspect-[4/5] animate-pulse rounded-3xl bg-muted" />
                <div className="mt-4 h-4 w-2/3 animate-pulse rounded bg-muted" />
                <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && (
          <>
            <p className="mb-8 text-lg text-orange-600 text-muted-foreground font-semibold ">
              Showing {filtered.length} of {entries.length} products
            </p>
            {filtered.length === 0 ? (
              <div className="py-24 text-center">
                <p className="text-lg font-semibold">No products match your search</p>
                <button
                  onClick={() => { setQuery(""); setCategory("All"); }}
                  className="mt-4 text-sm font-medium text-primary hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
                        badge={ROGE_CATEGORY}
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
                      badge={e.item.category}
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