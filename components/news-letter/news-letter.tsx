"use client";

import React from "react";
import { ArrowRight } from "lucide-react";

const NewsLetter = () => {
  return (
    <section className="bg-black text-white py-20 md:py-28 px-4">
      <div className="container mx-auto">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs tracking-[0.28em] uppercase text-white/55">Newsletter</p>

          <h2 className="mt-4 text-3xl md:text-5xl font-semibold tracking-tight">Join Our Coffee Club</h2>

          <p className="mt-4 text-white/70 max-w-2xl mx-auto leading-relaxed">
            Get seasonal drink drops, small-batch releases, and café-only offers — delivered with a little elegance.
          </p>

          {/* subtle divider */}
          <div className="mt-8 mx-auto h-px w-28 bg-gradient-to-r from-transparent via-white/35 to-transparent" />

          {/* Form */}
          <div className="mt-10">
            <form
              className="mx-auto flex w-full max-w-xl flex-col gap-3 md:flex-row"
              onSubmit={(e) => e.preventDefault()}
            >
              <div className="relative flex-1">
                {/* soft glow */}
                <div className="pointer-events-none absolute inset-0 rounded-full opacity-0 focus-within:opacity-100 transition-opacity duration-300 bg-[radial-gradient(800px_circle_at_50%_0%,rgba(255,255,255,0.12),transparent_55%)]" />
                <input
                  type="email"
                  placeholder="Enter your email"
                  className={[
                    "relative w-full h-12 md:h-12 rounded-full px-5",
                    "bg-white/5 border border-white/15 text-white placeholder:text-white/45",
                    "outline-none transition-colors duration-300",
                    "focus:border-white/30 focus:bg-white/7",
                  ].join(" ")}
                />
              </div>

              <button
                type="submit"
                className={[
                  "h-12 rounded-full px-7 md:px-8",
                  "bg-white text-black font-medium",
                  "shadow-[0_14px_40px_rgba(0,0,0,0.45)]",
                  "transition-all duration-300",
                  "hover:bg-neutral-100",
                  "hover:shadow-[0_18px_55px_rgba(0,0,0,0.55)]",
                  "active:scale-[0.99]",
                  "inline-flex items-center justify-center gap-2",
                ].join(" ")}
              >
                Subscribe
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </button>
            </form>

            <p className="mt-4 text-xs text-white/45">No spam. Unsubscribe anytime.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewsLetter;
