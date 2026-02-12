import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const testimonials = [
  {
    id: 1,
    content:
      "The espresso is unbelievably smooth, and the atmosphere feels like a quiet luxury. I keep coming back for the signature latte—perfect every time.",
    author: "Sarah Mitchell",
    role: "Lifestyle Blogger",
    avatar: "SM",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop",
  },
  {
    id: 2,
    content:
      "Beautifully crafted drinks, thoughtful service, and a space that’s ideal for working or meeting. It’s the kind of place you’re proud to recommend.",
    author: "David Chen",
    role: "Architect",
    avatar: "DC",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
  },
  {
    id: 3,
    content:
      "Their beans are consistently fresh, the pastries are excellent, and the details—music, lighting, presentation—make it feel premium without being pretentious.",
    author: "Emily Watson",
    role: "Coffee Enthusiast",
    avatar: "EW",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150&auto=format&fit=crop",
  },
];

export function Testimonials() {
  return (
    <section className="bg-black text-white py-20 md:py-28">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-14 md:mb-16 text-center">
          <p className="text-xs tracking-[0.28em] uppercase text-white/55">Testimonials</p>
          <h2 className="mt-4 text-3xl md:text-5xl font-semibold tracking-tight">Loved by Our Guests</h2>
          <p className="mt-4 max-w-2xl mx-auto text-white/70 leading-relaxed">
            A few kind words from people who enjoy our coffee, our space, and the little details that make every visit
            feel special.
          </p>

          {/* Elegant divider */}
          <div className="mt-8 mx-auto h-px w-28 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
        </div>

        {/* Grid */}
        <div className="grid gap-6 md:gap-8 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <Card
              key={testimonial.id}
              className={[
                "relative overflow-hidden rounded-2xl",
                "border border-white/10 bg-black text-white",
                "transition-all duration-300",
                "hover:border-white/25 hover:-translate-y-1",
              ].join(" ")}
            >
              {/* subtle luxury glow */}
              <div className="pointer-events-none absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(900px_circle_at_25%_0%,rgba(255,255,255,0.10),transparent_50%)]" />

              <CardContent className="relative flex flex-col gap-6 p-7 md:p-8">
                {/* Stars */}
                <div className="flex items-center justify-between">
                  <div className="flex gap-1 text-white/80">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-current"
                      />
                    ))}
                  </div>

                  <span className="text-[11px] tracking-[0.22em] uppercase text-white/45">Verified</span>
                </div>

                {/* Quote */}
                <blockquote className="text-white/75 leading-relaxed text-sm md:text-[15px]">
                  “{testimonial.content}”
                </blockquote>

                {/* Footer */}
                <div className="mt-2 flex items-center gap-4 pt-5 border-t border-white/10">
                  <Avatar className="h-11 w-11 border border-white/10">
                    <AvatarImage
                      src={testimonial.image}
                      alt={testimonial.author}
                    />
                    <AvatarFallback className="bg-white/5 text-white/80">{testimonial.avatar}</AvatarFallback>
                  </Avatar>

                  <div className="min-w-0">
                    <div className="font-medium text-sm text-white truncate">{testimonial.author}</div>
                    <div className="text-xs text-white/55 truncate">{testimonial.role}</div>
                  </div>
                </div>

                {/* bottom accent line */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
