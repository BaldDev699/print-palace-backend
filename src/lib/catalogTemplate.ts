import type { Template } from "@/hooks/useTemplates";
import type { CatalogProduct, CatalogVariant } from "@/hooks/useCatalog";
import type React from "react";

// Which built-in product shape is closest to a catalog piece
export function catalogProductType(name: string, category: string): Template["productType"] {
  if (name.toLowerCase().includes("long sleeve")) return "long-sleeve";
  if (category === "Hoodies") return "hoodie";
  if (category === "Vests") return "tank-top";
  return "t-shirt"; // jackets, bottoms, jerseys, polos, tees
}

// Turn one colour of a catalog piece into a designer template
export function catalogToTemplate(
  product: CatalogProduct,
  variant: CatalogVariant,
  canvasWidth = 1080,
  canvasHeight = 1080,
  side: "front" | "back" = "front",
): Template {
  return {
    id: `catalog-${variant.item_no}-${side}`,
    name: `${product.name} (${variant.color})${side === "back" ? " back" : ""}`,
    category: product.category,
    description: product.name,
    thumbnail: side === "back" ? variant.back_url : variant.front_url,
    productType: catalogProductType(product.name, product.category),
    designAreas: [
      {
        id: side,
        name: side === "back" ? "Back print area" : "Front print area",
        x: canvasWidth * 0.35,
        y: canvasHeight * 0.28,
        width: canvasWidth * 0.3,
        height: canvasHeight * 0.3,
      },
    ],
    availableColors: [],
    tags: [product.category.toLowerCase(), variant.color.toLowerCase()],
  };
}

export function getProductParams() {
  if (typeof window === "undefined") return { catalogItem: 0, templateId: "", designId: "" };
  const p = new URLSearchParams(window.location.search);
  const clean = (k: string) => (p.get(k) ?? "").replace(/["']/g, "");
  return {
    catalogItem: Number(clean("catalogItem")) || 0,
    templateId: clean("template"),
    designId: clean("id"),
  };
}

// Approximate swatch colours from a colour name like "Black / cream trim"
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
export function swatchStyle(name: string): React.CSSProperties {
  const parts = name.toLowerCase().split(/[\/,]/).slice(0, 2);
  const found = parts
    .map((p) => COLOR_WORDS.find(([k]) => p.includes(k))?.[1])
    .filter(Boolean) as string[];
  const [a, b] = found.length ? found : ["#9ca3af"];
  return { background: b ? `linear-gradient(135deg, ${a} 50%, ${b} 50%)` : a };
}

export interface SideSnapshot {
  json: any;
  image: string;
  hasContent: boolean;
}

export interface DesignSides {
  front: SideSnapshot;
  back: SideSnapshot | null;
}