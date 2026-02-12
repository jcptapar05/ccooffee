"use client";

import { shopifyFetch } from "@/lib/shopifyapi";
import { Search, ShoppingBag, User, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LanguageSwitcher } from "./language-switcher";
import { useLanguage } from "@/lib/i18n/language-context";
import { SearchModal } from "./search-modal";

function Navbar() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  // ✅ Portal mount guard (prevents SSR/CSR mismatch)
  const [mounted, setMounted] = useState(false);

  // ✅ measure header height so drawer starts below header
  const headerRef = useRef<HTMLElement | null>(null);
  const [headerH, setHeaderH] = useState(0);

  const menu = useMemo(
    () => [
      { id: "1", title: t.nav.home, url: "/" },
      { id: "2", title: t.nav.shop, url: "/shop" },
      { id: "3", title: t.nav.about, url: "/about" },
      { id: "4", title: t.nav.contact, url: "/contact" },
    ],
    [t],
  );

  const isActiveRoute = (url: string) => pathname === url || (url !== "/" && pathname.startsWith(url));

  useEffect(() => setMounted(true), []);

  // ✅ robust header measurement (works even when banner wraps)
  useEffect(() => {
    const measure = () => {
      if (!headerRef.current) return;
      const rect = headerRef.current.getBoundingClientRect();
      setHeaderH(Math.round(rect.height));
    };

    measure();

    // ResizeObserver is the most reliable for dynamic height
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (ro && headerRef.current) ro.observe(headerRef.current);

    window.addEventListener("resize", measure);
    const t1 = window.setTimeout(measure, 60);
    const t2 = window.setTimeout(measure, 250);

    return () => {
      window.removeEventListener("resize", measure);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (ro) ro.disconnect();
    };
  }, []);

  // ✅ Load cart count (clear invalid cart id)
  useEffect(() => {
    const loadCartCount = async () => {
      try {
        const cartId = localStorage.getItem("shopify_cart_id");
        if (!cartId) {
          setCartCount(0);
          return;
        }

        const { body } = await shopifyFetch({
          query: `
            query GetCart($cartId: ID!) {
              cart(id: $cartId) {
                lines(first: 100) {
                  edges { node { quantity } }
                }
              }
            }
          `,
          variables: { cartId },
        });

        if (!body?.data?.cart) {
          localStorage.removeItem("shopify_cart_id");
          setCartCount(0);
          return;
        }

        const edges = body.data.cart.lines?.edges || [];
        const total = edges.reduce((sum: number, edge: any) => sum + (edge?.node?.quantity || 0), 0);
        setCartCount(total);
      } catch (e) {
        console.error("Error loading cart count:", e);
        setCartCount(0);
      }
    };

    loadCartCount();
    const handleCartUpdate = () => loadCartCount();
    window.addEventListener("cartUpdated", handleCartUpdate);
    return () => window.removeEventListener("cartUpdated", handleCartUpdate);
  }, []);

  // ✅ close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  // ✅ lock body scroll when menu open
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  // ✅ close on ESC
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // ✅ if search opens, close menu
  useEffect(() => {
    if (isSearchOpen) setIsMenuOpen(false);
  }, [isSearchOpen]);

  const MobileDrawer = mounted
    ? createPortal(
        <div
          className={[
            "lg:hidden fixed inset-0 z-[9999]", // ✅ guaranteed above everything
            isMenuOpen ? "pointer-events-auto" : "pointer-events-none",
          ].join(" ")}
          style={{ top: headerH }}
          aria-hidden={!isMenuOpen}
        >
          {/* Overlay */}
          <div
            className={[
              "absolute inset-0 bg-black/65 transition-opacity duration-300",
              isMenuOpen ? "opacity-100" : "opacity-0",
            ].join(" ")}
            onClick={() => setIsMenuOpen(false)}
          />

          {/* Drawer */}
          <aside
            className={[
              "absolute left-0 top-0 h-full w-[86%] max-w-sm",
              "bg-black/96 backdrop-blur-xl border-r border-white/10",
              "shadow-[0_30px_80px_rgba(0,0,0,0.7)]",
              "transition-transform duration-300 ease-out",
              isMenuOpen ? "translate-x-0" : "-translate-x-full",
            ].join(" ")}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <nav className="h-full overflow-y-auto">
              <div className="px-4 pt-6 pb-4 flex items-center justify-between">
                <p className="text-[11px] tracking-[0.22em] uppercase text-white/60">Navigation</p>
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="inline-flex items-center justify-center rounded-xl p-2 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <ul className="px-4 pb-6 space-y-1">
                {menu.map((item) => {
                  const active = isActiveRoute(item.url);
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.url}
                        onClick={() => setIsMenuOpen(false)}
                        className={[
                          "block rounded-xl px-4 py-3 text-sm tracking-[0.18em] uppercase transition-colors",
                          active
                            ? "bg-white text-black font-semibold"
                            : "text-white/80 hover:bg-white/10 hover:text-white",
                        ].join(" ")}
                      >
                        {item.title}
                      </Link>
                    </li>
                  );
                })}

                <li className="pt-4 mt-4 border-t border-white/10">
                  <Link
                    href="/account"
                    onClick={() => setIsMenuOpen(false)}
                    className={[
                      "flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors",
                      pathname === "/account"
                        ? "bg-white text-black font-semibold"
                        : "text-white/80 hover:bg-white/10 hover:text-white",
                    ].join(" ")}
                  >
                    <User className="h-5 w-5" />
                    <span className="tracking-[0.12em] uppercase">{t.nav.account}</span>
                  </Link>
                </li>

                <li className="pt-4 mt-4 border-t border-white/10">
                  <div className="px-1">
                    <LanguageSwitcher />
                  </div>
                </li>
              </ul>
            </nav>
          </aside>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/80 text-white backdrop-blur-xl"
      >
        {/* Top Banner */}
        <div className="border-b border-white/10 bg-black">
          <div className="container mx-auto px-4 lg:px-8 py-2">
            <p className="text-center text-[11px] sm:text-xs tracking-[0.22em] uppercase text-white/80">
              {t.nav.topBanner}
            </p>
          </div>
        </div>

        {/* Main Navbar */}
        <nav className="container mx-auto px-4 lg:px-8">
          <div className="flex h-16 lg:h-20 items-center justify-between">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center rounded-xl p-2 transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              aria-label="Toggle menu"
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            {/* Logo */}
            <Link
              href="/"
              className="text-xl sm:text-2xl lg:text-3xl font-serif tracking-wider text-white hover:text-white/85 transition-colors"
              aria-label="Home"
            >
              Logo
            </Link>

            {/* Desktop Nav */}
            <ul className="hidden lg:flex items-center gap-10 text-xs tracking-[0.22em] uppercase">
              {menu.map((item) => {
                const active = isActiveRoute(item.url);
                return (
                  <li
                    key={item.id}
                    className="relative"
                  >
                    <Link
                      href={item.url}
                      className={[
                        "relative block py-2 transition-colors duration-200",
                        active ? "text-white" : "text-white/70 hover:text-white",
                      ].join(" ")}
                    >
                      {item.title}
                      <span
                        className={[
                          "pointer-events-none absolute -bottom-1 left-0 h-[2px] w-full origin-left transform rounded-full transition-transform duration-300",
                          active ? "scale-x-100 bg-white/90" : "scale-x-0 bg-white/60",
                        ].join(" ")}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Right Icons */}
            <div className="flex items-center gap-2 sm:gap-3 lg:gap-5">
              <div className="hidden md:block">
                <LanguageSwitcher />
              </div>

              <button
                className="inline-flex items-center justify-center rounded-xl p-2 text-white/85 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                aria-label={t.common.search}
                onClick={() => setIsSearchOpen(true)}
              >
                <Search className="h-5 w-5" />
              </button>

              <Link
                href="/account"
                className="hidden sm:inline-flex items-center justify-center rounded-xl p-2 text-white/85 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                aria-label={t.nav.account}
              >
                <User className="h-5 w-5" />
              </Link>

              <Link
                href="/cart"
                className="relative inline-flex items-center justify-center rounded-xl p-2 text-white/85 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                aria-label="Shopping cart"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-white text-black text-[11px] w-5 h-5 rounded-full flex items-center justify-center font-semibold shadow-[0_10px_25px_rgba(0,0,0,0.35)]">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </nav>

        <SearchModal
          open={isSearchOpen}
          onOpenChange={setIsSearchOpen}
        />
      </header>

      {/* ✅ Mobile drawer rendered in a Portal to <body> (fixes 99% of “mobile not working” issues) */}
      {MobileDrawer}
    </>
  );
}

export default Navbar;
