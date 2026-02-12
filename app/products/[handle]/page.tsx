"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { shopifyFetch } from "@/lib/shopifyapi";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import {
  ShoppingBag,
  Heart,
  Truck,
  RefreshCw,
  Shield,
  Share2,
  Minus,
  Plus,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

// GSAP
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface ProductPageProps {
  params: Promise<{ handle: string }>;
}

export default function ProductPage({ params }: ProductPageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // ---- GSAP (play once; no reset) ----
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.defaults({ once: true });

      const reveal = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      reveal.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 16, opacity: 0, filter: "blur(6px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 86%", once: true },
          },
        );
      });

      const grid = document.querySelector<HTMLElement>("[data-related-grid]");
      if (grid) {
        const cards = grid.querySelectorAll<HTMLElement>("[data-related-card]");
        gsap.fromTo(
          cards,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.07,
            scrollTrigger: { trigger: grid, start: "top 82%", once: true },
          },
        );
      }
    }, pageRef);

    return () => ctx.revert();
  }, [loading, relatedProducts.length]);

  // ---- Fetch product ----
  useEffect(() => {
    let mounted = true;

    async function loadProduct() {
      const resolvedParams = await params;

      const { body } = await shopifyFetch({
        query: `
          query GetProduct($handle: String!) {
            product(handle: $handle) {
              id
              title
              handle
              descriptionHtml
              availableForSale
              productType
              vendor
              tags
              images(first: 10) { edges { node { url altText } } }
              priceRange {
                minVariantPrice { amount currencyCode }
                maxVariantPrice { amount currencyCode }
              }
              variants(first: 50) {
                edges {
                  node {
                    id
                    title
                    availableForSale
                    selectedOptions { name value }
                  }
                }
              }
              options { name values }
            }
          }
        `,
        variables: { handle: resolvedParams.handle },
      });

      if (!body?.data?.product) notFound();

      const productData = body.data.product;

      // Default variant selection (prefer available)
      const availableVariant =
        productData.variants.edges.find((e: any) => e.node.availableForSale)?.node ||
        productData.variants.edges[0]?.node;

      if (availableVariant) {
        const vSize = availableVariant.selectedOptions.find((opt: any) => opt.name.toLowerCase() === "size")?.value;
        const vColor = availableVariant.selectedOptions.find((opt: any) => opt.name.toLowerCase() === "color")?.value;
        if (vSize) setSelectedSize(vSize);
        if (vColor) setSelectedColor(vColor);
      }

      // Related products
      const { body: relatedBody } = await shopifyFetch({
        query: `
          query GetRelatedProducts($productType: String!) {
            products(first: 4, query: $productType) {
              edges {
                node {
                  id
                  title
                  handle
                  priceRange { minVariantPrice { amount currencyCode } }
                  images(first: 1) { edges { node { url altText } } }
                }
              }
            }
          }
        `,
        variables: { productType: productData.productType || "" },
      });

      const related =
        relatedBody?.data?.products?.edges
          ?.map((edge: any) => edge.node)
          ?.filter((p: any) => p.handle !== resolvedParams.handle) || [];

      if (!mounted) return;

      setProduct(productData);
      setRelatedProducts(related);
      setLoading(false);

      requestAnimationFrame(() => ScrollTrigger.refresh());
    }

    loadProduct();
    return () => {
      mounted = false;
    };
  }, [params]);

  const images = useMemo(() => product?.images?.edges?.map((e: any) => e.node) || [], [product]);
  const sizeOption = useMemo(() => product?.options?.find((opt: any) => opt.name.toLowerCase() === "size"), [product]);
  const colorOption = useMemo(
    () => product?.options?.find((opt: any) => opt.name.toLowerCase() === "color"),
    [product],
  );

  const getColorStyle = (color: string) => {
    const colorMap: { [key: string]: string } = {
      black: "#000000",
      white: "#FFFFFF",
      red: "#EF4444",
      blue: "#3B82F6",
      green: "#10B981",
      yellow: "#FBBF24",
      pink: "#EC4899",
      purple: "#A855F7",
      gray: "#6B7280",
      grey: "#6B7280",
      brown: "#92400E",
      orange: "#F97316",
      navy: "#1E3A8A",
      beige: "#D4C5B9",
    };
    const c = color.toLowerCase();
    return colorMap[c] || c;
  };

  const isCombinationAvailable = (size: string | null, color: string | null) => {
    if (!product?.variants) return false;
    return product.variants.edges.some(({ node }: any) => {
      const vSize = node.selectedOptions.find((o: any) => o.name.toLowerCase() === "size")?.value;
      const vColor = node.selectedOptions.find((o: any) => o.name.toLowerCase() === "color")?.value;
      if (size && vSize !== size) return false;
      if (color && vColor !== color) return false;
      return node.availableForSale;
    });
  };

  const selectedVariant = useMemo(() => {
    if (!product?.variants) return null;

    const match = product.variants.edges.find(({ node }: any) => {
      const matchesSize = selectedSize
        ? node.selectedOptions.some((o: any) => o.name.toLowerCase() === "size" && o.value === selectedSize)
        : true;

      const matchesColor = selectedColor
        ? node.selectedOptions.some((o: any) => o.name.toLowerCase() === "color" && o.value === selectedColor)
        : true;

      return matchesSize && matchesColor;
    })?.node;

    return match || null;
  }, [product, selectedSize, selectedColor]);

  const isCurrentSelectionAvailable = !!selectedVariant?.availableForSale;

  // ---- Cart helpers (FIX for "cart does not exist") ----
  const clearCartId = () => {
    try {
      localStorage.removeItem("shopify_cart_id");
    } catch {}
  };

  const createCart = async (): Promise<string> => {
    const { body } = await shopifyFetch({
      query: `
        mutation {
          cartCreate {
            cart { id checkoutUrl }
            userErrors { message }
          }
        }
      `,
      variables: {},
    });

    const id = body?.data?.cartCreate?.cart?.id;
    if (!id) {
      const msg = body?.data?.cartCreate?.userErrors?.[0]?.message || "Failed to create cart";
      throw new Error(msg);
    }

    localStorage.setItem("shopify_cart_id", id);
    return id;
  };

  const addLinesToCart = async (cartId: string, merchandiseId: string, qty: number) => {
    const { body } = await shopifyFetch({
      query: `
        mutation AddToCart($cartId: ID!, $lines: [CartLineInput!]!) {
          cartLinesAdd(cartId: $cartId, lines: $lines) {
            cart { id checkoutUrl }
            userErrors { field message }
          }
        }
      `,
      variables: {
        cartId,
        lines: [{ merchandiseId, quantity: qty }],
      },
    });

    const errs = body?.data?.cartLinesAdd?.userErrors || [];
    if (errs.length) {
      // Normalize message
      throw new Error(errs[0].message || "Unable to add to cart");
    }

    return body?.data?.cartLinesAdd?.cart?.id as string | undefined;
  };

  const handleAddToCart = async () => {
    if (!product) return;
    if (!selectedVariant) return toast.error("Please select a valid option combination.");
    if (!selectedVariant.availableForSale) return toast.error("Not available.");

    setAdding(true);
    try {
      let cartId = localStorage.getItem("shopify_cart_id");

      // If no cart id, create
      if (!cartId) {
        cartId = await createCart();
      }

      try {
        await addLinesToCart(cartId, selectedVariant.id, quantity);
      } catch (err: any) {
        const msg = String(err?.message || "");

        // ✅ If cart is invalid/expired, reset and retry once
        const looksLikeInvalidCart =
          msg.toLowerCase().includes("cart") &&
          (msg.toLowerCase().includes("does not exist") ||
            msg.toLowerCase().includes("not found") ||
            msg.toLowerCase().includes("invalid"));

        if (looksLikeInvalidCart) {
          clearCartId();
          cartId = await createCart();
          await addLinesToCart(cartId, selectedVariant.id, quantity);
        } else {
          throw err;
        }
      }

      toast.success("Item added to cart!");
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error: any) {
      console.error("Add to cart error:", error);
      toast.error(error?.message || "Failed to add to cart. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  const handleAddToWishlist = () => toast.success(`Added ${product?.title} to wishlist!`);

  const handleShare = async () => {
    try {
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({ title: product?.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied!");
      }
    } catch {
      toast.error("Unable to share right now.");
    }
  };

  if (loading || !product) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/40 border-r-transparent" />
          <p className="animate-pulse text-sm font-medium text-white/60 uppercase tracking-widest">Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-black text-white"
    >
      {/* Breadcrumb */}
      <div
        className="container mx-auto px-4 py-5 md:py-7"
        data-reveal
      >
        <div className="flex items-center gap-2 text-sm text-white/60">
          <Link
            href="/"
            className="hover:text-white transition-colors"
          >
            Home
          </Link>
          <span>/</span>
          <Link
            href="/shop"
            className="hover:text-white transition-colors"
          >
            Shop
          </Link>
          <span>/</span>
          <span className="text-white truncate max-w-[55vw]">{product.title}</span>
        </div>
      </div>

      {/* Product Details */}
      <section className="container mx-auto px-4 pb-12 md:pb-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14">
          {/* Left: Images */}
          <div
            className="space-y-4"
            data-reveal
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-white/[0.03] border border-white/10 max-w-md mx-auto lg:max-w-none">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_circle_at_20%_0%,rgba(255,255,255,0.10),transparent_55%)] opacity-70" />
              {images[selectedImage] ? (
                <Image
                  src={images[selectedImage].url}
                  alt={images[selectedImage].altText || product.title}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 768px) 90vw, (max-width: 1024px) 50vw, 40vw"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/40">No Image Available</div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
            </div>

            {images.length > 1 && (
              <div
                className="grid grid-cols-4 gap-3 max-w-md mx-auto lg:max-w-none"
                data-reveal
              >
                {images.slice(0, 8).map((image: any, index: number) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={[
                      "relative aspect-square overflow-hidden rounded-xl border transition-all",
                      "bg-white/[0.03] border-white/10 hover:border-white/25",
                      selectedImage === index ? "ring-2 ring-white/40 border-white/25" : "",
                    ].join(" ")}
                    aria-label={`Select image ${index + 1}`}
                  >
                    <Image
                      src={image.url}
                      alt={image.altText || `${product.title} ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 20vw, 10vw"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info */}
          <div
            className="space-y-6"
            data-reveal
          >
            <div className="flex items-center gap-3 flex-wrap">
              {product.productType && (
                <Badge
                  variant="outline"
                  className="border-white/20 text-white/80"
                >
                  {product.productType}
                </Badge>
              )}
              {product.vendor && <span className="text-sm text-white/55">by {product.vendor}</span>}

              {/* ✅ Availability badge */}
              <span className="ml-auto flex items-center gap-2 text-xs tracking-[0.22em] uppercase">
                {isCurrentSelectionAvailable ? (
                  <span className="inline-flex items-center gap-2 text-emerald-300/90">
                    <CheckCircle2 className="h-4 w-4" /> In Stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-rose-300/90">
                    <XCircle className="h-4 w-4" /> Not Available
                  </span>
                )}
              </span>
            </div>

            <div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight">{product.title}</h1>

              <div className="mt-4 flex items-baseline gap-3 flex-wrap">
                <span className="text-2xl md:text-3xl font-semibold text-white">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: product.priceRange.minVariantPrice.currencyCode,
                  }).format(parseFloat(product.priceRange.minVariantPrice.amount))}
                </span>
                <span className="text-xs tracking-[0.22em] uppercase text-white/45">
                  {product.priceRange.minVariantPrice.currencyCode}
                </span>
              </div>
            </div>

            <div className="h-px w-full bg-gradient-to-r from-transparent via-white/12 to-transparent" />

            <div data-reveal>
              <p className="text-xs tracking-[0.28em] uppercase text-white/55 mb-3">Details</p>
              <div
                className="text-sm md:text-[15px] text-white/70 leading-relaxed prose prose-invert max-w-none prose-p:leading-relaxed"
                dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
              />
            </div>

            <div className="h-px w-full bg-gradient-to-r from-transparent via-white/12 to-transparent" />

            {/* Size */}
            {sizeOption && (
              <div data-reveal>
                <label className="text-sm font-medium text-white/85 block mb-3">
                  Size: <span className="text-white/55 font-normal">{selectedSize || "Select"}</span>
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                  {sizeOption.values.map((size: string) => {
                    const isAvailable = isCombinationAvailable(size, selectedColor);
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        disabled={!isAvailable}
                        className={[
                          "relative rounded-full px-3 py-2 text-xs md:text-sm font-medium transition-all border",
                          active
                            ? "border-white/30 bg-white text-black"
                            : isAvailable
                              ? "border-white/15 bg-white/[0.03] text-white/80 hover:bg-white/[0.06] hover:border-white/25"
                              : "border-white/10 text-white/30 bg-white/[0.02] cursor-not-allowed",
                        ].join(" ")}
                      >
                        {size}
                        {!isAvailable && (
                          <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <span className="h-px w-10 rotate-45 bg-white/35" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Color */}
            {colorOption && (
              <div data-reveal>
                <label className="text-sm font-medium text-white/85 block mb-3">
                  Color: <span className="text-white/55 font-normal">{selectedColor || "Select"}</span>
                </label>
                <div className="flex gap-3 flex-wrap">
                  {colorOption.values.map((color: string) => {
                    const isAvailable = isCombinationAvailable(selectedSize, color);
                    const active = selectedColor === color;
                    return (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        disabled={!isAvailable}
                        className={[
                          "w-10 h-10 md:w-11 md:h-11 rounded-full border transition-all relative",
                          "bg-white/[0.03] border-white/15 hover:border-white/25",
                          active ? "ring-2 ring-white/40 border-white/25" : "",
                          !isAvailable ? "opacity-40 cursor-not-allowed" : "",
                        ].join(" ")}
                        style={{ backgroundColor: getColorStyle(color) }}
                        title={isAvailable ? color : `${color} (Out of Stock)`}
                      >
                        {!isAvailable && <span className="absolute inset-0 m-auto h-px w-8 rotate-45 bg-white/50" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div data-reveal>
              <label className="text-sm font-medium text-white/85 block mb-3">Quantity</label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity((p) => Math.max(1, p - 1))}
                  className="w-11 h-11 rounded-full border border-white/15 bg-white/[0.03] hover:bg-white/[0.06] transition-colors flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                  disabled={quantity <= 1 || !isCurrentSelectionAvailable}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-base font-semibold min-w-[3rem] text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity((p) => Math.min(10, p + 1))}
                  className="w-11 h-11 rounded-full border border-white/15 bg-white/[0.03] hover:bg-white/[0.06] transition-colors flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                  disabled={quantity >= 10 || !isCurrentSelectionAvailable}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CTA */}
            <div
              className="space-y-3"
              data-reveal
            >
              <Button
                size="lg"
                className="w-full h-12 rounded-full bg-white text-black hover:bg-neutral-100 shadow-[0_18px_55px_rgba(0,0,0,0.6)] disabled:opacity-60"
                onClick={handleAddToCart}
                disabled={!isCurrentSelectionAvailable || adding}
              >
                <ShoppingBag className="w-5 h-5 mr-2" />
                {adding ? "Adding..." : isCurrentSelectionAvailable ? "Add to Cart" : "Not Available"}
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="w-full h-12 rounded-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white disabled:opacity-60"
                onClick={handleAddToWishlist}
                disabled={!product?.availableForSale}
              >
                <Heart className="w-5 h-5 mr-2" />
                Add to Wishlist
              </Button>
            </div>

            <div className="h-px w-full bg-gradient-to-r from-transparent via-white/12 to-transparent" />

            <div
              className="grid gap-4"
              data-reveal
            >
              {[
                { Icon: Truck, title: "Fresh Delivery", desc: "Roasted-to-order availability & fast shipping." },
                { Icon: RefreshCw, title: "Easy Returns", desc: "30-day return policy for unopened items." },
                { Icon: Shield, title: "Secure Payment", desc: "Protected checkout and secure transactions." },
              ].map(({ Icon, title, desc }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 hover:border-white/20 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white/80">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-medium text-sm md:text-base">{title}</p>
                      <p className="text-xs md:text-sm text-white/60 mt-1 leading-relaxed">{desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-3"
              data-reveal
            >
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 text-sm text-white/75 hover:text-white hover:bg-white/[0.06]"
                onClick={handleShare}
              >
                <Share2 className="w-4 h-4" />
                Share
              </Button>

              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-xs tracking-[0.28em] uppercase text-white/55 hover:text-white transition-colors"
              >
                Back to shop <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="py-14 md:py-18 lg:py-24 bg-black">
        <div className="container mx-auto px-4">
          <div
            className="flex items-end justify-between gap-4 mb-8"
            data-reveal
          >
            <div>
              <p className="text-xs tracking-[0.28em] uppercase text-white/55">Discover</p>
              <h2 className="mt-2 text-2xl md:text-3xl font-semibold tracking-tight">You May Also Like</h2>
            </div>
          </div>

          {relatedProducts.length > 0 ? (
            <div
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
              data-related-grid
            >
              {relatedProducts.map((rp) => (
                <Link
                  key={rp.id}
                  href={`/products/${rp.handle}`}
                  className="group"
                  data-related-card
                >
                  <Card className="relative overflow-hidden rounded-2xl border border-white/10 bg-black text-white transition-all duration-300 hover:-translate-y-1 hover:border-white/25">
                    <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(900px_circle_at_25%_0%,rgba(255,255,255,0.10),transparent_55%)]" />

                    <div className="relative aspect-[4/5] overflow-hidden bg-white/[0.03]">
                      {rp.images?.edges?.[0] ? (
                        <>
                          <Image
                            src={rp.images.edges[0].node.url}
                            alt={rp.images.edges[0].node.altText || rp.title}
                            fill
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/40">No Image</div>
                      )}
                    </div>

                    <CardContent className="!pt-0 !px-4 !pb-4">
                      <h3 className="mt-4 font-medium text-sm md:text-[15px] line-clamp-2 text-white/90">{rp.title}</h3>
                      <p className="mt-2 text-sm md:text-base font-semibold text-white">
                        {new Intl.NumberFormat("en-US", {
                          style: "currency",
                          currency: rp.priceRange.minVariantPrice.currencyCode,
                        }).format(parseFloat(rp.priceRange.minVariantPrice.amount))}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <p
              className="text-white/60 text-sm md:text-base"
              data-reveal
            >
              No related products found.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
