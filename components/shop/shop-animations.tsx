"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function ShopAnimations() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;

    // ✅ kill old triggers on route changes / re-renders
    ScrollTrigger.getAll().forEach((t) => t.kill());

    ScrollTrigger.defaults({ once: true });

    // Reveal blocks
    const revealEls = gsap.utils.toArray<HTMLElement>("[data-reveal]");
    revealEls.forEach((el) => {
      gsap.fromTo(
        el,
        { y: 16, opacity: 0, filter: "blur(6px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true, // ✅ won’t reset when you scroll back up
          },
        },
      );
    });

    // Cards stagger
    const grid = document.querySelector<HTMLElement>("[data-grid]");
    if (grid) {
      const cards = grid.querySelectorAll<HTMLElement>("[data-card]");
      gsap.fromTo(
        cards,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.06,
          scrollTrigger: {
            trigger: grid,
            start: "top 82%",
            once: true,
          },
        },
      );
    }

    // refresh after layout settles
    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return null;
}
