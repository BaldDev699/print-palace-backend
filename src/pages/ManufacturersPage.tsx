import React, { useEffect, useMemo, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MapPin,
  Clock,
  Package,
  BadgeCheck,
  Plus,
  Search,
  Mail,
  Globe,
  ArrowRight,
  TrendingUp,
  Store,
  ShieldCheck,
  Zap,
  Palette,
  Factory,
  Truck,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ManufacturerForm } from "@/components/manufacturers/ManufacturerForm";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useNavigate } from "@/lib/router-compat";
import { cn } from "@/lib/utils";

interface Manufacturer {
  id: string;
  company_name: string;
  contact_email: string;
  contact_phone?: string;
  address?: string;
  specialties: string[] | null;
  minimum_order_quantity: number;
  lead_time_days: number;
  certifications: string[] | null;
  website_url?: string;
  description?: string;
  is_verified: boolean;
}

const benefits = [
  {
    icon: TrendingUp,
    title: "Get more orders",
    text: "Receive print orders from customers who have already finished their designs.",
  },
  {
    icon: Store,
    title: "Showcase your work",
    text: "Highlight your equipment, specialties and lead times.",
  },
  {
    icon: ShieldCheck,
    title: "Build trust",
    text: "A verified badge shows customers you're a reliable partner.",
  },
];

