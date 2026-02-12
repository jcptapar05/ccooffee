import { shopifyFetch } from "@/lib/shopifyapi";
import Image from "next/image";
import Link from "next/link";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { ShopHeader } from "@/components/shop/shop-header";
import { Pagination } from "@/components/shop/pagination";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal } from "lucide-react";
import { FilterSidebar } from "@/components/shop/filter-sidebar";
import ShopAnimations from "@/components/shop/shop-animations";

export default async function ShopPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const { category, vendor, size, gender, price, cursor, direction, q } = searchParams;

  const isPrev = direction === "prev";
  const limit = 12;

  const queryParts: string[] = [];
  if (typeof q === "string" && q.length > 0) queryParts.push(q);

  const getArray = (val: string | string[] | undefined) => {
    if (!val) return [];
    return Array.isArray(val) ? val : [val];
  };

  const categories = getArray(category);
  if (categories.length) queryParts.push(`(${categories.map((c) => `product_type:'${c}'`).join(" OR ")})`);

  const vendors = getArray(vendor);
  if (vendors.length) queryParts.push(`(${vendors.map((v) => `vendor:'${v}'`).join(" OR ")})`);

  const genders = getArray(gender);
  if (genders.length) queryParts.push(`(${genders.map((g) => `tag:'${g}'`).join(" OR ")})`);

  const sizes = getArray(size);
  if (sizes.length) queryParts.push(`(${sizes.map((s) => `tag:'${s}' OR variant_title:'${s}'`).join(" OR ")})`);

  const prices = getArray(price);
  if (prices.length) {
    const ranges = [
      { label: "Under $50", min: 0, max: 50 },
      { label: "$50 - $100", min: 50, max: 100 },
      { label: "$100 - $200", min: 100, max: 200 },
      { label: "Over $200", min: 200, max: 999999 },
    ];
    const priceQs = prices
      .map((label) => {
        const range = ranges.find((r) => r.label === label);
        if (!range) return null;
        return `(price:>=${range.min} AND price:<=${range.max})`;
      })
      .filter(Boolean);

    if (priceQs.length) queryParts.push(`(${priceQs.join(" OR ")})`);
  }

  const queryString = queryParts.join(" AND ");

  const [productsRes, facetsRes] = await Promise.all([
    shopifyFetch({
      query: `
        query GetProducts($first: Int, $last: Int, $after: String, $before: String, $query: String) {
          products(first: $first, last: $last, after: $after, before: $before, query: $query) {
            pageInfo { hasNextPage hasPreviousPage startCursor endCursor }
            nodes {
              id
              title
              handle
              availableForSale
              productType
              tags
              vendor
              images(first: 2) { nodes { url altText } }
              priceRange {
                minVariantPrice { amount currencyCode }
                maxVariantPrice { amount currencyCode }
              }
            }
          }
        }
      `,
      variables: {
        first: isPrev ? null : limit,
        last: isPrev ? limit : null,
        after: isPrev ? null : cursor,
        before: isPrev ? cursor : null,
        query: queryString || null,
      },
    }),
    shopifyFetch({
      query: `
        query GetAllFacetData {
          products(first: 250) {
            nodes {
              productType
              vendor
              tags
              variants(first: 20) {
                nodes {
                  selectedOptions { name value }
                }
              }
            }
          }
        }
      `,
      variables: {},
    }),
  ]);

  const productData = productsRes.body?.data?.products;
  const products = productData?.nodes || [];
  const pageInfo = productData?.pageInfo || {
    hasNextPage: false,
    hasPreviousPage: false,
    startCursor: null,
    endCursor: null,
  };

  const facetProducts = facetsRes.body?.data?.products?.nodes || [];

  const allCategories = [...new Set(facetProducts.map((p: any) => p.productType).filter(Boolean))] as string[];
  const allVendors = [...new Set(facetProducts.map((p: any) => p.vendor).filter(Boolean))] as string[];

  const allOptions = facetProducts.flatMap((p: any) => p.variants.nodes.flatMap((v: any) => v.selectedOptions));
  const allSizes = [
    ...new Set(allOptions.filter((opt: any) => opt.name.toLowerCase() === "size").map((opt: any) => opt.value)),
  ].sort() as string[];

  const allGenders = [
    ...new Set(
      facetProducts.flatMap((p: any) =>
        p.tags.filter((tag: string) => ["men", "women", "unisex", "male", "female"].includes(tag.toLowerCase())),
      ),
    ),
  ] as string[];

  const priceRanges = [
    { label: "Under $50", min: 0, max: 50 },
    { label: "$50 - $100", min: 50, max: 100 },
    { label: "$100 - $200", min: 100, max: 200 },
    { label: "Over $200", min: 200, max: 999999 },
  ];

  const formatMoney = (amount: string, currency: string) => {
    const value = Number.parseFloat(amount || "0");
    try {
      return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
    } catch {
      return `${currency} ${value.toFixed(2)}`;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* ✅ GSAP layer (client only) */}
      <ShopAnimations />

      {/* Header */}
      <div className="border-b border-white/10">
        <section
          className="container mx-auto px-4 py-10 md:py-14"
          data-reveal
        >
          <div className="mb-10">
            <ShopHeader />
          </div>
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        </section>
      </div>

      <section className="container mx-auto px-4 py-10 lg:py-14">
        {/* Top bar */}
        <div
          className="mb-10 flex flex-col gap-4"
          data-reveal
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.28em] uppercase text-white/55">Coffee Shop</p>
              <h2 className="mt-2 text-2xl md:text-3xl font-semibold tracking-tight">Coffee & Essentials</h2>
            </div>

            <div className="flex items-center gap-3">
              <p className="text-sm text-white/60 whitespace-nowrap">
                {products.length} {products.length === 1 ? "item" : "items"}
              </p>

              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-11 rounded-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                  >
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    Filters
                  </Button>
                </DialogTrigger>

                <DialogContent className="max-w-lg bg-black text-white border border-white/10">
                  <DialogHeader>
                    <DialogTitle className="text-white">Refine</DialogTitle>
                  </DialogHeader>

                  <div className="mt-2">
                    <FilterSidebar
                      categories={allCategories}
                      vendors={allVendors}
                      sizes={allSizes}
                      genders={allGenders}
                      priceRanges={priceRanges}
                    />
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>

        {/* GRID */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10"
          data-grid
        >
          {products.length === 0 ? (
            <div className="col-span-full text-center py-20 text-white/60">No products found.</div>
          ) : (
            products.map((product: any) => {
              const firstImage = product.images?.nodes[0];
              const secondImage = product.images?.nodes[1];
              const minPrice = product.priceRange?.minVariantPrice;
              const maxPrice = product.priceRange?.maxVariantPrice;

              return (
                <Link
                  href={`/products/${product.handle}`}
                  key={product.id}
                  className="group"
                  data-card
                >
                  <Card className="relative overflow-hidden rounded-2xl border border-white/10 bg-black text-white transition-all duration-300 hover:-translate-y-1 hover:border-white/25">
                    <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(900px_circle_at_25%_0%,rgba(255,255,255,0.10),transparent_55%)]" />

                    <CardContent className="p-0">
                      <div className="relative aspect-[4/5] overflow-hidden bg-neutral-900">
                        {firstImage ? (
                          <>
                            <Image
                              src={firstImage.url}
                              alt={firstImage.altText || product.title}
                              fill
                              className={[
                                "object-cover transition-all duration-700 ease-out",
                                secondImage ? "group-hover:opacity-0" : "group-hover:scale-[1.03]",
                              ].join(" ")}
                              sizes="(max-width: 640px) 100vw, (max-width: 1536px) 25vw, 25vw"
                            />
                            {secondImage && (
                              <Image
                                src={secondImage.url}
                                alt={secondImage.altText || product.title}
                                fill
                                className="object-cover absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out"
                                sizes="(max-width: 640px) 100vw, (max-width: 1536px) 25vw, 25vw"
                              />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white/40">No Image</div>
                        )}

                        {!product.availableForSale && (
                          <div className="absolute inset-0 bg-black/55 z-10 flex items-center justify-center">
                            <span className="text-white text-xs tracking-[0.28em] uppercase px-4 py-2 border border-white/30 rounded-full">
                              Out of Stock
                            </span>
                          </div>
                        )}
                      </div>
                    </CardContent>

                    {/* ✅ REAL "no top padding" override (CardFooter default has pt-0 issues) */}
                    <CardFooter className="relative !pt-0 !px-5 !pb-5">
                      <div className="w-full">
                        <h3 className="text-[15px] font-medium tracking-tight line-clamp-1">{product.title}</h3>

                        <div className="mt-2 flex items-center gap-2 text-sm text-white/70">
                          <span>{formatMoney(minPrice?.amount, minPrice?.currencyCode)}</span>
                          {minPrice?.amount !== maxPrice?.amount && <span className="text-white/40">+</span>}
                        </div>

                        <div className="mt-3 h-px w-full bg-white/10" />
                        <p className="mt-3 text-[11px] tracking-[0.22em] uppercase text-white/45">
                          Crafted • Small-batch • Premium
                        </p>
                      </div>
                    </CardFooter>
                  </Card>
                </Link>
              );
            })
          )}
        </div>

        {/* Pagination (centered, no border wrapper) */}
        <div
          className="mt-12 flex justify-center"
          data-reveal
        >
          <div className="w-full max-w-xl flex justify-center">
            <Pagination pageInfo={pageInfo} />
          </div>
        </div>
      </section>
    </div>
  );
}
