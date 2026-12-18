import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/lib/router-compat";

interface ProductCardProps {
  title: string;
  description: string;
  imageUrl: string;
  backImageUrl?: string; // shown on hover
  link?: string;
  fit?: "cover" | "contain"; // "contain" for white cut-out product shots
}

const ProductCard: React.FC<ProductCardProps> = ({
  title,
  description,
  imageUrl,
  backImageUrl,
  link = "/designer",
  fit = "cover",
}) => {
  const contain = fit === "contain";
  const imgClass = contain
    ? "absolute inset-0 h-full w-full object-contain p-6 pb-32"
    : "absolute inset-0 h-full w-full object-cover";

  return (
    <Link
      to={link}
      className={`group relative block aspect-[4/5] overflow-hidden rounded-2xl shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        contain ? "bg-white" : "bg-neutral-900"
      }`}
    >
      {/* Front image */}
      <img
        src={imageUrl}
        alt={title}
        loading="lazy"
        className={`${imgClass} transition-all duration-700 ${
          backImageUrl ? "group-hover:opacity-0" : contain ? "group-hover:scale-105" : "group-hover:scale-110"
        }`}
      />

      {/* Back image: fades in on hover */}
      {backImageUrl && (
        <img
          src={backImageUrl}
          alt={`${title} (back)`}
          loading="lazy"
          className={`${imgClass} opacity-0 transition-opacity duration-700 group-hover:opacity-100`}
        />
      )}

      {/* Gradient so the text is always readable */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

      {/* Arrow badge */}
      <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-900 shadow-md ring-1 ring-black/5 transition-all duration-300 group-hover:rotate-45 group-hover:bg-primary group-hover:text-primary-foreground">
        <ArrowUpRight className="h-5 w-5" />
      </span>

      {/* Text */}
      <div className="absolute inset-x-0 bottom-0 p-6 text-left">
        <h3 className="text-xl font-bold leading-snug text-white sm:text-2xl line-clamp-2">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-white/75 line-clamp-2">{description}</p>
        <span className="mt-4 inline-block h-1 w-10 rounded-full bg-primary transition-all duration-300 group-hover:w-20" />
      </div>
    </Link>
  );
};

export default ProductCard;