const flow = [
  { icon: Palette, title: "You design", text: "Pick a piece and add your artwork" },
  { icon: Factory, title: "Partner produces", text: "A verified maker prints your order" },
  { icon: Truck, title: "Delivered", text: "Tracked from production to your door" },
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const ManufacturersPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [userManufacturer, setUserManufacturer] = useState<Manufacturer | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [specialty, setSpecialty] = useState<string>("all");

  useEffect(() => {
    fetchManufacturers();
    if (user) fetchUserManufacturer();
  }, [user]);

  // Manufacturers returning from sign-in go straight to their portal
  useEffect(() => {
    if (userManufacturer && user) {
      const fromAuth = new URLSearchParams(window.location.search).get("from") === "auth";
      if (fromAuth) navigate("/manufacturer/orders");
    }
  }, [userManufacturer, user]);

  const fetchManufacturers = async () => {
    try {
      const { data, error } = await supabase.rpc("get_public_manufacturers");
      if (error) throw error;
      setManufacturers((data || []) as any);
    } catch (error) {
      console.error("Error fetching manufacturers:", error);
      toast.error("Failed to load manufacturers");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserManufacturer = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from("manufacturers")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      setUserManufacturer(data as any);
    } catch (error) {
      console.error("Error fetching user manufacturer:", error);
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    fetchManufacturers();
    fetchUserManufacturer();
  };

  const allSpecialties = useMemo(() => {
    const set = new Set<string>();
    manufacturers.forEach((m) => m.specialties?.forEach((s) => set.add(s)));
    return Array.from(set).slice(0, 12);
  }, [manufacturers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return manufacturers.filter((m) => {
      if (verifiedOnly && !m.is_verified) return false;
      if (specialty !== "all" && !m.specialties?.includes(specialty)) return false;
      if (!q) return true;
      return (
        m.company_name.toLowerCase().includes(q) ||
        (m.description || "").toLowerCase().includes(q) ||
        (m.specialties || []).some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [manufacturers, query, verifiedOnly, specialty]);

  const verifiedCount = manufacturers.filter((m) => m.is_verified).length;
  const leadTimes = manufacturers.map((m) => m.lead_time_days || 0);
  const minLead = leadTimes.length ? Math.min(...leadTimes) : 0;
  const maxLead = leadTimes.length ? Math.max(...leadTimes) : 0;
  const minOrders = manufacturers.map((m) => m.minimum_order_quantity || 0);
  const minMoq = minOrders.length ? Math.min(...minOrders) : 0;
  const maxMoq = minOrders.length ? Math.max(...minOrders) : 0;

  const stats = [
    { label: "Partners", value: manufacturers.length || "–" },
    { label: "Verified", value: verifiedCount || "–" },
    { label: "Fastest turnaround", value: minLead ? `${minLead} days` : "–" },
  ];

  const clearFilters = () => {
    setQuery("");
    setVerifiedOnly(false);
    setSpecialty("all");
  };

  const hasFilters = query !== "" || verifiedOnly || specialty !== "all";

  const joinButtons = user ? (
    !userManufacturer ? (
      <Button size="lg" className="gap-2" onClick={() => setShowForm(true)}>
        <Plus className="h-5 w-5" />
        Register as a partner
      </Button>
    ) : (
      <>
        <Button size="lg" onClick={() => navigate("/manufacturer/orders")}>
          Go to dashboard
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="border-white/30 bg-transparent text-white hover:bg-white hover:text-black"
          onClick={() => setShowForm(true)}
        >
          Edit profile
        </Button>
      </>
    )
  ) : (
    <Button
      size="lg"
      className="gap-2"
      onClick={() => navigate("/auth?redirect=manufacturers&from=manufacturers")}
    >
      <Plus className="h-5 w-5" />
      Sign in to register
    </Button>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="flex-grow">
        {/* Hero */}
        <section className="relative overflow-hidden bg-neutral-950 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,color-mix(in_srgb,var(--primary)_28%,transparent),transparent_45%)]" />
          <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]" />

          <div className="container relative mx-auto grid items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
                <Factory className="h-3.5 w-3.5" />
                Manufacturing partners
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
                Meet the makers behind <span className="text-primary">every print.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg text-white/70">
                You create the design. Our verified partners print, stitch and deliver it with
                precision and quality.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button size="lg" className="gap-2" asChild>
                  <a href="#partners">
                    Browse partners <ArrowRight className="h-5 w-5" />
                  </a>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 bg-transparent text-white hover:bg-white hover:text-black"
                  asChild
                >
                  <Link to="/collection">Start designing</Link>
                </Button>
              </div>

              <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6">
                {stats.map((s) => (
                  <div key={s.label}>
                    <dd className="text-2xl font-bold sm:text-3xl [font-family:var(--font-heading)]">
                      {s.value}
                    </dd>
                    <dt className="text-xs text-white/60">{s.label}</dt>
                  </div>
                ))}
              </dl>
            </div>

            {/* How an order flows */}
            <div className="hidden lg:block">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <p className="mb-5 text-xs font-semibold uppercase tracking-widest text-white/60">
                  How your order flows
                </p>
                <ol className="space-y-5">
                  {flow.map(({ icon: Icon, title, text }, i) => (
                    <li key={title} className="relative flex items-center gap-4">
                      {i < flow.length - 1 && (
                        <span className="absolute left-6 top-12 h-5 w-px bg-white/15" />
                      )}
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/30">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-semibold [font-family:var(--font-heading)]">{title}</p>
                        <p className="text-sm text-white/60">{text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section
          id="partners"
          className="sticky top-20 z-30 border-b border-border bg-background/90 backdrop-blur"
        >
          <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or specialty"
                  className="h-11 rounded-xl pl-9"
                />
              </div>
              <button
                type="button"
                onClick={() => setVerifiedOnly((v) => !v)}
                className={cn(
                  "inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors",
                  verifiedOnly
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                )}
              >
                <BadgeCheck className="h-4 w-4" />
                Verified only
              </button>
            </div>

            {allSpecialties.length > 0 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {["all", ...allSpecialties].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpecialty(s)}
                    className={cn(
                      "shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold capitalize transition-colors",
                      specialty === s
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Directory */}
        <section className="container mx-auto px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-foreground">
                Our manufacturing partners
              </h2>
              <p className="mt-1.5 text-muted-foreground">
                Compare lead times, minimum orders and specialties.
              </p>
            </div>
            {!loading && (
              <p className="text-sm font-medium text-muted-foreground">
                Showing {filtered.length} of {manufacturers.length}
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="ml-3 font-semibold text-primary hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </p>
            )}
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-4 rounded-2xl border border-border p-6">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-14 w-14 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((m) => {
                const summary = m.description?.split("\n\n")[0];
                const specs = m.specialties ?? [];
                const fastest = minLead < maxLead && m.lead_time_days === minLead;
                const lowestMin = minMoq < maxMoq && m.minimum_order_quantity === minMoq;

                return (
                  <article
                    key={m.id}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10"
                  >
                    <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-primary to-orange-300 transition-transform duration-500 group-hover:scale-x-100" />

                    {/* Top */}
                    <div className="flex items-start gap-4">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 text-lg font-extrabold text-primary ring-1 ring-primary/20 [font-family:var(--font-heading)]">
                        {initials(m.company_name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="flex items-center gap-1.5 text-lg font-bold text-foreground">
                          <span className="truncate">{m.company_name}</span>
                          {m.is_verified && (
                            <BadgeCheck
                              className="h-5 w-5 shrink-0 text-green-500"
                              aria-label="Verified"
                            />
                          )}
                        </h3>
                        {m.address ? (
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="truncate">{m.address}</span>
                          </p>
                        ) : (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {m.is_verified ? "Verified partner" : "Pending verification"}
                          </p>
                        )}
                      </div>
                    </div>

                    {(fastest || lowestMin) && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {fastest && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                            <Zap className="h-3 w-3" /> Fastest
                          </span>
                        )}
                        {lowestMin && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2.5 py-0.5 text-[11px] font-bold text-green-600">
                            <Package className="h-3 w-3" /> Lowest minimum
                          </span>
                        )}
                      </div>
                    )}

                    {/* Description */}
                    <p className="mt-4 line-clamp-3 min-h-[3.75rem] text-sm leading-relaxed text-muted-foreground">
                      {summary || "Custom manufacturing services"}
                    </p>

                    {/* Stats */}
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-muted/60 p-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-foreground font-bold">Lead time</p>
                        <p className="mt-1 text-sm font-bold text-foreground">
                          {plural(m.lead_time_days, "day")}
                        </p>
                      </div>
                      <div className="rounded-xl bg-muted/60 p-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-foreground font-bold">Minimum order</p>
                        <p className="mt-1 text-sm font-bold text-foreground">
                          {plural(m.minimum_order_quantity, "unit")}
                        </p>
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="mt-4 flex min-h-[1.75rem] flex-wrap gap-1.5">
                      {specs.length > 0 ? (
                        <>
                          {specs.slice(0, 3).map((s, i) => (
                            <Badge key={i} variant="secondary" className="text-xs font-medium">
                              {s}
                            </Badge>
                          ))}
                          {specs.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{specs.length - 3}
                            </Badge>
                          )}
                        </>
                      ) : (
                        <Badge variant="outline" className="text-xs font-medium">
                          General printing
                        </Badge>
                      )}
                    </div>

                    {(m.certifications?.length ?? 0) > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.certifications?.slice(0, 3).map((c, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {c}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="mt-auto flex gap-2 pt-6">
                      <Button className="flex-1 gap-2" asChild>
                        <Link to="/collection">
                          Start an order
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </Link>
                      </Button>
                      {m.contact_email && (
                        <Button variant="outline" size="icon" asChild>
                          <a
                            aria-label={`Email ${m.company_name}`}
                            href={`mailto:${m.contact_email}?subject=${encodeURIComponent(
                              `Inquiry from Roge Print Studio — ${m.company_name}`,
                            )}`}
                          >
                            <Mail className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                      {m.website_url && (
                        <Button variant="outline" size="icon" asChild>
                          <a
                            aria-label={`Visit ${m.company_name} website`}
                            href={m.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Globe className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border py-16 text-center">
              <Search className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
              <p className="font-medium text-foreground">
                {manufacturers.length === 0
                  ? "No manufacturers yet. Be the first to join!"
                  : "No manufacturers match your filters"}
              </p>
              {manufacturers.length > 0 && (
                <Button variant="outline" size="sm" className="mt-4" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
            </div>
          )}
        </section>

        {/* Join as a partner */}
        <section id="join" className="relative overflow-hidden bg-neutral-950 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_30%,color-mix(in_srgb,var(--primary)_22%,transparent),transparent_45%)]" />
          <div className="container relative mx-auto px-4 py-16 sm:px-6 md:py-20 lg:px-8">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                For manufacturers
              </span>
              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                Run a print shop? Receive orders through Roge.
              </h2>
              <p className="mt-4 text-white/70">
                Customers handle the design. You receive ready-to-print orders and produce them.
              </p>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {benefits.map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur transition-colors hover:border-primary/40"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-bold">{title}</h3>
                  <p className="mt-1 text-sm text-white/60">{text}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-3">{joinButtons}</div>
          </div>
        </section>
      </main>

      {showForm && (
        <ManufacturerForm
          manufacturer={userManufacturer}
          onSuccess={handleFormSuccess}
          onCancel={() => setShowForm(false)}
        />
      )}

      <Footer />
    </div>
  );
};

export default ManufacturersPage;