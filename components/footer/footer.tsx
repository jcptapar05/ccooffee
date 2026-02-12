"use client";

import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Facebook, Instagram, Twitter, Linkedin, ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-black text-white border-t border-white/10">
      <div className="container mx-auto px-4 py-14 md:py-18">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 lg:gap-10">
          {/* Brand Column */}
          <div className="space-y-5">
            <h3 className="text-xl font-serif font-semibold tracking-tight text-white">Logo</h3>

            <p className="text-white/65 text-sm leading-relaxed max-w-xs">{t.footer.tagline}</p>

            <div className="flex items-center gap-3 pt-1">
              {[
                {
                  href: "https://www.facebook.com/jcptapar05",
                  label: "Facebook",
                  Icon: Facebook,
                },
                {
                  href: "https://www.instagram.com/jcptapar05",
                  label: "Instagram",
                  Icon: Instagram,
                },
                { href: "#", label: "Twitter", Icon: Twitter },
                {
                  href: "https://www.linkedin.com/in/jcptapar05",
                  label: "LinkedIn",
                  Icon: Linkedin,
                },
              ].map(({ href, label, Icon }) => (
                <Link
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  className={[
                    "inline-flex h-10 w-10 items-center justify-center rounded-full",
                    "border border-white/10 bg-white/[0.03]",
                    "text-white/75 transition-all duration-300",
                    "hover:border-white/25 hover:bg-white/[0.06] hover:text-white",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30",
                  ].join(" ")}
                >
                  <Icon className="h-5 w-5" />
                  <span className="sr-only">{label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h4 className="text-sm tracking-[0.22em] uppercase text-white/75 mb-5">{t.footer.shop}</h4>
            <ul className="space-y-3 text-sm">
              {[
                { href: "/shop", label: t.footer.allProducts },
                { href: "/shop?category=new", label: t.footer.newArrivals },
                { href: "/shop?category=bestsellers", label: t.footer.bestSellers },
                { href: "/shop?category=accessories", label: t.footer.accessories },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/65 hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h4 className="text-sm tracking-[0.22em] uppercase text-white/75 mb-5">{t.footer.support}</h4>
            <ul className="space-y-3 text-sm">
              {[
                { href: "/contact", label: t.footer.contactUs },
                { href: "/about", label: t.footer.aboutUs },
                { href: "/faq", label: t.footer.faqs },
                { href: "/shipping", label: t.footer.shipping },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/65 hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-5">
            <h4 className="text-sm tracking-[0.22em] uppercase text-white/75">{t.footer.stayUpdated}</h4>
            <p className="text-sm text-white/65 leading-relaxed">{t.footer.stayUpdatedDesc}</p>

            <form
              className="space-y-3"
              onSubmit={(e) => e.preventDefault()}
            >
              <div className="relative">
                <Input
                  type="email"
                  placeholder={t.footer.enterEmail}
                  className={[
                    "h-12 rounded-full pr-12",
                    "bg-white/[0.04] text-white placeholder:text-white/45",
                    "border border-white/15",
                    "focus-visible:ring-2 focus-visible:ring-white/25",
                  ].join(" ")}
                />
                <Button
                  size="icon"
                  type="submit"
                  className={[
                    "absolute right-1 top-1 h-10 w-10 rounded-full",
                    "bg-white text-black hover:bg-neutral-100",
                    "shadow-[0_10px_30px_rgba(0,0,0,0.45)]",
                    "transition-all duration-300",
                    "hover:shadow-[0_16px_45px_rgba(0,0,0,0.55)]",
                  ].join(" ")}
                >
                  <ArrowRight className="h-4 w-4" />
                  <span className="sr-only">Subscribe</span>
                </Button>
              </div>

              <p className="text-xs text-white/45">{t.footer.newsletterNote}</p>
            </form>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-12">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-white/45 text-center md:text-left">
            &copy; {new Date().getFullYear()} {t.footer.rights}
          </p>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs">
            <Link
              href="/privacy"
              className="text-white/55 hover:text-white transition-colors"
            >
              {t.footer.privacy}
            </Link>
            <Link
              href="/terms"
              className="text-white/55 hover:text-white transition-colors"
            >
              {t.footer.terms}
            </Link>
            <Link
              href="/cookies"
              className="text-white/55 hover:text-white transition-colors"
            >
              {t.footer.cookies}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
