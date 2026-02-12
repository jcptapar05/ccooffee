"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function FeaturedRoast() {
  return (
    <section className="bg-black text-white py-14 md:py-20">
      <div className="container mx-auto px-4">
        <div
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]"
          data-reveal
        >
          {/* glow */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_circle_at_20%_0%,rgba(255,255,255,0.12),transparent_55%)] opacity-80" />

          <div className="grid lg:grid-cols-2">
            <div className="relative min-h-[320px] lg:min-h-[420px]">
              <Image
                src="https://images.unsplash.com/photo-1521017432531-fbd92d768814?q=80&w=2000&auto=format&fit=crop"
                alt="Featured roast"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/15 to-transparent" />
            </div>

            <div className="p-8 md:p-10 lg:p-12">
              <p className="text-xs tracking-[0.28em] uppercase text-white/55">Featured</p>
              <h3 className="mt-3 text-2xl md:text-3xl font-semibold tracking-tight">
                Ethiopian Heirloom — Floral & Bright
              </h3>
              <p className="mt-4 text-sm md:text-base text-white/65 leading-relaxed max-w-xl">
                Notes of jasmine, honey, and citrus. Designed for pour-over perfection and elegant espresso shots.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {["Washed", "Light Roast", "Single Origin"].map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-white/15 bg-white/[0.03] px-3 py-1 text-[11px] tracking-[0.22em] uppercase text-white/65"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  asChild
                  className="rounded-full bg-white text-black hover:bg-neutral-100 h-11 px-6"
                >
                  <Link href="/shop">
                    Shop featured <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  className="rounded-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white h-11 px-6"
                >
                  <Link href="/shop">Explore all</Link>
                </Button>
              </div>

              <div className="mt-10 h-px w-full bg-white/10" />
              <p className="mt-3 text-[11px] tracking-[0.22em] uppercase text-white/45">
                Crafted • Small-batch • Premium
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
