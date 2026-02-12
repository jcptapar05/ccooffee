import { shopifyFetch } from "@/lib/shopifyapi";
import { HeroCarousel } from "@/components/landing/HeroCarousel";
import { ProductGrid } from "@/components/landing/ProductGrid";
import { Testimonials } from "@/components/landing/Testimonials";

import HomeAnimations from "@/components/landing/HomeAnimations";
import { CoffeeCategories } from "@/components/landing/CoffeeCategories";
import { FeaturedRoast } from "@/components/landing/FeaturedRoast";
import { CraftSection } from "@/components/landing/CraftSection";

export default async function Home() {
  const { body } = await shopifyFetch({
    query: `
      query GetProducts {
        products(first: 10) {
          nodes {
            id
            title
            handle
            descriptionHtml
            featuredImage {
              url
              altText
            }
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
          }
        }
      }
    `,
    variables: {},
  });

  const products = body.data.products.nodes;

  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <HomeAnimations>
        <div data-hero>
          <HeroCarousel />
        </div>

        <CoffeeCategories />
        <FeaturedRoast />
        <ProductGrid products={products} />

        <CraftSection />
        <Testimonials />
      </HomeAnimations>
    </div>
  );
}
