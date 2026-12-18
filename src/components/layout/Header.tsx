import React from "react";
import { Button } from "@/components/ui/button";
import { Menu, User, LogOut, Package, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRole } from "@/hooks/useUserRole";
import { supabase } from "@/integrations/supabase/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [avatarFailed, setAvatarFailed] = React.useState(false);
  const [profileAvatar, setProfileAvatar] = React.useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { isAdmin } = useUserRole();

  const avatarUrl: string | undefined =
    profileAvatar ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    undefined;
  const initial = user?.email?.[0]?.toUpperCase();

  // Load the avatar from the profiles table
  const loadAvatar = React.useCallback(async () => {
    if (!user) {
      setProfileAvatar(null);
      return;
    }
    const { data } = await supabase
      .from("profiles")
      .select("avatar_url")
      .eq("id", user.id)
      .maybeSingle();
    setProfileAvatar(data?.avatar_url ?? null);
    setAvatarFailed(false);
  }, [user]);

  React.useEffect(() => {
    loadAvatar();
    window.addEventListener("avatar-updated", loadAvatar);
    return () => window.removeEventListener("avatar-updated", loadAvatar);
  }, [loadAvatar]);

  const navItems = [
    { name: "Home", href: "/" },
    { name: "How It Works", href: "#how-it-works" },
    { name: "FAQ", href: "#faq" },
    { name: "Collection", href: "/collection" },
    { name: "Manufacturers", href: "/manufacturers" },
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  };

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (location.pathname === "/") {
      e.preventDefault();
      scrollToTop();
    }
  };

  React.useEffect(() => {
    if (location.pathname === "/") {
      scrollToTop();
    }
  }, [location.pathname]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();

    if (href.startsWith("#") && location.pathname !== "/") {
      navigate("/", { state: { scrollTo: href } });
    } else if (href.startsWith("#") && location.pathname === "/") {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="bg-background border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link
              to="/"
              onClick={handleHomeClick}
              className="text-4xl font-extrabold tracking-tighter text-foreground [font-family:var(--font-heading)]"
            >
              roge<span className="text-primary">.</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => {
              const isRoute = item.href.startsWith("/");

              const active =
                isRoute &&
                (item.href === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(item.href));

              const className = `relative py-2 text-[15px] font-bold tracking-tight transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-primary after:transition-transform after:duration-300 ${
                active
                  ? "text-primary after:scale-x-100"
                  : "text-foreground hover:text-primary after:scale-x-0 hover:after:scale-x-100"
              }`;

              return isRoute ? (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={item.href === "/" ? handleHomeClick : undefined}
                  className={className}
                >
                  {item.name}
                </Link>
              ) : (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={className}
                >
                  {item.name}
                </a>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-2">
            <Button asChild>
              <Link to="/collection">Start Designing</Link>
            </Button>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    aria-label="Open account menu"
                    className="group relative ml-3 h-11 w-11 rounded-full bg-gradient-to-br from-primary to-orange-300 p-[2px] outline-none transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:shadow-lg hover:shadow-primary/40 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 data-[state=open]:scale-105 data-[state=open]:shadow-lg data-[state=open]:shadow-primary/40"
                  >
                    <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-background bg-muted text-sm font-bold text-foreground [font-family:var(--font-heading)]">
                      {avatarUrl && !avatarFailed ? (
                        <img
                          src={avatarUrl}
                          alt="Your profile"
                          onError={() => setAvatarFailed(true)}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : initial ? (
                        initial
                      ) : (
                        <User className="h-5 w-5" />
                      )}
                    </span>
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background bg-green-500" />
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="w-full">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link to="/manufacturer/orders" className="w-full">
                      <Package className="mr-2 h-4 w-4" />
                      Manufacturer Portal
                    </Link>
                  </DropdownMenuItem>

                  {isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link to="/admin" className="w-full">
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Admin
                      </Link>
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuSeparator />

                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/auth">Sign In</Link>
                </Button>

                <Button variant="outline" asChild>
                  <Link to="/auth?mode=signup">Sign Up</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="h-6 w-6" />
              <span className="sr-only">Open menu</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-card border-t border-border">
          <nav className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navItems.map((item) =>
              item.href.startsWith("/") ? (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={(e) => {
                    setIsMobileMenuOpen(false);
                    if (item.href === "/") {
                      handleHomeClick(e);
                    }
                  }}
                  className={`block px-3 py-2 rounded-md text-base font-bold transition-colors ${
                    location.pathname === item.href
                      ? "text-primary bg-muted"
                      : "text-foreground hover:bg-muted hover:text-primary"
                  }`}
                >
                  {item.name}
                </Link>
              ) : (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={(e) => {
                    setIsMobileMenuOpen(false);
                    handleNavClick(e, item.href);
                  }}
                  className="block px-3 py-2 rounded-md text-base font-bold text-foreground hover:bg-muted hover:text-primary transition-colors"
                >
                  {item.name}
                </a>
              )
            )}

            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-bold text-foreground hover:bg-muted hover:text-primary"
                >
                  Profile
                </Link>

                <Link
                  to="/manufacturer/orders"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-bold text-foreground hover:bg-muted hover:text-primary"
                >
                  Manufacturer Portal
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-md text-base font-bold text-foreground hover:bg-muted hover:text-primary"
                  >
                    Admin
                  </Link>
                )}

                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleSignOut();
                  }}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-bold text-foreground hover:bg-muted hover:text-primary"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-bold text-foreground hover:bg-muted hover:text-primary"
                >
                  Sign In
                </Link>

                <Link
                  to="/auth?mode=signup"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-bold text-primary hover:bg-muted"
                >
                  Sign Up
                </Link>
              </>
            )}
          </nav>

          <div className="pt-2 pb-3 px-4">
            <Button className="w-full" asChild>
              <Link to="/collection">Start Designing</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;