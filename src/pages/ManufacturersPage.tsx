import React, { useEffect, useMemo, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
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

// Faint paper grain
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.6'/%3E%3C/svg%3E")`;

const benefits = [
  {
    title: "Get more orders",
    text: "Receive print orders from customers who have already finished their designs.",
  },
  {
    title: "Showcase your work",
    text: "Highlight your equipment, specialties and lead times.",
  },
  {
    title: "Build trust",
    text: "A verified badge shows customers you're a reliable partner.",
  },
];

const flow = [
  { title: "You design", text: "Pick a piece and add your artwork." },
  { title: "A partner produces", text: "A verified maker prints your order." },
  { title: "Delivered", text: "Tracked from production to your door." },
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const pill =
  "inline-flex items-center justify-center rounded-full px-8 py-4 text-base font-semibold transition-all";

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
      <button
        onClick={() => setShowForm(true)}
        className={cn(pill, "bg-primary text-primary-foreground hover:brightness-110")}
      >
        Register as a partner
      </button>
    ) : (
      <>
        <button
          onClick={() => navigate("/manufacturer/orders")}
          className={cn(pill, "bg-primary text-primary-foreground hover:brightness-110")}
        >
          Go to dashboard
        </button>
        <button
          onClick={() => setShowForm(true)}
          className={cn(pill, "border border-white/30 text-[#f6eee6] hover:bg-white hover:text-black")}
        >
          Edit profile
        </button>
      </>
    )
  ) : (
    <button
      onClick={() => navigate("/auth?redirect=manufacturers&from=manufacturers")}
      className={cn(pill, "bg-primary text-primary-foreground hover:brightness-110")}
    >
      Sign in to register
    </button>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#fffbf8] text-[#1f1a17]">
      <Header />

      <main className="flex-grow">
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#14100d] text-[#f6eee6]">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay"
            style={{ backgroundImage: GRAIN }}
          />

          <div className="container relative mx-auto grid items-center gap-14 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20 lg:px-8">
            <div>
              <h1 className="text-5xl font-medium leading-[1.02] tracking-[-0.025em] sm:text-6xl lg:text-7xl">
                Meet the makers behind
                <span className="block italic text-primary">every print.</span>
              </h1>
              <p className="mt-7 max-w-lg text-xl leading-relaxed text-[#f6eee6]/70 [font-family:var(--font-heading)]">
                You create the design. Our verified partners print, stitch and deliver it with
                precision and quality.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <a
                  href="#partners"
                  className={cn(pill, "bg-primary text-primary-foreground hover:-translate-y-0.5 hover:brightness-110")}
                >
                  Browse partners
                </a>
                <Link
                  to="/collection"
                  className={cn(pill, "border border-white/30 text-[#f6eee6] hover:bg-white hover:text-black")}
                >
                  Start designing
                </Link>
              </div>

              <dl className="mt-14 grid max-w-md grid-cols-3">
                {stats.map((s) => (
                  <div key={s.label} className="border-l border-white/20 pl-5 first:border-l-0 first:pl-0">
                    <dd className="text-4xl font-medium [font-family:var(--font-heading)]">{s.value}</dd>
                    <dt className="mt-1 text-sm text-[#f6eee6]/55">{s.label}</dt>
                  </div>
                ))}
              </dl>
            </div>

            {/* How an order flows */}
            <div className="hidden lg:block">
              <p className="mb-2 text-lg italic text-[#f6eee6]/55 [font-family:var(--font-heading)]">
                How your order flows
              </p>
              <ol>
                {flow.map((step, i) => (
                  <li key={step.title} className="flex items-baseline gap-6 border-t border-white/15 py-6 last:border-b">
                    <span className="text-3xl italic text-primary [font-family:var(--font-heading)]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-2xl font-medium [font-family:var(--font-heading)]">{step.title}</p>
                      <p className="mt-1 text-[15px] text-[#f6eee6]/60">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section
          id="partners"
          className="sticky top-20 z-30 border-b border-[#1f1a17]/10 bg-[#fffbf8]/95 backdrop-blur"
        >
          <div className="container mx-auto flex flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div className="-mx-4 flex gap-7 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden">
              {["all", ...allSpecialties].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpecialty(s)}
                  className={cn(
                    "shrink-0 border-b-2 pb-1 text-[15px] font-semibold capitalize transition-colors",
                    specialty === s
                      ? "border-primary text-[#1f1a17]"
                      : "border-transparent text-[#1f1a17]/55 hover:text-[#1f1a17]",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="relative w-full sm:w-64">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or specialty"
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

              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="h-4 w-4 cursor-pointer accent-[hsl(16,90%,48%)]"
                />
                Verified only
              </label>
            </div>
          </div>
        </section>

        {/* Directory */}
        <section className="container mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-4xl font-medium leading-[1.05] tracking-[-0.02em] sm:text-5xl">
                Our manufacturing <span className="italic text-primary">partners</span>
              </h2>
              <p className="mt-3 text-lg text-[#1f1a17]/65">
                Compare lead times, minimum orders and specialties.
              </p>
            </div>
            {!loading && (
              <p className="text-lg italic text-[#1f1a17]/55 [font-family:var(--font-heading)]">
                Showing {filtered.length} of {manufacturers.length}
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="ml-4 text-base font-semibold not-italic text-primary hover:underline [font-family:var(--font-sans,inherit)]"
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
                <div key={i} className="space-y-4 rounded-2xl border border-[#1f1a17]/[0.08] bg-white p-6">
                  <div className="h-6 w-2/3 animate-pulse rounded bg-[#f3e9de]" />
                  <div className="h-16 w-full animate-pulse rounded bg-[#f3e9de]" />
                  <div className="h-14 w-full animate-pulse rounded bg-[#f3e9de]" />
                  <div className="h-12 w-full animate-pulse rounded-full bg-[#f3e9de]" />
                </div>
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((m) => {
                const summary = m.description?.split("\n\n")[0];
                const specs = m.specialties ?? [];
                const certs = m.certifications ?? [];
                const fastest = minLead < maxLead && m.lead_time_days === minLead;
                const lowestMin = minMoq < maxMoq && m.minimum_order_quantity === minMoq;
                const tags = [fastest && "Fastest", lowestMin && "Lowest minimum"].filter(Boolean).join(" · ");

                return (
                  <article
                    key={m.id}
                    className="group flex flex-col rounded-2xl border border-[#1f1a17]/[0.08] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#1f1a17]/15 hover:shadow-xl hover:shadow-[#4a2c12]/10"
                  >
                    {/* Top */}
                    <div className="flex items-start gap-4">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#f3e9de] text-xl font-medium text-primary [font-family:var(--font-heading)]">
                        {initials(m.company_name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-2xl font-medium leading-tight">{m.company_name}</h3>
                        <p className="mt-0.5 truncate text-sm italic text-[#1f1a17]/55 [font-family:var(--font-heading)]">
                          {m.is_verified ? (
                            <span className="text-green-700">Verified</span>
                          ) : (
                            "Pending verification"
                          )}
                          {m.address && ` · ${m.address}`}
                        </p>
                      </div>
                    </div>

                    {tags && (
                      <p className="mt-3 text-sm italic text-primary [font-family:var(--font-heading)]">{tags}</p>
                    )}

                    {/* Description */}
                    <p className="mt-4 line-clamp-3 min-h-[3.75rem] text-[15px] leading-relaxed text-[#1f1a17]/65">
                      {summary || "Custom manufacturing services"}
                    </p>

                    {/* Numbers */}
                    <dl className="mt-5 grid grid-cols-2 border-y border-[#1f1a17]/10 py-4">
                      <div>
                        <dd className="text-2xl font-medium [font-family:var(--font-heading)]">
                          {plural(m.lead_time_days, "day")}
                        </dd>
                        <dt className="mt-0.5 text-xs text-[#1f1a17]/55">Lead time</dt>
                      </div>
                      <div className="border-l border-[#1f1a17]/10 pl-5">
                        <dd className="text-2xl font-medium [font-family:var(--font-heading)]">
                          {plural(m.minimum_order_quantity, "unit")}
                        </dd>
                        <dt className="mt-0.5 text-xs text-[#1f1a17]/55">Minimum order</dt>
                      </div>
                    </dl>

                    {/* Specialties */}
                    <p className="mt-4 min-h-[2.5rem] text-sm leading-relaxed text-[#1f1a17]/70">
                      {specs.length > 0
                        ? `${specs.slice(0, 3).join(" · ")}${specs.length > 3 ? ` · +${specs.length - 3} more` : ""}`
                        : "General printing"}
                    </p>

                    {certs.length > 0 && (
                      <p className="mt-1 text-sm italic text-[#1f1a17]/55 [font-family:var(--font-heading)]">
                        {certs.slice(0, 3).join(" · ")}
                      </p>
                    )}

                    {/* Actions */}
                    <div className="mt-auto pt-6">
                      <Link
                        to="/collection"
                        className="flex w-full items-center justify-center rounded-full bg-primary px-6 py-3.5 text-[15px] font-semibold text-primary-foreground transition-all hover:brightness-110"
                      >
                        Start an order
                      </Link>
                      {(m.contact_email || m.website_url) && (
                        <div className="mt-4 flex justify-center gap-6 text-sm font-semibold">
                          {m.contact_email && (
                            <a
                              href={`mailto:${m.contact_email}?subject=${encodeURIComponent(
                                `Inquiry from Roge Print Studio — ${m.company_name}`,
                              )}`}
                              className="underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
                            >
                              Email
                            </a>
                          )}
                          {m.website_url && (
                            <a
                              href={m.website_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
                            >
                              Website
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="py-20 text-center">
              <p className="text-2xl font-medium [font-family:var(--font-heading)]">
                {manufacturers.length === 0
                  ? "No manufacturers yet. Be the first to join!"
                  : "No manufacturers match your filters"}
              </p>
              {manufacturers.length > 0 && (
                <button
                  onClick={clearFilters}
                  className="mt-4 text-sm font-semibold underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </section>

        {/* Join as a partner */}
        <section id="join" className="relative overflow-hidden bg-[#14100d] text-[#f6eee6]">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay"
            style={{ backgroundImage: GRAIN }}
          />
          <div className="container relative mx-auto px-4 py-20 sm:px-6 md:py-28 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-4xl font-medium leading-[1.05] tracking-[-0.02em] sm:text-5xl">
                Run a print shop? Receive orders <span className="italic text-primary">through Roge.</span>
              </h2>
              <p className="mt-5 text-lg text-[#f6eee6]/65">
                Customers handle the design. You receive ready-to-print orders and produce them.
              </p>
            </div>

            <div className="mt-14 grid gap-x-10 gap-y-10 md:grid-cols-3">
              {benefits.map((b, i) => (
                <div key={b.title} className="border-t border-white/15 pt-6 transition-colors hover:border-primary">
                  <span className="text-4xl italic text-primary [font-family:var(--font-heading)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 text-2xl font-medium">{b.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#f6eee6]/60">{b.text}</p>
                </div>
              ))}
            </div>

            <div className="mt-14 flex flex-wrap items-center gap-3">{joinButtons}</div>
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