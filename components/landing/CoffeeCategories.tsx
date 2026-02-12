"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

const categories = [
  {
    title: "Single Origin",
    desc: "Bright, complex, origin-forward cups.",
    href: "/shop?category=Single%20Origin",
    image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=2000&auto=format&fit=crop",
  },
  {
    title: "Signature Blends",
    desc: "Balanced, smooth, crafted daily.",
    href: "/shop?category=Blend",
    image: "https://images.unsplash.com/photo-1507133750040-4a8f57021571?q=80&w=2000&auto=format&fit=crop",
  },
  {
    title: "Cold Brew",
    desc: "Silky, refreshing, naturally sweet.",
    href: "/shop?category=Cold%20Brew",
    image: "https://images.unsplash.com/photo-1529088269428-1d1b5a0f3b1b?q=80&w=2000&auto=format&fit=crop",
  },
  {
    title: "Brew Tools",
    desc: "Precision gear for perfect cups.",
    href: "/shop?category=Tools",
    image: "https://images.unsplash.com/photo-1517705008128-361805f42e86?q=80&w=2000&auto=format&fit=crop",
  },
];

export function CoffeeCategories() {
  return (
    <section className="bg-black text-white py-14 md:py-20">
      <div className="container mx-auto px-4">
        <div
          className="flex items-end justify-between gap-6"
          data-reveal
        >
          <div>
            <p className="text-xs tracking-[0.28em] uppercase text-white/55">Browse</p>
            <h2 className="mt-2 text-2xl md:text-3xl font-semibold tracking-tight">Shop by Category</h2>
            <p className="mt-3 text-sm text-white/60 max-w-2xl">
              Curated essentials for espresso lovers and slow-morning rituals.
            </p>
          </div>

          <Link
            href="/shop"
            className="hidden md:inline-flex items-center gap-2 text-xs tracking-[0.28em] uppercase text-white/60 hover:text-white transition-colors"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          data-grid
        >
          {categories.map((c) => (
            <Link
              key={c.title}
              href={c.href}
              className="group"
              data-grid-item
            >
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
                {/* glow */}
                <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(900px_circle_at_25%_0%,rgba(255,255,255,0.10),transparent_55%)]" />
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={c.image}
                    alt={c.title}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-[15px] font-medium tracking-tight">{c.title}</h3>
                    <ArrowRight className="h-4 w-4 text-white/55 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-white" />
                  </div>
                  <p className="mt-2 text-sm text-white/60 leading-relaxed">{c.desc}</p>
                  <div className="mt-4 h-px w-full bg-white/10" />
                  <p className="mt-3 text-[11px] tracking-[0.22em] uppercase text-white/45">Curated • Premium</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div
          className="mt-10 md:hidden"
          data-reveal
        >
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs tracking-[0.28em] uppercase text-white/60 hover:text-white transition-colors"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
