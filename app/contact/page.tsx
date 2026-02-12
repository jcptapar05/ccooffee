"use client";

import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Mail, Phone, MapPin, Clock, Facebook, Twitter, Instagram, Linkedin, ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

// GSAP
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function ContactPage() {
  const { t } = useLanguage();
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Reveal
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

      // Stagger groups
      const groups = gsap.utils.toArray<HTMLElement>("[data-stagger]");
      groups.forEach((wrap) => {
        const kids = wrap.querySelectorAll<HTMLElement>("[data-stagger-item]");
        if (!kids.length) return;

        gsap.fromTo(
          kids,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: {
              trigger: wrap,
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          message: formData.get("message"),
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to send message");

      setSuccess(true);
      toast.success("Message sent successfully!");
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to send message";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-black text-white"
    >
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="relative h-[58vh] lg:h-[68vh]">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-black/15" />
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
                    Contact • Reservations • Support
                  </p>

                  <h1 className="mt-6 text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.05]">
                    {t.contactPage.title}
                  </h1>

                  <p className="mt-5 text-base md:text-xl text-white/75 max-w-2xl leading-relaxed">
                    {t.contactPage.description}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Button
                      size="lg"
                      className="h-12 rounded-full bg-white text-black hover:bg-neutral-100 px-7 shadow-[0_14px_45px_rgba(0,0,0,0.55)]"
                      asChild
                    >
                      <a
                        href="#contact-form"
                        className="inline-flex items-center gap-2"
                      >
                        Send a Message <ArrowRight className="h-4 w-4" />
                      </a>
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-12 rounded-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white px-7 backdrop-blur"
                      asChild
                    >
                      <a href="#location">Find Us</a>
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent" />
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="container mx-auto px-4 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {/* LEFT: Info */}
          <div className="space-y-10">
            <div data-reveal>
              <p className="text-xs tracking-[0.28em] uppercase text-white/55">Visit</p>
              <h2 className="mt-4 text-3xl md:text-4xl font-semibold tracking-tight">See You at the Café</h2>
              <p className="mt-4 text-white/70 leading-relaxed">
                Drop by for espresso, pour-over, or a quiet table. For catering or events, send us a note.
              </p>
              <div className="mt-8 h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            </div>

            <div
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
              data-stagger
            >
              {[
                {
                  Icon: MapPin,
                  title: "Address",
                  lines: ["123 Coffee Street", "Downtown District", "Manila, PH"],
                },
                {
                  Icon: Clock,
                  title: "Hours",
                  lines: ["Mon–Fri: 8am–8pm", "Sat–Sun: 9am–9pm"],
                },
                {
                  Icon: Mail,
                  title: "Email",
                  lines: ["hello@yourcoffeeshop.com"],
                  link: "mailto:hello@yourcoffeeshop.com",
                },
                {
                  Icon: Phone,
                  title: "Phone",
                  lines: ["+63 900 000 0000"],
                  link: "tel:+639000000000",
                },
              ].map(({ Icon, title, lines, link }) => (
                <div
                  key={title}
                  className="relative overflow-hidden rounded-2xl border border-white/10 bg-black p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/25"
                  data-stagger-item
                >
                  <div className="pointer-events-none absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(900px_circle_at_25%_0%,rgba(255,255,255,0.10),transparent_55%)]" />

                  <div className="relative">
                    <div className="flex items-center gap-3">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white/85">
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className="text-xs tracking-[0.22em] uppercase text-white/70">{title}</p>
                    </div>

                    <div className="mt-4 space-y-1 text-sm text-white/70 leading-relaxed">
                      {lines.map((l) => (
                        <div key={l}>
                          {link ? (
                            <a
                              href={link}
                              className="text-white/75 hover:text-white transition-colors"
                            >
                              {l}
                            </a>
                          ) : (
                            <span>{l}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Social */}
            <div
              className="pt-2"
              data-reveal
            >
              <p className="text-xs tracking-[0.28em] uppercase text-white/55 mb-4">Social</p>
              <div className="flex items-center gap-3">
                {[
                  { Icon: Instagram, label: "Instagram", href: "https://instagram.com" },
                  { Icon: Facebook, label: "Facebook", href: "https://facebook.com" },
                  { Icon: Twitter, label: "Twitter", href: "https://twitter.com" },
                  { Icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" },
                ].map(({ Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/75 transition-all duration-300 hover:border-white/25 hover:bg-white/[0.06] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                  >
                    <Icon className="h-5 w-5" />
                    <span className="sr-only">{label}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Map */}
            <div
              id="location"
              className="pt-2"
              data-reveal
            >
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black">
                <div className="aspect-[16/10] md:aspect-video">
                  <iframe
                    className="h-full w-full grayscale hover:grayscale-0 transition-[filter] duration-700"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.9663095343008!2d-74.00425878428698!3d40.74076684379132!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259bf5c1654f3%3A0xc80f8906e6bd71b8!2s350%205th%20Ave%2C%20New%20York%2C%20NY%2010118%2C%20USA!5e0!3m2!1sen!2sca!4v1614310234567!5m2!1sen!2sca"
                    style={{ border: 0 }}
                    allowFullScreen={true}
                    loading="lazy"
                    title="Google Maps Location"
                  />
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              </div>
            </div>
          </div>

          {/* RIGHT: Form */}
          <div className="lg:pl-6">
            <div
              id="contact-form"
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-black"
              data-reveal
            >
              <div className="pointer-events-none absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(900px_circle_at_25%_0%,rgba(255,255,255,0.10),transparent_55%)]" />

              <div className="relative p-6 md:p-8">
                <p className="text-xs tracking-[0.28em] uppercase text-white/55">Message</p>
                <h2 className="mt-4 text-3xl md:text-4xl font-semibold tracking-tight">{t.contactPage.formTitle}</h2>
                <p className="mt-4 text-white/70 leading-relaxed">
                  Tell us what you need—events, reservations, wholesale, or general questions.
                </p>

                <div className="mt-8 h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                <form
                  onSubmit={handleSubmit}
                  className="mt-8 space-y-5"
                >
                  <Input
                    id="name"
                    name="name"
                    placeholder="Name"
                    required
                    className="h-12 rounded-full bg-white/[0.04] border border-white/15 text-white placeholder:text-white/45 focus-visible:ring-2 focus-visible:ring-white/25"
                  />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Email"
                    required
                    className="h-12 rounded-full bg-white/[0.04] border border-white/15 text-white placeholder:text-white/45 focus-visible:ring-2 focus-visible:ring-white/25"
                  />
                  <Textarea
                    id="message"
                    name="message"
                    placeholder="Message"
                    rows={5}
                    required
                    className="rounded-2xl bg-white/[0.04] border border-white/15 text-white placeholder:text-white/45 focus-visible:ring-2 focus-visible:ring-white/25 resize-none min-h-[160px]"
                  />

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-full bg-white text-black hover:bg-neutral-100 shadow-[0_14px_45px_rgba(0,0,0,0.55)]"
                    size="lg"
                  >
                    {loading ? (
                      "Sending..."
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        Send Message
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </span>
                    )}
                  </Button>

                  {success && (
                    <div className="text-emerald-400 text-sm text-center font-medium pt-2">
                      Thank you. Your message has been sent successfully.
                    </div>
                  )}

                  {error && <div className="text-red-400 text-sm text-center font-medium pt-2">Error: {error}</div>}
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
