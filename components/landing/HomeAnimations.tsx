"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function HomeAnimations({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.defaults({ once: true });

      // Generic reveal for anything marked with data-reveal
      const revealEls = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      revealEls.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 18, opacity: 0, filter: "blur(8px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          },
        );
      });

      // Slight hero entrance
      const hero = document.querySelector<HTMLElement>("[data-hero]");
      if (hero) {
        gsap.fromTo(hero, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power2.out" });
      }

      // Optional: stagger items if your grid adds data-grid + data-grid-item
      const grid = document.querySelector<HTMLElement>("[data-grid]");
      if (grid) {
        const items = grid.querySelectorAll<HTMLElement>("[data-grid-item]");
        if (items.length) {
          gsap.fromTo(
            items,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              ease: "power3.out",
              stagger: 0.06,
              scrollTrigger: { trigger: grid, start: "top 82%", once: true },
            },
          );
        }
      }
    }, rootRef);

    // Refresh triggers after layout settles
    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => ctx.revert();
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
