"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CraftSection() {
  return (
    <section className="bg-black text-white py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div data-reveal>
            <p className="text-xs tracking-[0.28em] uppercase text-white/55">Our craft</p>
            <h2 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight">
              Small-batch roasted for slow mornings.
            </h2>
            <p className="mt-5 text-sm md:text-base text-white/65 leading-relaxed max-w-xl">
              We source responsibly, roast in micro-batches, and pack fresh—so every cup tastes intentional. Clean
              sweetness, elegant finish, no shortcuts.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                asChild
                className="rounded-full bg-white text-black hover:bg-neutral-100 h-11 px-6"
              >
                <Link href="/about">
                  Discover our story <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="rounded-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white h-11 px-6"
              >
                <Link href="/shop">Shop coffee</Link>
              </Button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 max-w-xl">
              {[
                { k: "Fresh", v: "Roasted weekly" },
                { k: "Ethical", v: "Sourced responsibly" },
                { k: "Precise", v: "Dialed-in profiles" },
              ].map((item) => (
                <div
                  key={item.k}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <p className="text-[11px] tracking-[0.22em] uppercase text-white/45">{item.k}</p>
                  <p className="mt-2 text-sm font-medium text-white/85">{item.v}</p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="relative"
            data-reveal
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_circle_at_20%_0%,rgba(255,255,255,0.10),transparent_55%)] opacity-70" />
              <Image
                src="https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=2000&auto=format&fit=crop"
                alt="Coffee craft"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
