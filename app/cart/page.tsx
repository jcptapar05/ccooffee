"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { X, Plus, Minus, ShoppingBag, ArrowRight, Tag, Loader2, Shield, Truck, RefreshCw } from "lucide-react";
import { shopifyFetch } from "@/lib/shopifyapi";
import { toast } from "sonner";

// GSAP
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface CartLine {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    product: {
      title: string;
      handle: string;
    };
    image?: {
      url: string;
      altText?: string;
    };
    priceV2: {
      amount: string;
      currencyCode: string;
    };
    selectedOptions: Array<{
      name: string;
      value: string;
    }>;
  };
}

interface Cart {
  id: string;
  checkoutUrl: string;
  lines: {
    edges: Array<{
      node: CartLine;
    }>;
  };
  cost: {
    subtotalAmount: {
      amount: string;
      currencyCode: string;
    };
    totalAmount: {
      amount: string;
      currencyCode: string;
    };
    totalTaxAmount?: {
      amount: string;
      currencyCode: string;
    };
  };
}

export default function CartPage() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState("");

  // --- GSAP reveal (plays once) ---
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
          { y: 14, opacity: 0, filter: "blur(6px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 86%", once: true },
          },
        );
      });

      const list = document.querySelector<HTMLElement>("[data-cart-list]");
      if (list) {
        const items = list.querySelectorAll<HTMLElement>("[data-cart-item]");
        gsap.fromTo(
          items,
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: "power3.out",
            stagger: 0.06,
            scrollTrigger: { trigger: list, start: "top 84%", once: true },
          },
        );
      }
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    loadCart();
  }, []);

  // ---- Helpers to FIX invalid cart id ----
  const clearCartId = () => {
    try {
      localStorage.removeItem("shopify_cart_id");
    } catch {}
  };

  const createCart = async (): Promise<Cart> => {
    const { body } = await shopifyFetch({
      query: `
        mutation {
          cartCreate {
            cart {
              id
              checkoutUrl
              lines(first: 50) {
                edges {
                  node {
                    id
                    quantity
                    merchandise {
                      ... on ProductVariant {
                        id
                        title
                        product { title handle }
                        image { url altText }
                        priceV2 { amount currencyCode }
                        selectedOptions { name value }
                      }
                    }
                  }
                }
              }
              cost {
                subtotalAmount { amount currencyCode }
                totalAmount { amount currencyCode }
                totalTaxAmount { amount currencyCode }
              }
            }
            userErrors { message }
          }
        }
      `,
      variables: {},
    });

    const c = body?.data?.cartCreate?.cart;
    if (!c) {
      const msg = body?.data?.cartCreate?.userErrors?.[0]?.message || "Failed to create cart";
      throw new Error(msg);
    }
    localStorage.setItem("shopify_cart_id", c.id);
    return c as Cart;
  };

  const fetchCart = async (cartId: string): Promise<Cart | null> => {
    const { body } = await shopifyFetch({
      query: `
        query GetCart($cartId: ID!) {
          cart(id: $cartId) {
            id
            checkoutUrl
            lines(first: 50) {
              edges {
                node {
                  id
                  quantity
                  merchandise {
                    ... on ProductVariant {
                      id
                      title
                      product { title handle }
                      image { url altText }
                      priceV2 { amount currencyCode }
                      selectedOptions { name value }
                    }
                  }
                }
              }
            }
            cost {
              subtotalAmount { amount currencyCode }
              totalAmount { amount currencyCode }
              totalTaxAmount { amount currencyCode }
            }
          }
        }
      `,
      variables: { cartId },
    });

    // If cartId is invalid/expired, Shopify returns cart: null
    return (body?.data?.cart as Cart) || null;
  };

  const loadCart = async () => {
    setLoading(true);
    try {
      let cartId = localStorage.getItem("shopify_cart_id");

      if (!cartId) {
        const newCart = await createCart();
        setCart(newCart);
        return;
      }

      const existing = await fetchCart(cartId);

      if (!existing) {
        // ✅ cart does not exist anymore → reset id and create a new cart
        clearCartId();
        const newCart = await createCart();
        setCart(newCart);
        return;
      }

      setCart(existing);
    } catch (error) {
      console.error("Error loading cart:", error);
      toast.error("Could not load your cart. Please try again.");
    } finally {
      setLoading(false);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  };

  // NOTE: Your original formatter forced PHP; keep it but make it use the cart currency if you want.
  const formatCurrency = (amount: number, currency = cart?.cost?.totalAmount?.currencyCode || "PHP") => {
    try {
      return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
    } catch {
      return `${currency} ${amount.toFixed(2)}`;
    }
  };

  const updateQuantity = async (lineId: string, quantity: number) => {
    if (quantity < 1 || quantity > 10) return;
    if (!cart?.id) return;

    setUpdating(lineId);
    try {
      const { body } = await shopifyFetch({
        query: `
          mutation UpdateCartLines($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
            cartLinesUpdate(cartId: $cartId, lines: $lines) {
              cart {
                id
                checkoutUrl
                lines(first: 50) {
                  edges {
                    node {
                      id
                      quantity
                      merchandise {
                        ... on ProductVariant {
                          id
                          title
                          product { title handle }
                          image { url altText }
                          priceV2 { amount currencyCode }
                          selectedOptions { name value }
                        }
                      }
                    }
                  }
                }
                cost {
                  subtotalAmount { amount currencyCode }
                  totalAmount { amount currencyCode }
                  totalTaxAmount { amount currencyCode }
                }
              }
              userErrors { message }
            }
          }
        `,
        variables: { cartId: cart.id, lines: [{ id: lineId, quantity }] },
      });

      const errs = body?.data?.cartLinesUpdate?.userErrors || [];
      if (errs.length) throw new Error(errs[0].message || "Failed to update cart");

      const updated = body?.data?.cartLinesUpdate?.cart as Cart | undefined;
      if (!updated) throw new Error("Cart update failed");

      setCart(updated);

      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error: any) {
      const msg = String(error?.message || "");
      // ✅ if cart expired mid-session, recover
      if (
        msg.toLowerCase().includes("cart") &&
        (msg.toLowerCase().includes("not") || msg.toLowerCase().includes("exist"))
      ) {
        clearCartId();
        await loadCart();
        toast.error("Your cart expired. We created a new one—please try again.");
      } else {
        console.error("Error updating quantity:", error);
        toast.error(msg || "Error updating quantity");
      }
    } finally {
      setUpdating(null);
    }
  };

  const removeItem = async (lineId: string) => {
    if (!cart?.id) return;

    setUpdating(lineId);
    try {
      const { body } = await shopifyFetch({
        query: `
          mutation RemoveCartLines($cartId: ID!, $lineIds: [ID!]!) {
            cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
              cart {
                id
                checkoutUrl
                lines(first: 50) {
                  edges {
                    node {
                      id
                      quantity
                      merchandise {
                        ... on ProductVariant {
                          id
                          title
                          product { title handle }
                          image { url altText }
                          priceV2 { amount currencyCode }
                          selectedOptions { name value }
                        }
                      }
                    }
                  }
                }
                cost {
                  subtotalAmount { amount currencyCode }
                  totalAmount { amount currencyCode }
                  totalTaxAmount { amount currencyCode }
                }
              }
              userErrors { message }
            }
          }
        `,
        variables: { cartId: cart.id, lineIds: [lineId] },
      });

      const errs = body?.data?.cartLinesRemove?.userErrors || [];
      if (errs.length) throw new Error(errs[0].message || "Failed to remove item");

      const updated = body?.data?.cartLinesRemove?.cart as Cart | undefined;
      if (!updated) throw new Error("Cart update failed");

      setCart(updated);
      window.dispatchEvent(new Event("cartUpdated"));
      toast.success("Item removed");
    } catch (error: any) {
      const msg = String(error?.message || "");
      if (
        msg.toLowerCase().includes("cart") &&
        (msg.toLowerCase().includes("not") || msg.toLowerCase().includes("exist"))
      ) {
        clearCartId();
        await loadCart();
        toast.error("Your cart expired. We created a new one—please try again.");
      } else {
        console.error("Error removing item:", error);
        toast.error(msg || "Error removing item");
      }
    } finally {
      setUpdating(null);
    }
  };

  const applyPromoCode = async () => {
    if (!promoCode.trim()) return;
    if (!cart?.id) return;

    try {
      const { body } = await shopifyFetch({
        query: `
          mutation ApplyDiscount($cartId: ID!, $discountCodes: [String!]!) {
            cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
              cart {
                id
                cost {
                  subtotalAmount { amount currencyCode }
                  totalAmount { amount currencyCode }
                  totalTaxAmount { amount currencyCode }
                }
              }
              userErrors { message }
            }
          }
        `,
        variables: { cartId: cart.id, discountCodes: [promoCode.trim()] },
      });

      const errs = body?.data?.cartDiscountCodesUpdate?.userErrors || [];
      if (errs.length) {
        toast.error(errs[0].message || "Invalid promo code");
        return;
      }

      toast.success(`Promo code "${promoCode.toUpperCase()}" applied!`);
      await loadCart();
    } catch (error) {
      console.error("Error applying promo code:", error);
      toast.error("Invalid promo code");
    }
  };

  const cartLines = useMemo(() => cart?.lines?.edges?.map((e) => e.node) || [], [cart]);

  const subtotal = parseFloat(cart?.cost?.subtotalAmount?.amount || "0");
  const tax = parseFloat(cart?.cost?.totalTaxAmount?.amount || "0");
  const total = parseFloat(cart?.cost?.totalAmount?.amount || "0");
  const currency = cart?.cost?.totalAmount?.currencyCode || "PHP";

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  // --- Empty state (luxury black) ---
  if (cartLines.length === 0) {
    return (
      <div
        ref={pageRef}
        className="min-h-screen bg-black text-white flex items-center justify-center px-4"
      >
        <div
          className="text-center max-w-md"
          data-reveal
        >
          <div className="mb-6 inline-flex p-6 rounded-full border border-white/10 bg-white/[0.03]">
            <ShoppingBag
              className="w-14 h-14 text-white/50"
              strokeWidth={1.5}
            />
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-3">Your cart is empty</h1>
          <p className="text-white/60 mb-8">Discover our coffee collection and essentials.</p>
          <Link href="/shop">
            <Button
              size="lg"
              className="rounded-full px-8 bg-white text-black hover:bg-neutral-100 gap-2"
            >
              Continue Shopping <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-black text-white"
    >
      <div className="container mx-auto px-4 py-10 md:py-14 max-w-7xl">
        {/* Header */}
        <div
          className="mb-10 md:mb-12"
          data-reveal
        >
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs tracking-[0.28em] uppercase text-white/55 hover:text-white transition-colors mb-4"
          >
            <ArrowRight className="w-4 h-4 rotate-180" />
            Continue Shopping
          </Link>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight">Your Cart</h1>
          <p className="text-white/55 mt-2 text-sm">
            {cartLines.length} {cartLines.length === 1 ? "item" : "items"}
          </p>

          <div className="mt-6 h-px w-full bg-gradient-to-r from-transparent via-white/12 to-transparent" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Cart Items */}
          <div
            className="lg:col-span-2 space-y-4"
            data-cart-list
          >
            {cartLines.map((line) => {
              const m = line.merchandise;

              const size = m.selectedOptions.find((opt) => opt.name.toLowerCase() === "size")?.value;
              const color = m.selectedOptions.find((opt) => opt.name.toLowerCase() === "color")?.value;

              return (
                <Card
                  key={line.id}
                  data-cart-item
                  className="relative overflow-hidden rounded-2xl border border-white/10 bg-black"
                >
                  {/* glow on hover */}
                  <div className="pointer-events-none absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(900px_circle_at_25%_0%,rgba(255,255,255,0.10),transparent_55%)]" />

                  <div className="p-4 md:p-6">
                    <div className="flex gap-4 md:gap-6">
                      {/* Image */}
                      <Link
                        href={`/products/${m.product.handle}`}
                        className="relative w-24 h-24 md:w-32 md:h-32 flex-shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]"
                      >
                        {m.image ? (
                          <Image
                            src={m.image.url}
                            alt={m.image.altText || m.product.title}
                            fill
                            className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                            sizes="(max-width: 768px) 96px, 128px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white/40 text-xs">
                            No Image
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                      </Link>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between gap-4">
                          <div className="min-w-0">
                            <Link
                              href={`/products/${m.product.handle}`}
                              className="hover:underline"
                            >
                              <h3 className="font-medium text-[15px] md:text-lg line-clamp-2 text-white/90">
                                {m.product.title}
                              </h3>
                            </Link>
                            {m.title !== "Default Title" && <p className="text-sm text-white/55 mt-1">{m.title}</p>}

                            {(size || color) && (
                              <div className="mt-2 flex flex-wrap gap-4 text-xs tracking-[0.22em] uppercase text-white/45">
                                {size && <span>Size: {size}</span>}
                                {color && <span>Color: {color}</span>}
                              </div>
                            )}
                          </div>

                          {/* Remove */}
                          <button
                            onClick={() => removeItem(line.id)}
                            disabled={updating === line.id}
                            className="text-white/45 hover:text-rose-300 transition-colors flex-shrink-0"
                            aria-label="Remove item"
                          >
                            {updating === line.id ? (
                              <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                              <X className="w-5 h-5" />
                            )}
                          </button>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-4">
                          {/* Qty */}
                          <div className="flex items-center gap-2 md:gap-3">
                            <button
                              onClick={() => updateQuantity(line.id, line.quantity - 1)}
                              disabled={line.quantity <= 1 || updating === line.id}
                              className="w-9 h-9 md:w-10 md:h-10 rounded-full border border-white/15 bg-white/[0.03] hover:bg-white/[0.06] transition-colors flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <Minus className="w-4 h-4" />
                            </button>

                            <span className="text-base md:text-lg font-semibold min-w-[2rem] text-center">
                              {line.quantity}
                            </span>

                            <button
                              onClick={() => updateQuantity(line.id, line.quantity + 1)}
                              disabled={line.quantity >= 10 || updating === line.id}
                              className="w-9 h-9 md:w-10 md:h-10 rounded-full border border-white/15 bg-white/[0.03] hover:bg-white/[0.06] transition-colors flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Price */}
                          <div className="text-right">
                            <p className="text-lg md:text-xl font-semibold">
                              {formatCurrency(parseFloat(m.priceV2.amount) * line.quantity, m.priceV2.currencyCode)}
                            </p>
                            <p className="text-xs text-white/45">
                              {formatCurrency(parseFloat(m.priceV2.amount), m.priceV2.currencyCode)} each
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 h-px w-full bg-white/10" />
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div
              className="sticky top-8"
              data-reveal
            >
              <Card className="rounded-2xl border border-white/10 bg-black p-6 md:p-8">
                <h2 className="text-2xl font-semibold tracking-tight mb-6">Order Summary</h2>

                {/* Promo */}
                {/* Uncomment if you want promo codes:
                <div className="mb-6">
                  <label className="text-sm font-medium mb-2 block">Promo Code</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter code"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="flex-1 bg-white/[0.03] border-white/10 text-white placeholder:text-white/35 focus-visible:ring-0 focus-visible:border-white/25"
                      onKeyDown={(e) => e.key === "Enter" && applyPromoCode()}
                    />
                    <Button
                      variant="outline"
                      onClick={applyPromoCode}
                      className="gap-2 rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                    >
                      <Tag className="w-4 h-4" />
                      Apply
                    </Button>
                  </div>
                </div>
                */}

                <Separator className="my-4 bg-white/10" />

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm md:text-base">
                    <span className="text-white/55">Subtotal</span>
                    <span className="font-medium">{formatCurrency(subtotal, currency)}</span>
                  </div>

                  {tax > 0 && (
                    <div className="flex justify-between text-sm md:text-base">
                      <span className="text-white/55">Tax</span>
                      <span className="font-medium">{formatCurrency(tax, currency)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm md:text-base">
                    <span className="text-white/55">Shipping</span>
                    <span className="font-medium text-white/75">Calculated at checkout</span>
                  </div>
                </div>

                <Separator className="my-6 bg-white/10" />

                <div className="flex justify-between items-baseline mb-6">
                  <span className="text-lg md:text-xl font-semibold">Total</span>
                  <span className="text-2xl md:text-3xl font-bold">{formatCurrency(total, currency)}</span>
                </div>

                <Button
                  size="lg"
                  className="w-full h-12 rounded-full bg-white text-black hover:bg-neutral-100 shadow-[0_18px_55px_rgba(0,0,0,0.6)]"
                  onClick={() => {
                    if (cart?.checkoutUrl) window.location.href = cart.checkoutUrl;
                  }}
                >
                  Proceed to Checkout
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>

                <Link
                  href="/shop"
                  className="block mt-3"
                >
                  <Button
                    variant="ghost"
                    size="lg"
                    className="w-full text-sm text-white/75 hover:text-white hover:bg-white/[0.06]"
                  >
                    Continue Shopping
                  </Button>
                </Link>

                {/* Free Shipping Progress */}
                <div className="mt-6 p-4 rounded-2xl border border-white/10 bg-white/[0.03]">
                  <p className="text-sm text-white/70 mb-3">Tip: Add more items to maximize your checkout.</p>
                  <div className="h-px w-full bg-white/10" />
                  <p className="mt-3 text-[11px] tracking-[0.22em] uppercase text-white/45">
                    Crafted • Small-batch • Premium
                  </p>
                </div>

                {/* Trust */}
                <div className="mt-6 pt-6 border-t border-white/10 space-y-3 text-sm text-white/60">
                  <p className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Secure checkout
                  </p>
                  <p className="flex items-center gap-2">
                    <Truck className="w-4 h-4" />
                    Fast delivery
                  </p>
                  <p className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4" />
                    Easy returns
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
