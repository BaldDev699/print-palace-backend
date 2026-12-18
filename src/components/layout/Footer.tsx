import React from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { Mail, Phone, MapPin, Instagram, Facebook } from "lucide-react";

const XIcon = ({ size = 24, ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const socials = [
  { name: "Instagram", icon: Instagram, href: "https://www.instagram.com/" },
  { name: "Facebook", icon: Facebook, href: "https://www.facebook.com/" },
  { name: "X", icon: XIcon, href: "https://x.com/" },
];

const exploreLinks = [
  { label: "Home", to: "/" },
  { label: "Collection", to: "/collection" },
  { label: "Manufacturers", to: "/manufacturers" },
  { label: "Design Studio", to: "/designer" },
];

const companyLinks = [
  { label: "How It Works", scrollTo: "#how-it-works" },
  { label: "About Us", scrollTo: "#about-us" },
  { label: "FAQ", scrollTo: "#faq" },
  { label: "Sign In", to: "/auth" },
];

const linkClass = "text-sm text-neutral-400 transition-colors hover:text-white";
const headingClass = "mb-4 text-xs font-bold uppercase tracking-[0.18em] text-white";

const Footer = () => {
  const location = useLocation();

  const scrollToSection = (e: React.MouseEvent, target: string) => {
    if (location.pathname !== "/") return;
    e.preventDefault();
    document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer id="contact" className="relative overflow-hidden bg-neutral-950 text-neutral-400">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-12 lg:gap-x-8 lg:py-12">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-4">
            <Link
              to="/"
              className="text-3xl font-extrabold tracking-tighter text-white [font-family:var(--font-heading)]"
            >
              roge<span className="text-primary">.</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed">
              Custom printing made simple. Pick a piece, add your artwork, and we bring it to life.
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              {socials.map(({ name, icon: Icon, href }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Roge on ${name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-neutral-300 transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2 lg:col-start-6">
            <h4 className={headingClass}>Explore</h4>
            <ul className="space-y-2.5">
              {exploreLinks.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h4 className={headingClass}>Company</h4>
            <ul className="space-y-2.5">
              {companyLinks.map((item) => (
                <li key={item.label}>
                  {item.scrollTo ? (
                    <Link
                      to="/"
                      state={{ scrollTo: item.scrollTo }}
                      onClick={(e) => scrollToSection(e, item.scrollTo!)}
                      className={linkClass}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <Link to={item.to!} className={linkClass}>
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 lg:col-span-3">
            <h4 className={headingClass}>Contact</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="mailto:rogeprints@gmail.com"
                  className="flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-primary" />
                  rogeprints@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="tel:+2222222220"
                  className="flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0 text-primary" />
                  +222 222 2220
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-primary" />
                Worldwide
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 py-4 text-xs sm:flex-row">
          <p>&copy; {new Date().getFullYear()} roge. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="#" className="transition-colors hover:text-white">
              Privacy
            </a>
            <a href="#" className="transition-colors hover:text-white">
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;