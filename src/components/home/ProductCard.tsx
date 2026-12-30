import React from "react";
import { Link } from "@/lib/router-compat";

interface ProductCardProps {
  title: string;
  description: string;
  imageUrl: string;
  backImageUrl?: string; // shown on hover
  link?: string;
  fit?: "cover" | "contain"; // "contain" for white-background product shots
}

const ProductCard: React.FC<ProductCardProps> = ({
  title,
  description,
  imageUrl,
  backImageUrl,
  link = "/collection",
  fit = "cover",
}) => {
  const contain = fit === "contain";
  const imgClass = contain
    ? "absolute inset-0 h-full w-full object-contain p-6 mix-blend-multiply"
    : "absolute inset-0 h-full w-full object-cover";

  return (
    <Link to={link} className="group block focus-visible:outline-none">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#f3e9de] ring-primary ring-offset-2 ring-offset-[#fffbf8] group-focus-visible:ring-2">
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          className={`${imgClass} transition-all duration-700 ${
            backImageUrl ? "group-hover:opacity-0" : "group-hover:scale-105"
          }`}
        />

        {backImageUrl && (
          <img
            src={backImageUrl}
            alt={`${title} (back)`}
            loading="lazy"
            className={`${imgClass} opacity-0 transition-opacity duration-700 group-hover:opacity-100`}
          />
        )}
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-xl font-medium leading-snug text-[#1f1a17]">{title}</h3>
          <p className="mt-1 line-clamp-1 text-sm text-[#1f1a17]/60">{description}</p>
        </div>
        <span className="shrink-0 pt-1 text-sm font-semibold text-primary underline-offset-4 group-hover:underline">
          View
        </span>
      </div>
    </Link>
  );
};

export default ProductCard;