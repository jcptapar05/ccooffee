"use client";

import * as React from "react";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import { ArrowRight } from "lucide-react";

import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";

const slides = [
  {
    id: 1,
    eyebrow: "Freshly Roasted • Daily",
    title: "Coffee, Crafted Calm",
    subtitle: "Slow down with small-batch beans and barista-made classics.",
    cta: "View Menu",
    href: "/menu",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: 2,
    eyebrow: "New Seasonal Specials",
    title: "Sip the Season",
    subtitle: "Limited-time lattes, cozy flavors, and sweet pairings.",
    cta: "Seasonal Drinks",
    href: "/menu#seasonal",
    image: "https://images.unsplash.com/photo-1512568400610-62da28bc8a13?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: 3,
    eyebrow: "Pastries • Brunch • Bites",
    title: "A Perfect Pairing",
    subtitle: "Flaky pastries and warm plates made to match your cup.",
    cta: "Order Online",
    href: "/order",
    image: "https://images.unsplash.com/photo-1459755486867-b55449bb39ff?q=80&w=2070&auto=format&fit=crop",
  },
];

export function HeroCarousel() {
  const plugin = React.useRef(Autoplay({ delay: 5500, stopOnInteraction: true }));

  return (
    <section className="w-full bg-background">
      <Carousel
        className="w-full"
        opts={{ loop: true }}
        plugins={[plugin.current]}
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
      >
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide.id}>
              <div className="relative h-[620px] md:h-[760px] w-full overflow-hidden">
                {/* Background image */}
                <div
                  className="absolute inset-0 bg-cover bg-center will-change-transform transition-transform duration-[1200ms] ease-out hover:scale-[1.03]"
                  style={{ backgroundImage: `url(${slide.image})` }}
                >
                  {/* Elegant overlays: soft vignette + subtle tint */}
                  <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-black/15 md:from-black/65 md:via-black/30 md:to-black/10" />
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08)_0%,rgba(0,0,0,0.0)_40%,rgba(0,0,0,0.45)_100%)]" />
                  {/* Fine grain (optional but classy) */}
                  <div className="absolute inset-0 opacity-[0.12] mix-blend-overlay [background-image:url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22 viewBox=%220 0 120 120%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22120%22 height=%22120%22 filter=%22url(%23n)%22 opacity=%220.35%22/%3E%3C/svg%3E')]" />
                </div>

                {/* Content */}
                <div className="relative h-full">
                  <div className="container mx-auto h-full px-4 md:px-8">
                    <div className="flex h-full items-center">
                      <div className="max-w-2xl text-white">
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-1000">
                          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-md">
                            <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
                            <p className="text-xs md:text-sm font-medium tracking-[0.22em] uppercase text-white/90">
                              {slide.eyebrow}
                            </p>
                          </div>

                          <h1 className="text-5xl md:text-7xl font-semibold tracking-tight leading-[1.05]">
                            {slide.title}
                          </h1>

                          <p className="text-base md:text-xl text-white/85 max-w-xl leading-relaxed">
                            {slide.subtitle}
                          </p>

                          <div className="flex flex-wrap items-center gap-3 pt-2">
                            <Button
                              size="lg"
                              className="h-12 rounded-full bg-white text-black hover:bg-neutral-100 px-7 shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
                              asChild
                            >
                              <Link href={slide.href}>
                                {slide.cta}
                                <ArrowRight className="ml-2 h-4 w-4" />
                              </Link>
                            </Button>

                            <Button
                              size="lg"
                              variant="outline"
                              className="h-12 rounded-full border-white/30 bg-white/5 text-white hover:bg-white/10 hover:text-white px-7 backdrop-blur-md"
                              asChild
                            >
                              <Link href="/locations">Find a Table</Link>
                            </Button>
                          </div>

                          <div className="pt-6">
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/75">
                              <span className="inline-flex items-center gap-2">
                                <span className="h-1 w-1 rounded-full bg-white/60" />
                                Espresso • Pour-over • Cold brew
                              </span>
                              <span className="inline-flex items-center gap-2">
                                <span className="h-1 w-1 rounded-full bg-white/60" />
                                Pastries baked fresh
                              </span>
                              <span className="inline-flex items-center gap-2">
                                <span className="h-1 w-1 rounded-full bg-white/60" />
                                Cozy seating & Wi-Fi
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom fade for elegance */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background/60 to-transparent" />
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Navigation Arrows */}
        <div className="hidden md:block">
          <CarouselPrevious className="left-8 text-white border-white/25 bg-black/20 hover:bg-black/35 hover:text-white hover:border-white/40 backdrop-blur-md" />
          <CarouselNext className="right-8 text-white border-white/25 bg-black/20 hover:bg-black/35 hover:text-white hover:border-white/40 backdrop-blur-md" />
        </div>
      </Carousel>
    </section>
  );
}
