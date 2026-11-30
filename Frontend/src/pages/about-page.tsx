import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Droplets,
  Heart,
  Leaf,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useShop } from "@/components/shop-provider";

export function AboutPage() {
  const { products } = useShop();
  const heroProduct = products[0];

  return (
    <>
      {/* ══════════════════════════════════════
          HERO — full-width with overlay text
      ══════════════════════════════════════ */}
      <section className="relative isolate overflow-hidden">
        {/* Background image */}
        <div className="relative h-[460px] w-full overflow-hidden sm:h-[560px] lg:h-[640px]">
          {heroProduct?.images[0] ? (
            <img
              src={heroProduct.images[0]}
              alt="GlowNest skincare"
              className="size-full object-cover object-center animate-kenburns"
            />
          ) : (
            <div className="size-full bg-gradient-to-br from-sage via-blush/60 to-secondary" />
          )}
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-black/10" />

          {/* Centered text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white px-4">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-white/80">
                <Leaf className="size-3.5" />Our story
              </span>
              <h1 className="mt-3 font-display text-4xl font-semibold leading-none sm:text-6xl lg:text-7xl text-reveal">
                Skincare made<br />with intention
              </h1>
              <p className="mt-5 mx-auto max-w-md text-sm leading-7 text-white/80">
                We believe that caring for your skin should feel like a quiet pleasure — not an obligation.
              </p>
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full" preserveAspectRatio="none">
            <path d="M0 48 C360 0 1080 0 1440 48 L1440 48 L0 48 Z" fill="var(--color-background)" />
          </svg>
        </div>
      </section>

      {/* ══════════════════════════════════════
          BRAND STORY — editorial split
      ══════════════════════════════════════ */}
      <section className="store-container py-16 md:py-24">
        <div className="grid gap-12 md:grid-cols-2 md:items-center md:gap-20">
          {/* Text side */}
          <div>
            <span className="eyebrow">
              <Sparkles className="size-3.5" />Where GlowNest began
            </span>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl leading-none">
              A quieter way to care for yourself.
            </h2>
            <div className="mt-6 space-y-4 text-sm leading-7 text-muted-foreground">
              <p>
                GlowNest started with a simple frustration: skincare shelves full of complicated routines, conflicting advice, and formulas that felt like homework. We wanted something different — essentials you could trust, made for the small rituals that actually stick.
              </p>
              <p>
                Every product we create starts with one question: would you actually reach for this tomorrow morning? If the answer is yes, we keep going. If not, we start over.
              </p>
              <p>
                We believe that good skin comes from consistency, not complexity. A cleanser you love using. A moisturiser that feels like a reward. A sunscreen you won't skip. That's what GlowNest is for.
              </p>
            </div>
            <Button asChild className="mt-7 shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5">
              <Link to="/shop">
                Shop the collection <ArrowRight />
              </Link>
            </Button>
          </div>

          {/* Image side */}
          <div className="relative overflow-hidden rounded-2xl bg-secondary aspect-[4/5]">
            {products[1]?.images[0] && (
              <img
                src={products[1].images[0]}
                alt="GlowNest product detail"
                className="size-full object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
              />
            )}
            {/* Soft vignette */}
            <div className="absolute inset-0 bg-gradient-to-br from-transparent to-secondary/20 pointer-events-none rounded-2xl" />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          BRAND VALUES — 3 cards
      ══════════════════════════════════════ */}
      <section className="bg-secondary/50 py-16 md:py-20">
        <div className="store-container">
          <div className="mb-10 max-w-xl">
            <span className="eyebrow">
              <Heart className="size-3.5" />What we stand for
            </span>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl leading-none">
              The principles behind every product.
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: <Leaf className="size-6" />,
                title: "Ingredient transparency",
                copy: "We tell you exactly what's in every formula and why. No hidden fillers, no proprietary blends that leave you guessing. What you see is what you get — and what you get is good.",
                accent: "bg-sage/70",
              },
              {
                icon: <Droplets className="size-6" />,
                title: "Skin-first formulation",
                copy: "Every texture is designed around how your skin feels, not how a product looks on camera. We work with dermatologists and test everything on real people with different skin types.",
                accent: "bg-blush/70",
              },
              {
                icon: <Heart className="size-6" />,
                title: "No skin shaming",
                copy: "We don't sell insecurities. GlowNest is not about fixing your skin — it's about supporting it. Your routine should feel like self-respect, not self-correction.",
                accent: "bg-muted",
              },
            ].map((value) => (
              <div
                key={value.title}
                className={`${value.accent} group rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-default`}
              >
                <span className="flex size-12 items-center justify-center rounded-xl bg-background/70 text-primary transition-transform duration-200 group-hover:scale-110">
                  {value.icon}
                </span>
                <h3 className="mt-5 font-display text-2xl">{value.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{value.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          FOUNDERS / TEAM — placeholder section
      ══════════════════════════════════════ */}
      <section className="store-container py-16 md:py-20">
        <div className="mb-10">
          <span className="eyebrow">
            <Sparkles className="size-3.5" />The people behind GlowNest
          </span>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl leading-none">
            Built by people who care.
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              initials: "AN",
              name: "Ananya Nair",
              role: "Co-founder & Head of Formulation",
              bio: "A biochemist by training, Ananya spent five years in clinical skincare research before starting GlowNest. She believes that every formula should earn its place on your shelf.",
            },
            {
              initials: "SV",
              name: "Sahil Verma",
              role: "Co-founder & Product",
              bio: "Sahil came from consumer design, where he obsessed over how products feel in the hand and in daily life. At GlowNest, he makes sure the experience is as considered as the formula.",
            },
            {
              initials: "PK",
              name: "Priya Krishnan",
              role: "Head of Customer Experience",
              bio: "Priya is the voice you hear when you write to GlowNest. She reads every message and makes sure the team hears what your skin is actually asking for.",
            },
          ].map((person) => (
            <div
              key={person.name}
              className="group rounded-2xl border border-border bg-card p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/20"
            >
              {/* Avatar placeholder */}
              <div className="flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-sage to-blush text-lg font-semibold text-foreground/80 transition-transform duration-200 group-hover:scale-105">
                {person.initials}
              </div>
              <h3 className="mt-4 font-display text-2xl">{person.name}</h3>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-primary">{person.role}</p>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{person.bio}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          CTA
      ══════════════════════════════════════ */}
      <section className="bg-gradient-to-br from-primary/10 via-sage/30 to-blush/40 py-20 md:py-24">
        <div className="store-container">
          <div className="mx-auto max-w-xl text-center">
            <span className="eyebrow justify-center">
              <Sparkles className="size-3.5" />Ready to start
            </span>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl leading-none">
              Find your ritual.
            </h2>
            <p className="mt-5 text-sm leading-7 text-muted-foreground">
              Every GlowNest product is made to work quietly in the background of your day, so your skin can just get on with being good to you.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button
                asChild
                size="lg"
                className="shadow-xl shadow-primary/25 transition-all duration-200 hover:-translate-y-0.5"
              >
                <Link to="/shop">Shop the collection <ArrowRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="transition-all duration-200 hover:-translate-y-0.5">
                <Link to="/contact">Get in touch</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
