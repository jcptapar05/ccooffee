"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Award,
  Globe,
  Heart,
  Leaf,
  Truck,
  Users,
  ArrowRight,
  Instagram,
  Twitter,
  Facebook,
  Coffee,
  Droplets,
  Flame,
} from "lucide-react";

import { useLanguage } from "@/lib/i18n/language-context";

// GSAP (you said it's installed)
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function AboutPage() {
  const { t } = useLanguage();
  const pageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // Respect reduced motion
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Generic reveal animation
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      items.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 18, opacity: 0, filter: "blur(6px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });

      // Subtle stagger for groups
      const groups = gsap.utils.toArray<HTMLElement>("[data-stagger]");
      groups.forEach((wrap) => {
        const children = wrap.querySelectorAll<HTMLElement>("[data-stagger-item]");
        if (!children.length) return;

        gsap.fromTo(
          children,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: {
              trigger: wrap,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const values = [
    {
      icon: <Heart className="w-6 h-6" />,
      title: "Craft with Care",
      description: "Every cup is a quiet ritual—made with intention, precision, and heart.",
    },
    {
      icon: <Leaf className="w-6 h-6" />,
      title: "Responsible Sourcing",
      description: "Ethically sourced beans and thoughtful partnerships that honor growers and land.",
    },
    {
      icon: <Award className="w-6 h-6" />,
      title: "Quality First",
      description: "From roast to pour, we obsess over details that elevate the everyday.",
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: "A Welcoming Space",
      description: "A refined café experience—warm, modern, and designed for meaningful moments.",
    },
  ];

  const stats = [
    { number: "10K+", label: "Guests Served" },
    { number: "50+", label: "Signature Drinks" },
    { number: "15+", label: "Origins Sourced" },
    { number: "5★", label: "Average Rating" },
  ];

  const craftSteps = [
    {
      Icon: Coffee,
      title: "Select",
      desc: "We choose origins for clarity, sweetness, and balance—then roast in small batches.",
    },
    {
      Icon: Flame,
      title: "Roast",
      desc: "Profiles are tuned for each bean: aroma, body, and finish—no guesswork, just craft.",
    },
    {
      Icon: Droplets,
      title: "Brew",
      desc: "Every recipe is calibrated daily for consistency—espresso, pour-over, and cold brew.",
    },
  ];

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-black text-white"
    >
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="relative h-[62vh] lg:h-[72vh]">
          <Image
            src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=2070&auto=format&fit=crop"
            alt="Coffee shop interior"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-black/15" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08)_0%,rgba(0,0,0,0.0)_40%,rgba(0,0,0,0.55)_100%)]" />
          <div className="absolute inset-0 opacity-[0.10] mix-blend-overlay [background-image:url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22 viewBox=%220 0 120 120%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22120%22 height=%22120%22 filter=%22url(%23n)%22 opacity=%220.35%22/%3E%3C/svg%3E')]" />

          <div className="relative z-10 h-full">
            <div className="container mx-auto h-full px-4">
              <div className="flex h-full items-center">
                <div
                  className="max-w-3xl"
                  data-reveal
                >
                  <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-[11px] tracking-[0.28em] uppercase text-white/70 backdrop-blur">
                    <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
                    Coffee • Craft • Culture
                  </p>

                  <h1 className="mt-6 text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.05]">
                    {t.aboutPage.title}
                  </h1>

                  <p className="mt-5 text-base md:text-xl text-white/75 max-w-2xl leading-relaxed">
                    {t.aboutPage.description}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Button
                      size="lg"
                      className="h-12 rounded-full bg-white text-black hover:bg-neutral-100 px-7 shadow-[0_14px_45px_rgba(0,0,0,0.55)]"
                      asChild
                    >
                      <Link
                        href="/shop"
                        className="inline-flex items-center gap-2"
                      >
                        Explore Our Menu <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>

                    <Button
                      size="lg"
                      variant="outline"
                      className="h-12 rounded-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white px-7 backdrop-blur"
                      asChild
                    >
                      <Link href="/contact">Visit Us</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black to-transparent" />
          </div>
        </div>
      </section>

      {/* STORY */}
      <section className="container mx-auto px-4 py-16 md:py-24 max-w-6xl">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div data-reveal>
            <p className="text-xs tracking-[0.28em] uppercase text-white/55">Our Story</p>
            <h2 className="mt-4 text-4xl md:text-5xl font-semibold tracking-tight">Coffee with a Purpose</h2>

            <p className="mt-6 text-white/70 leading-relaxed text-base md:text-lg">
              Founded with a simple idea: create a space that feels premium yet welcoming—where coffee is treated like
              craft and every detail is considered.
            </p>

            <p className="mt-5 text-white/70 leading-relaxed text-base md:text-lg">
              From sourcing to service, we focus on consistency, transparency, and the little things that turn a quick
              stop into a ritual.
            </p>

            <div className="mt-8">
              <Button
                size="lg"
                className="h-12 rounded-full bg-white text-black hover:bg-neutral-100 px-7 shadow-[0_14px_45px_rgba(0,0,0,0.55)]"
                asChild
              >
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2"
                >
                  Browse Coffee Essentials <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-black"
            data-reveal
          >
            <div className="relative h-[420px] md:h-[520px]">
              <Image
                src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1974&auto=format&fit=crop"
                alt="Coffee bar"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="py-16 md:py-24 border-y border-white/10 bg-black">
        <div className="container mx-auto px-4 max-w-6xl">
          <div
            className="text-center mb-12 md:mb-16"
            data-reveal
          >
            <p className="text-xs tracking-[0.28em] uppercase text-white/55">Principles</p>
            <h2 className="mt-4 text-4xl md:text-5xl font-semibold tracking-tight">Our Values</h2>
            <p className="mt-4 text-white/70 max-w-2xl mx-auto leading-relaxed">
              The standards behind every roast, every pour, and every guest experience.
            </p>
            <div className="mt-8 mx-auto h-px w-28 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          </div>

          <div
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8"
            data-stagger
          >
            {values.map((value, index) => (
              <Card
                key={index}
                className="relative overflow-hidden rounded-2xl border border-white/10 bg-black text-white transition-all duration-300 hover:-translate-y-1 hover:border-white/25"
                data-stagger-item
              >
                <div className="pointer-events-none absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(900px_circle_at_25%_0%,rgba(255,255,255,0.10),transparent_55%)]" />
                <div className="relative p-7">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-white/12 bg-white/[0.04] text-white/85 mb-5">
                    {value.icon}
                  </div>
                  <h3 className="text-lg font-medium tracking-tight mb-2">{value.title}</h3>
                  <p className="text-sm text-white/70 leading-relaxed">{value.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section
        className="container mx-auto px-4 py-16 md:py-24 max-w-6xl"
        data-reveal
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="text-center"
            >
              <div className="text-4xl md:text-5xl font-semibold tracking-tight">{stat.number}</div>
              <div className="mt-2 text-white/60 text-sm md:text-base">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ✅ REPLACEMENT SECTION (instead of Meet the Team) */}
      <section className="py-16 md:py-24 border-y border-white/10 bg-black">
        <div className="container mx-auto px-4 max-w-6xl">
          <div
            className="text-center mb-12 md:mb-16"
            data-reveal
          >
            <p className="text-xs tracking-[0.28em] uppercase text-white/55">Craft</p>
            <h2 className="mt-4 text-4xl md:text-5xl font-semibold tracking-tight">The Coffee Journey</h2>
            <p className="mt-4 text-white/70 max-w-2xl mx-auto leading-relaxed">
              A simple process, elevated—built for consistency and a clean, beautiful finish in every cup.
            </p>
            <div className="mt-8 mx-auto h-px w-28 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          </div>

          <div
            className="grid md:grid-cols-3 gap-6 md:gap-8"
            data-stagger
          >
            {craftSteps.map(({ Icon, title, desc }) => (
              <Card
                key={title}
                className="relative overflow-hidden rounded-2xl border border-white/10 bg-black text-white transition-all duration-300 hover:-translate-y-1 hover:border-white/25"
                data-stagger-item
              >
                <div className="pointer-events-none absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(900px_circle_at_25%_0%,rgba(255,255,255,0.10),transparent_55%)]" />
                <div className="relative p-7">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-white/12 bg-white/[0.04] text-white/85 mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-medium tracking-tight mb-2">{title}</h3>
                  <p className="text-sm text-white/70 leading-relaxed">{desc}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SUSTAINABILITY */}
      <section className="container mx-auto px-4 py-16 md:py-24 max-w-6xl">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-black order-2 md:order-1"
            data-reveal
          >
            <div className="relative h-[420px] md:h-[520px]">
              <Image
                src="https://images.unsplash.com/photo-1459755486867-b55449bb39ff?q=80&w=1964&auto=format&fit=crop"
                alt="Coffee beans"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            </div>
          </div>

          <div
            className="order-1 md:order-2"
            data-reveal
          >
            <p className="text-xs tracking-[0.28em] uppercase text-white/55">Sustainability</p>
            <h2 className="mt-4 text-4xl md:text-5xl font-semibold tracking-tight">Thoughtful by Design</h2>

            <div className="mt-8 space-y-6 text-white/70">
              {[
                {
                  Icon: Leaf,
                  title: "Ethical Sourcing",
                  desc: "We prioritize transparent origins and responsible relationships with producers.",
                },
                {
                  Icon: Users,
                  title: "Community Partnerships",
                  desc: "We support local makers and collaborate with suppliers who share our values.",
                },
                {
                  Icon: Truck,
                  title: "Lower-Impact Operations",
                  desc: "We reduce waste, choose recyclable materials, and continuously improve our footprint.",
                },
              ].map(({ Icon, title, desc }) => (
                <div
                  key={title}
                  className="flex gap-4"
                >
                  <div className="flex-shrink-0 w-11 h-11 rounded-full border border-white/12 bg-white/[0.04] flex items-center justify-center text-white/85">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-medium text-white mb-1">{title}</h3>
                    <p className="leading-relaxed text-white/70">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 border-t border-white/10 bg-black">
        <div
          className="container mx-auto px-4 text-center max-w-4xl"
          data-reveal
        >
          <p className="text-xs tracking-[0.28em] uppercase text-white/55">Stay Connected</p>
          <h2 className="mt-4 text-4xl md:text-5xl font-semibold tracking-tight">Join Our Community</h2>
          <p className="mt-4 text-white/70 leading-relaxed text-base md:text-lg">
            Follow for seasonal drops, behind-the-scenes craft, and café updates.
          </p>

          <div className="mt-10 flex justify-center gap-4">
            {[
              { href: "https://instagram.com", label: "Instagram", Icon: Instagram },
              { href: "https://facebook.com", label: "Facebook", Icon: Facebook },
              { href: "https://twitter.com", label: "Twitter", Icon: Twitter },
            ].map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/75 transition-all duration-300 hover:border-white/25 hover:bg-white/[0.06] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                <Icon className="w-5 h-5" />
                <span className="sr-only">{label}</span>
              </a>
            ))}
          </div>

          <div className="mt-10">
            <Button
              size="lg"
              className="h-12 rounded-full bg-white text-black hover:bg-neutral-100 px-8 shadow-[0_14px_45px_rgba(0,0,0,0.55)]"
              asChild
            >
              <Link
                href="/shop"
                className="inline-flex items-center gap-2"
              >
                Shop Coffee & Essentials <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-12 mx-auto h-px w-28 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        </div>
      </section>
    </div>
  );
}
