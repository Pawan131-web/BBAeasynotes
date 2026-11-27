"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import AuthModal from "@/components/AuthModal";
import { getSettings } from "@/lib/api";
import { DEFAULT_PAGE_FLAGS } from "@/constants/launch";
import "@/components/fx/fx.css";

// Top navigation items: Resources is a direct link; Community included
const HEADER_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Library", href: "/notes", navId: "library" },
  { label: "Resources", href: "/resources", navId: "resources" },
  { label: "BBA Info", href: "/about-bba", navId: "bbaInfo" },
  { label: "Colleges", href: "/universities", navId: "colleges" },
  { label: "Community", href: "/community", navId: "community" },
  { label: "About Us", href: "/about-us", navId: "aboutUs" },
];

export default function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authModal, setAuthModal] = useState({ open: false, type: "login" });
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPastHero, setIsPastHero] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [pageFlags, setPageFlags] = useState(DEFAULT_PAGE_FLAGS);
  const [navigation, setNavigation] = useState({ hidden: [] });

  useEffect(() => {
    let active = true;
    getSettings()
      .then((res) => {
        if (!active) return;
        if (res?.data?.pageFlags) {
          setPageFlags(res.data.pageFlags);
        }
        if (res?.data?.navigation) {
          setNavigation(res.data.navigation);
        }
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, []);

  const hiddenNav = Array.isArray(navigation?.hidden) ? navigation.hidden : [];

  const visibleNavLinks = HEADER_NAV_LINKS.filter((link) => {
    if (link.navId && hiddenNav.includes(link.navId)) return false;
    if (link.href === "/community" && pageFlags.community === false) return false;
    if (link.href === "/support" && pageFlags.support === false) return false;
    if (link.href === "/results" && pageFlags.results === false) return false;
    return true;
  });

  // Reset visibility and close menus on route changes during render
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsVisible(true);
    setMobileOpen(false);
  }

  // Smart auto-hiding header on scroll across all pages + Hero detection on Home
  useEffect(() => {
    let prevScrollY = typeof window !== "undefined" ? window.scrollY : 0;

    const checkHeroPosition = () => {
      if (pathname !== "/") {
        setIsPastHero(true);
        return;
      }
      const heroEl = document.getElementById("hero-section");
      if (!heroEl) {
        setIsPastHero(window.scrollY > 400);
        return;
      }
      const heroRect = heroEl.getBoundingClientRect();
      const headerHeight = window.innerWidth >= 640 ? 66 : 58;
      setIsPastHero(heroRect.bottom <= headerHeight);
    };

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      setIsScrolled(currentScrollY > 40);
      checkHeroPosition();

      if (currentScrollY <= 40) {
        setIsVisible(true);
        prevScrollY = currentScrollY;
        return;
      }

      if (mobileOpen) {
        prevScrollY = currentScrollY;
        return;
      }

      const diff = currentScrollY - prevScrollY;
      if (Math.abs(diff) < 8) return;

      if (diff > 0) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }

      prevScrollY = currentScrollY;
    };

    checkHeroPosition();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", checkHeroPosition, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", checkHeroPosition);
    };
  }, [mobileOpen, pathname]);

  const handleOpenAuth = (type) => {
    setAuthModal({ open: true, type });
    setMobileOpen(false);
  };

  const handleCloseAuth = () => {
    setAuthModal({ open: false, type: "login" });
  };

  const checkIsActive = (href) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  // Hide header on results page, notes reader page, and past questions reader page
  if (
    pathname === "/results" ||
    pathname === "/result" ||
    pathname?.includes("/read") ||
    /^\/resources\/past-questions\/[^/]+\/[^/]+/.test(pathname)
  ) {
    return null;
  }

  const isHome = pathname === "/";
  const isHeroStyle = isHome && !isPastHero;

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ease-in-out ${isVisible ? "translate-y-0" : "-translate-y-full"
          } ${isHeroStyle
            ? isScrolled
              ? "bg-slate-950/85 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)] text-white"
              : "bg-transparent border-b-0 shadow-none text-white"
            : "bg-white/95 backdrop-blur-xl border-b border-border text-text-main shadow-xs"
          }`}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[58px] sm:h-[66px] gap-2 lg:gap-4">

            {/* 1. Left: Logo + Brand Name */}
            <Link
              href="/"
              className="flex items-center gap-2.5 sm:gap-3 shrink-0 py-1 group"
            >
              <Image
                src="/bbaeasynoteslogo.png"
                alt="BBA Easy Notes"
                width={120}
                height={60}
                className="h-9 sm:h-10 w-auto object-contain transition-transform group-hover:scale-105"
                priority
              />
              <span
                className={`font-bold text-[17px] sm:text-[19px] tracking-tight leading-none transition-colors duration-200 ${isHeroStyle ? "text-white" : "text-slate-900"
                  }`}
              >
                BBA <span className={isHeroStyle ? "text-white/90" : "text-slate-700"}>Easy Notes</span>
              </span>
            </Link>

            {/* 2. Center: Desktop Navigation (Zero overflow at 1280 & 1024, collapses gracefully on <= 1023px) */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
              {visibleNavLinks.map((link) => {
                const isActive = checkIsActive(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-2.5 xl:px-3 py-1.5 rounded-full text-[13.5px] xl:text-[14.5px] transition-colors whitespace-nowrap ${isActive
                      ? isHeroStyle
                        ? "text-white font-bold"
                        : "bg-syllabus-light text-syllabus font-semibold"
                      : isHeroStyle
                        ? "text-white/75 font-medium hover:text-white transition-colors"
                        : "text-text-main font-medium hover:text-navy hover:bg-bg-light"
                      }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* 3. Right: Search + Support Heart (with gentle pulse) + Log in + Sign up */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">

              {/* Search magnifier icon */}
              {!hiddenNav.includes("search") && (
                <Link
                  href="/notes"
                  className={`inline-flex items-center justify-center p-2 rounded-full transition-colors ${isHeroStyle
                    ? "text-white/80 hover:text-white hover:bg-white/10"
                    : "text-text-main hover:text-navy hover:bg-bg-light"
                    }`}
                  aria-label="Search"
                  title="Search"
                >
                  <svg
                    className={`w-5 h-5 ${isHeroStyle ? "text-white" : "text-text-main hover:text-navy"}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth={2.2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m21 21-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
                    />
                  </svg>
                </Link>
              )}

              {/* Support Us Heart Icon Button with gentle heartbeat animation */}
              {pageFlags.support !== false && !hiddenNav.includes("support") && (
                <Link
                  href="/support"
                  className={`inline-flex items-center justify-center p-2 rounded-full transition-colors group relative ${isHeroStyle
                    ? "text-white/80 hover:text-white hover:bg-white/10"
                    : "text-text-main hover:text-rose-600 hover:bg-rose-50"
                    }`}
                  aria-label="Support us"
                  title="Support us"
                >
                  <svg
                    className={`w-5 h-5 fx-heartbeat transition-colors ${isHeroStyle
                      ? "text-rose-400 group-hover:text-rose-300"
                      : "text-rose-500 group-hover:text-rose-600"
                      }`}
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                  </svg>
                </Link>
              )}

              {/* Log in Button */}
              <button
                type="button"
                onClick={() => handleOpenAuth("login")}
                className={`hidden sm:inline-flex items-center justify-center px-3.5 py-2 text-[14px] font-medium transition-all cursor-pointer ${isHeroStyle
                  ? "text-white/90 hover:text-white"
                  : "text-text-main hover:text-navy"
                  }`}
              >
                Log in
              </button>

              {/* Sign up Button - Kept as styled in UI2 */}
              <button
                type="button"
                onClick={() => handleOpenAuth("signup")}
                className={`hidden sm:inline-flex items-center justify-center px-4 xl:px-5 py-2 text-[14px] font-bold rounded-full transition-all cursor-pointer shadow-sm active:scale-95 ${isHeroStyle
                  ? "text-slate-950 bg-white hover:bg-white/95 border border-white/80 shadow-[inset_0_1.5px_1px_rgba(255,255,255,1),inset_0_-1px_1px_rgba(0,0,0,0.1),0_4px_14px_rgba(0,0,0,0.25)] hover:shadow-[inset_0_1.5px_1px_rgba(255,255,255,1),0_6px_20px_rgba(255,255,255,0.4)] hover:scale-105"
                  : "text-white bg-navy hover:bg-navy-dark"
                  }`}
              >
                Sign up
              </button>

              {/* Mobile menu toggle button (visible on screens < 1024px) */}
              <button
                type="button"
                className={`lg:hidden inline-flex items-center justify-center p-2 rounded-lg transition-colors ${isHeroStyle ? "text-white hover:bg-white/15" : "text-text-main hover:bg-bg-light"
                  }`}
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-expanded={mobileOpen}
                aria-label="Toggle navigation menu"
              >
                {mobileOpen ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer (Visible on screens < 1024px) */}
        {mobileOpen && (
          <nav
            className={`lg:hidden border-t px-4 py-3 space-y-1.5 ${isHeroStyle ? "border-white/15 bg-slate-950/95 backdrop-blur-2xl text-white" : "border-border bg-white"
              }`}
          >
            {/* Search link in mobile menu */}
            {!hiddenNav.includes("search") && (
              <Link
                href="/notes"
                className="flex items-center gap-2.5 px-3 py-2 text-[15px] font-medium text-text-main rounded-xl hover:bg-bg-light transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                </svg>
                <span>Search</span>
              </Link>
            )}

            {/* Support Us row in mobile menu */}
            {pageFlags.support !== false && !hiddenNav.includes("support") && (
              <Link
                href="/support"
                className={`flex items-center justify-between px-3 py-2 rounded-xl transition-colors font-medium text-[15px] ${isHeroStyle
                  ? "text-rose-300 hover:bg-white/10"
                  : "bg-rose-50/70 text-rose-700 hover:bg-rose-100/70"
                  }`}
                onClick={() => setMobileOpen(false)}
              >
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-rose-500 fx-heartbeat" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                  </svg>
                  <span>Support us</span>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-200/60 text-rose-800">
                  Help us grow
                </span>
              </Link>
            )}

            {visibleNavLinks.map((link) => {
              const isActive = checkIsActive(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block px-3 py-2 text-[15px] rounded-xl transition-colors ${isActive
                    ? "bg-syllabus-light text-syllabus font-semibold"
                    : "text-text-main font-medium hover:bg-bg-light"
                    }`}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Mobile Auth Buttons */}
            <div className="pt-3 border-t border-border flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenAuth("login")}
                className="flex-1 py-2 text-center text-sm font-semibold text-text-main rounded-xl border border-border hover:bg-bg-light transition-colors cursor-pointer"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => handleOpenAuth("signup")}
                className="flex-1 py-2 text-center text-sm font-semibold text-white bg-navy rounded-xl hover:bg-navy-dark transition-colors cursor-pointer"
              >
                Sign up
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModal.open}
        onClose={handleCloseAuth}
        type={authModal.type}
      />
    </>
  );
}
