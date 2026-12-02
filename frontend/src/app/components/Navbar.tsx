import { Link, useNavigate, useLocation } from "react-router";
import { motion } from "motion/react";
import { Home, LayoutDashboard, LogOut, Menu, Plus, X } from "lucide-react";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import { getStoredUserEmail, logoutUser } from "../services/api";

const NAV_LINKS = [
  { label: "How it works", id: "how-it-works" },
  { label: "Transitions", id: "transitions" },
  { label: "Workflow", id: "workflow" },
  { label: "Privacy", id: "security" },
  { label: "Pricing", id: "pricing" },
  { label: "FAQ", id: "faq" },
];

const WORKSPACE_LINKS = [
  { label: "Home", path: "/", icon: Home },
  { label: "New analysis", path: "/upload", activePaths: ["/upload", "/analyzing", "/results", "/roadmap"] },
  { label: "Saved plans", path: "/profile", activePaths: ["/profile"] },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  const isLanding = location.pathname === "/";

  useEffect(() => {
    const syncAuth = () => {
      const token = localStorage.getItem("token");
      setIsLoggedIn(!!token);
      setUserEmail(token ? getStoredUserEmail() : null);
    };

    syncAuth();
    window.addEventListener("storage", syncAuth);
    window.addEventListener("auth-change", syncAuth);

    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("auth-change", syncAuth);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!isLanding) {
      setScrolled(true);
      setActiveSection("");
      return;
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
      if (window.scrollY < 180) {
        setActiveSection("");
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 }
    );

    NAV_LINKS.forEach((link) => {
      const el = document.getElementById(link.id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, [isLanding]);

  const handleScrollOrNav = (id: string) => {
    setMobileMenuOpen(false);
    setActiveSection(id);

    const scrollTarget = () => {
      const element = document.getElementById(id);
      if (element) {
        const yOffset = -76;
        const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    };

    if (location.pathname !== "/") {
      navigate(`/#${id}`);
      setTimeout(scrollTarget, 120);
    } else {
      scrollTarget();
    }
  };

  const handleWorkspaceNav = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  const handleSignOut = () => {
    logoutUser();
    setMobileMenuOpen(false);
    setIsLoggedIn(false);
    setUserEmail(null);
    navigate("/");
  };

  const isTransparent = isLanding && !scrolled;
  const userInitial = userEmail?.trim()?.[0]?.toUpperCase() || "U";

  return (
    <header
      className={`${isLanding ? "fixed top-0 left-0 right-0" : "sticky top-0"} z-50 h-16 transition-colors duration-200 ${
        isTransparent
          ? "bg-transparent border-b border-transparent text-white"
          : "bg-white/90 backdrop-blur-md border-b border-[#e7e2dc] shadow-2xs text-[#09090b]"
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl h-full flex items-center justify-between gap-4">
        {/* Clean Box-Free Logo */}
        <Link to="/" className="flex items-center shrink-0 focus:outline-none group">
          <span
            className={`font-heading font-bold text-lg tracking-tight flex items-center gap-1.5 ${
              isTransparent ? "text-white" : "text-[#09090b]"
            }`}
          >
            <span className="tracking-tighter transition-transform duration-150 group-hover:scale-105">
              P<span className="text-[#f97316]">G</span>
            </span>
            <span className="opacity-25 font-normal">/</span>
            <span>PrepGrap</span>
          </span>
        </Link>

        {/* Desktop Links with Snappy Gliding Pill */}
        {isLanding ? (
          <nav className="hidden md:flex items-center gap-0.5">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleScrollOrNav(link.id)}
                  className={`relative isolate text-sm font-medium px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-colors duration-150 ${
                    isTransparent
                      ? isActive
                        ? "text-white font-semibold"
                        : "text-white/80 hover:text-white"
                      : isActive
                        ? "text-[#09090b] font-semibold"
                        : "text-[#57534e] hover:text-[#09090b]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="navbarActivePill"
                      transition={{ type: "spring", stiffness: 520, damping: 36 }}
                      className={`absolute inset-0 z-0 rounded-lg ${
                        isTransparent
                          ? "bg-white/15 border border-white/20"
                          : "bg-[#f5f2ee] border border-[#e7e2dc]/80"
                      }`}
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </button>
              );
            })}
          </nav>
        ) : isLoggedIn ? (
          <nav className="hidden md:flex items-center gap-1">
            {WORKSPACE_LINKS.map((link) => {
              const isActive = link.activePaths
                ? link.activePaths.includes(location.pathname)
                : location.pathname === link.path;
              const Icon = link.icon;
              return (
                <button
                  key={link.path}
                  onClick={() => handleWorkspaceNav(link.path)}
                  className={`relative isolate text-sm font-medium px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-colors duration-150 inline-flex items-center gap-1.5 ${
                    isActive
                      ? "text-[#09090b] font-semibold"
                      : "text-[#57534e] hover:text-[#09090b]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="navbarActivePill"
                      transition={{ type: "spring", stiffness: 520, damping: 36 }}
                      className="absolute inset-0 z-0 rounded-lg bg-[#f5f2ee] border border-[#e7e2dc]/80"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {Icon && <Icon className="w-3.5 h-3.5" />}
                    {link.label}
                  </span>
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="hidden md:block" />
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {isLoggedIn ? (
            <div className="flex items-center gap-2">
              {location.pathname !== "/upload" && (
                <Button
                  size="sm"
                  onClick={() => handleWorkspaceNav("/upload")}
                  className="hidden sm:inline-flex rounded-lg text-xs sm:text-sm font-semibold px-3.5 gap-1.5 whitespace-nowrap bg-[#ea580c] text-white hover:bg-[#c2410c]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New analysis</span>
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleWorkspaceNav("/profile")}
                className={`rounded-lg text-xs sm:text-sm font-medium gap-1.5 ${
                  isTransparent
                    ? "border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                    : location.pathname === "/profile"
                      ? "border-[#fed7aa] bg-[#fff7ed] text-[#c2410c] hover:bg-[#ffedd5] hover:text-[#9a3412]"
                      : "border-[#e7e2dc] bg-white text-[#09090b] hover:bg-[#f5f2ee] hover:text-[#09090b]"
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Saved plans</span>
              </Button>
              <button
                type="button"
                onClick={() => handleWorkspaceNav("/profile")}
                title={userEmail || "Account"}
                aria-label={userEmail ? `Account (${userEmail})` : "Account"}
                className={`hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full border text-xs font-semibold transition-colors ${
                  isTransparent
                    ? "bg-white/20 text-white border-white/30 hover:bg-white/30"
                    : "bg-[#fff7ed] text-[#c2410c] border-[#fed7aa] hover:bg-[#ffedd5]"
                }`}
              >
                {userInitial}
              </button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSignOut}
                className={`rounded-lg w-9 h-9 ${
                  isTransparent
                    ? "text-white/80 hover:text-white hover:bg-white/15"
                    : "text-[#57534e] hover:text-[#dc2626] hover:bg-red-50"
                }`}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/signin")}
                className={`text-xs sm:text-sm font-medium rounded-lg hidden sm:flex whitespace-nowrap ${
                  isTransparent
                    ? "text-white/85 hover:text-white hover:bg-white/15"
                    : "text-[#57534e] hover:text-[#09090b] hover:bg-[#f5f2ee]"
                }`}
              >
                Sign in
              </Button>
              <Button
                onClick={() => navigate("/signup")}
                size="sm"
                className="rounded-lg text-xs sm:text-sm font-semibold px-4 whitespace-nowrap bg-[#ea580c] text-white hover:bg-[#c2410c]"
              >
                Sign up
              </Button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className={`md:hidden rounded-lg w-9 h-9 ${
              isTransparent
                ? "text-white hover:bg-white/15 hover:text-white"
                : "text-[#09090b] hover:bg-[#f5f2ee] hover:text-[#09090b]"
            }`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#e7e2dc] bg-white/95 backdrop-blur-md text-[#09090b] px-5 py-4 space-y-3 shadow-lg">
          {isLoggedIn && userEmail && (
            <div className="flex items-center gap-2.5 pb-2 border-b border-[#e7e2dc]">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-[#fed7aa] bg-[#fff7ed] text-[#c2410c] text-xs font-semibold shrink-0">
                {userInitial}
              </span>
              <span className="text-xs font-medium text-[#57534e] truncate">
                {userEmail}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            {isLanding
              ? NAV_LINKS.map((link) => (
                  <button
                    key={link.id}
                    onClick={() => handleScrollOrNav(link.id)}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#57534e] hover:text-[#09090b] hover:bg-[#f5f2ee] transition-colors"
                  >
                    {link.label}
                  </button>
                ))
              : isLoggedIn
                ? WORKSPACE_LINKS.map((link) => (
                    <button
                      key={link.path}
                      onClick={() => handleWorkspaceNav(link.path)}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#57534e] hover:text-[#09090b] hover:bg-[#f5f2ee] transition-colors"
                    >
                      {link.label}
                    </button>
                  ))
                : NAV_LINKS.map((link) => (
                    <button
                      key={link.id}
                      onClick={() => handleScrollOrNav(link.id)}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#57534e] hover:text-[#09090b] hover:bg-[#f5f2ee] transition-colors"
                    >
                      {link.label}
                    </button>
                  ))}
          </div>

          {isLoggedIn ? (
            <div className="pt-2 border-t border-[#e7e2dc] space-y-2">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => handleWorkspaceNav("/upload")}
                  className="flex-1 rounded-lg text-xs font-semibold bg-[#ea580c] text-white hover:bg-[#c2410c] gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New analysis
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleWorkspaceNav("/profile")}
                  className="flex-1 rounded-lg text-xs font-medium border-[#e7e2dc] text-[#09090b] hover:bg-[#f5f2ee] hover:text-[#09090b] gap-1.5"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Saved plans
                </Button>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="w-full rounded-lg text-xs font-medium text-[#dc2626] hover:text-[#dc2626] hover:bg-red-50 gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </Button>
            </div>
          ) : (
            <div className="pt-2 border-t border-[#e7e2dc] flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/signin");
                }}
                className="flex-1 rounded-lg text-xs font-medium border-[#e7e2dc] text-[#09090b] hover:bg-[#f5f2ee] hover:text-[#09090b]"
              >
                Sign in
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/signup");
                }}
                className="flex-1 rounded-lg text-xs font-semibold bg-[#ea580c] text-white hover:bg-[#c2410c]"
              >
                Sign up
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
