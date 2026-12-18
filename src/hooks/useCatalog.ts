import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface CatalogVariant {
  id: string;
  item_no: number;
  color: string;
  front_url: string;
  back_url: string;
}
export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  base_reference: string | null;
  price_usd_cents: number;
  price_usd_cents_max: number;
  variants: CatalogVariant[];
}

const publicUrl = (path: string) =>
  supabase.storage.from("catalog").getPublicUrl(path).data.publicUrl;

export function useCatalog(client = "lipiza-kisasi") {
  return useQuery({
    queryKey: ["catalog", client],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<CatalogProduct[]> => {
      const { data, error } = await supabase
        .from("catalog_products")
        .select("*, catalog_variants(*)")
        .eq("client", client)
        .order("sort_order");
      if (error) throw error;
      return (data ?? []).map((p: any) => ({
        ...p,
        variants: (p.catalog_variants ?? [])
          .sort((a: any, b: any) => a.sort_order - b.sort_order)
          .map((v: any) => ({
            id: v.id,
            item_no: v.item_no,
            color: v.color,
            front_url: publicUrl(v.front_path),
            back_url: publicUrl(v.back_path),
          })),
      }));
    },
  });
}
