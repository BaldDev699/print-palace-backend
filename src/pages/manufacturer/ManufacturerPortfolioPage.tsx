import React, { useState, useEffect } from "react";
import { useManufacturer } from "@/hooks/useManufacturer";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "./PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ImageIcon, Plus, Upload, Loader2, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PortfolioItem {
  id: string;
  title: string;
  description?: string;
  image_url: string;
  category?: string;
  tags?: string[];
  is_featured: boolean;
  created_at: string;
}

export const ManufacturerPortfolioPage: React.FC = () => {
  const { manufacturer, loading: manufacturerLoading } = useManufacturer();
  const { toast } = useToast();
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const fetchPortfolio = async () => {
    if (!manufacturer) return;

    try {
      const { data, error } = await supabase
        .from("manufacturer_portfolio")
        .select("*")
        .eq("manufacturer_id", manufacturer.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPortfolioItems((data || []) as any);
    } catch (error) {
      console.error("Error fetching portfolio:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manufacturer]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manufacturer || !selectedFile) return;

    setIsUploading(true);

    try {
      const fileExt = selectedFile.name.split(".").pop();
      const fileName = `${manufacturer.user_id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("manufacturer-portfolio")
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("manufacturer-portfolio").getPublicUrl(fileName);

      const { error: insertError } = await supabase.from("manufacturer_portfolio").insert({
        manufacturer_id: manufacturer.id,
        title,
        description: description || null,
        category: category || null,
        tags: tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        image_url: publicUrl,
      });

      if (insertError) throw insertError;

      toast({
        title: "Portfolio item added",
        description: "Your portfolio item has been successfully added.",
      });

      setTitle("");
      setDescription("");
      setCategory("");
      setTags("");
      setSelectedFile(null);
      setIsDialogOpen(false);
      fetchPortfolio();
    } catch (error: any) {
      console.error("Error adding portfolio item:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add portfolio item.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const deletePortfolioItem = async (item: PortfolioItem) => {
    if (!window.confirm(`Delete "${item.title}" from your portfolio?`)) return;

    try {
      const { error } = await supabase.from("manufacturer_portfolio").delete().eq("id", item.id);

      if (error) throw error;

      const fileName = item.image_url.split("/").pop();
      if (fileName) {
        await supabase.storage
          .from("manufacturer-portfolio")
          .remove([`${manufacturer?.user_id}/${fileName}`]);
      }

      toast({
        title: "Item deleted",
        description: "Portfolio item has been removed.",
      });

      setPortfolioItems((prev) => prev.filter((p) => p.id !== item.id));
    } catch (error: any) {
      console.error("Error deleting item:", error);
      toast({
        title: "Error",
        description: "Failed to delete portfolio item.",
        variant: "destructive",
      });
    }
  };

  if (manufacturerLoading || loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ImageIcon}
        title="Portfolio"
        description={`Show customers your best work (${portfolioItems.length} ${
          portfolioItems.length === 1 ? "item" : "items"
        })`}
        actions={
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add Portfolio Item</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium">Image</label>
                  <div className="rounded-xl border-2 border-dashed border-border p-6 text-center transition-colors hover:border-primary/50">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      id="image-upload"
                      required
                    />
                    <label htmlFor="image-upload" className="cursor-pointer">
                      <Upload className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        {selectedFile ? selectedFile.name : "Click to upload image"}
                      </p>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">Title</label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter portfolio item title"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">Description</label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe this work..."
                    rows={3}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">Category</label>
                  <Input
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g., T-Shirts, Hoodies, Embroidery"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">Tags</label>
                  <Input
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="custom, screen printing, corporate (comma separated)"
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isUploading}>
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    "Add to Portfolio"
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {portfolioItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center">
          <ImageIcon className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
          <p className="font-medium">No portfolio items yet</p>
          <p className="mb-5 mt-1 text-sm text-muted-foreground">
            Add photos of past work so customers can see your quality
          </p>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Your First Item
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {portfolioItems.map((item) => (
            <article
              key={item.id}
              className="group overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {item.category && (
                  <Badge className="absolute left-3 top-3 border-0 bg-black/60 text-white backdrop-blur">
                    {item.category}
                  </Badge>
                )}
                <Button
                  variant="destructive"
                  size="icon"
                  aria-label={`Delete ${item.title}`}
                  className="absolute right-3 top-3 h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                  onClick={() => deletePortfolioItem(item)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-2 p-4">
                <h3 className="font-bold">{item.title}</h3>
                {item.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                )}
                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};