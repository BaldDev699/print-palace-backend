import React, { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Template } from "@/hooks/useTemplates";
import type { CatalogProduct, CatalogVariant } from "@/hooks/useCatalog";
import { swatchStyle } from "@/lib/catalogTemplate";
import { Input } from "@/components/ui/input";
import { Star, Search, Package } from "lucide-react";
import { cn } from "@/lib/utils";

interface TemplatesProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templates: Template[];
  onTemplateSelect: (template: Template) => void;
  // Lipiza Kisasi pieces from the Collection
  collection?: CatalogProduct[];
  onCollectionSelect?: (product: CatalogProduct, variant: CatalogVariant) => void;
}

const COLLECTION_PILL = "Lipiza Kisasi";

const CollectionCard = ({
  product,
  onSelect,
}: {
  product: CatalogProduct;
  onSelect: (product: CatalogProduct, variant: CatalogVariant) => void;
}) => {
  const [idx, setIdx] = useState(0);
  const v = product.variants[idx];
  return (
    <div className="group text-left rounded-xl border border-border bg-card overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-lg">
      <button
        type="button"
        onClick={() => onSelect(product, v)}
        className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="relative aspect-square overflow-hidden bg-white">
          <img
            src={v.front_url}
            alt={`${product.name} - ${v.color}`}
            loading="lazy"
            className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <div className="px-3 pt-3">
          <p className="text-sm font-semibold text-foreground truncate">{product.name}</p>
          <p className="text-xs text-muted-foreground truncate">
            {product.category} · {v.color}
          </p>
        </div>
      </button>
      <div className="flex flex-wrap gap-1.5 px-3 pb-3 pt-2">
        {product.variants.slice(0, 8).map((variant, i) => (
          <button
            key={variant.id}
            type="button"
            title={variant.color}
            aria-label={variant.color}
            onClick={() => setIdx(i)}
            className={cn(
              "h-4 w-4 rounded-full border border-white/30 transition-transform hover:scale-110",
              i === idx && "ring-2 ring-primary ring-offset-1 ring-offset-card",
            )}
            style={swatchStyle(variant.color)}
          />
        ))}
        {product.variants.length > 8 && (
          <span className="text-[10px] text-muted-foreground">+{product.variants.length - 8}</span>
        )}
      </div>
    </div>
  );
};

export const Templates: React.FC<TemplatesProps> = ({
  open,
  onOpenChange,
  templates,
  onTemplateSelect,
  collection = [],
  onCollectionSelect,
}) => {
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");

  const categories = useMemo(
    () => [
      "all",
      "popular",
      ...(collection.length ? [COLLECTION_PILL] : []),
      ...Array.from(new Set(templates.map((t) => t.category))),
    ],
    [templates, collection.length],
  );

  const q = query.trim().toLowerCase();

  const filteredTemplates = useMemo(() => {
    if (category === COLLECTION_PILL) return [];
    return templates.filter((t) => {
      const inCategory =
        category === "all" ? true : category === "popular" ? t.popular : t.category === category;
      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q));
      return inCategory && matchesQuery;
    });
  }, [templates, category, q]);

  const filteredCollection = useMemo(() => {
    if (category !== "all" && category !== COLLECTION_PILL) return [];
    return collection.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.variants.some((v) => v.color.toLowerCase().includes(q)),
    );
  }, [collection, category, q]);

  const handleSelect = (template: Template) => {
    onTemplateSelect(template);
    onOpenChange(false);
  };

  const handleCollectionSelect = (product: CatalogProduct, variant: CatalogVariant) => {
    onCollectionSelect?.(product, variant);
    onOpenChange(false);
  };

  const nothing = filteredTemplates.length === 0 && filteredCollection.length === 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[88dvh] sm:h-[80vh] flex flex-col gap-0 p-0 overflow-hidden rounded-2xl bg-background">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 space-y-1 text-left">
          <DialogTitle className="text-2xl font-bold tracking-tight">
            Choose your product
          </DialogTitle>
          <DialogDescription>
            Pick a product to start designing. You can switch any time.
          </DialogDescription>
        </DialogHeader>

        {/* Search + categories */}
        <div className="px-6 pb-4 space-y-3 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products (e.g. hoodie, jacket, banner, black)"
              className="pl-9 h-11 rounded-xl"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                  category === c
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-transparent text-muted-foreground border-border hover:text-foreground hover:border-foreground/40",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5">
          {!nothing ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredCollection.map((product) => (
                <CollectionCard key={product.id} product={product} onSelect={handleCollectionSelect} />
              ))}

              {filteredTemplates.map((template) => {
                const hasPhoto = !!template.thumbnail && template.thumbnail !== "/placeholder.svg";
                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => handleSelect(template)}
                    className="group text-left rounded-xl border border-border bg-card overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="relative aspect-square overflow-hidden bg-white">
                      {hasPhoto ? (
                        <img
                          src={template.thumbnail}
                          alt={template.name}
                          className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="h-full w-full flex flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">
                          <Package className="h-8 w-8" />
                          <span className="text-[11px]">Preview coming soon</span>
                        </div>
                      )}

                      {template.popular && (
                        <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                          <Star className="h-3 w-3 fill-current" />
                          Popular
                        </span>
                      )}
                    </div>

                    <div className="p-3">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {template.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {template.category}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <Search className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="font-medium text-foreground">No products found</p>
              <p className="text-sm text-muted-foreground">
                Try a different search or category.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};