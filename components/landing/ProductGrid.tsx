"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

interface Product {
  id: string;
  title: string;
  handle: string;
  descriptionHtml: string;
  featuredImage: {
    url: string;
    altText: string;
  };
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
}

interface ProductGridProps {
  products: Product[];
}

function formatPrice(amount: string, currencyCode: string) {
  const value = Number.parseFloat(amount || "0");
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
  }).format(value);
}

export function ProductGrid({ products }: ProductGridProps) {
  return (
    <section className="bg-black text-white py-16 md:py-24">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs tracking-[0.28em] uppercase text-white/55">Curated Selection</p>
          <h2 className="mt-4 text-3xl md:text-5xl font-semibold tracking-tight">Featured Coffee</h2>
          <p className="mt-4 text-white/70 text-sm md:text-base leading-relaxed">
            A refined lineup of small-batch roasts and café essentials—made for a beautiful daily ritual.
          </p>
        </div>

        {/* Carousel */}
        <div className="mt-12 md:mt-14">
          <Carousel
            opts={{ align: "start", loop: true }}
            className="w-full"
          >
            <CarouselContent className="-ml-4">
              {products.map((product) => (
                <CarouselItem
                  key={product.id}
                  className="pl-4 sm:basis-1/2 lg:basis-1/4"
                >
                  <Link
                    href={`/products/${product.handle}`}
                    className="group block"
                  >
                    <article
                      className={[
                        "relative rounded-2xl border border-white/10 bg-black",
                        "transition-colors duration-300",
                        "hover:border-white/25",
                      ].join(" ")}
                    >
                      {/* Subtle luxury glow on hover (not annoying) */}
                      <div
                        className={[
                          "pointer-events-none absolute inset-0 rounded-2xl",
                          "opacity-0 group-hover:opacity-100 transition-opacity duration-500",
                          "bg-[radial-gradient(1200px_circle_at_30%_0%,rgba(255,255,255,0.10),transparent_45%)]",
                        ].join(" ")}
                      />

                      <div className="p-5">
                        {/* Image (smaller) */}
                        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-neutral-900">
                          {product.featuredImage ? (
                            <>
                              <Image
                                src={product.featuredImage.url}
                                alt={product.featuredImage.altText || product.title}
                                fill
                                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 25vw"
                              />
                              {/* elegant overlay */}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
                            </>
                          ) : (
                            <div className="flex items-center justify-center h-full text-white/40 text-sm">
                              No Image
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="mt-5">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="text-[15px] md:text-base font-medium tracking-tight line-clamp-1">
                              {product.title}
                            </h3>
                            <span className="text-sm text-white/75 whitespace-nowrap">
                              {formatPrice(
                                product.priceRange.minVariantPrice.amount,
                                product.priceRange.minVariantPrice.currencyCode,
                              )}
                            </span>
                          </div>

                          <div className="mt-4">
                            {/* Luxury hover: gentle fill + arrow slide, no harsh color swap */}
                            <div className="relative">
                              <span className="pointer-events-none absolute inset-0 rounded-full bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                              <Button
                                size="sm"
                                className="h-11 w-full rounded-full bg-white text-black hover:bg-white px-5 shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
                              >
                                <span className="flex items-center justify-center gap-2">
                                  View Product
                                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                                </span>
                              </Button>
                            </div>

                            <p className="mt-3 text-[11px] tracking-[0.22em] uppercase text-white/45">
                              Small-batch • Fresh • Crafted
                            </p>
                          </div>
                        </div>
                      </div>
                    </article>
                  </Link>
                </CarouselItem>
              ))}
            </CarouselContent>

            {/* Arrows (luxury, subtle) */}
            <CarouselPrevious className="left-0 md:-left-4 text-white border-white/20 bg-black/60 hover:bg-white/10 hover:text-white hover:border-white/30 backdrop-blur-md" />
            <CarouselNext className="right-0 md:-right-4 text-white border-white/20 bg-black/60 hover:bg-white/10 hover:text-white hover:border-white/30 backdrop-blur-md" />
          </Carousel>
        </div>

        {/* Bottom Button (fixed visibility + luxury hover) */}
        <div className="flex justify-center pt-12">
          <Button
            variant="outline"
            size="lg"
            className={[
              "h-12 rounded-full px-10",
              "border-white/35 bg-transparent text-white",
              "hover:bg-white hover:text-black hover:border-white",
              "transition-colors duration-300",
            ].join(" ")}
            asChild
          >
            <Link
              href="/shop"
              className="inline-flex items-center gap-2"
            >
              View All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
