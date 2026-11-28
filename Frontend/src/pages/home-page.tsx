import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, Droplets, Leaf, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
import heroAsset from "@/assets/glownest-hero.jpg.asset.json";
import serumAsset from "@/assets/product-serum.jpg.asset.json";
import moisturizerAsset from "@/assets/product-moisturizer.jpg.asset.json";
import cleanserAsset from "@/assets/product-cleanser.jpg.asset.json";
import sunscreenAsset from "@/assets/product-sunscreen.jpg.asset.json";
import { Button } from "@/components/ui/button";
import { useShop } from "@/components/shop-provider";
import { ProductGrid, SectionHeading } from "@/components/store-ui";

const categoryNotes: Record<string, string> = {
  Cleansers: "A fresh start",
  Serums: "A little extra care",
  Moisturisers: "Comfort, every day",
  Sunscreens: "Sunshine, considered",
  "Face Masks": "A slower moment",
};

export function HomePage() {
  const { products, selectCategory } = useShop();
  const navigate = useNavigate();
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const bestSellers = products.filter((p) => p.bestSeller).slice(0, 4);
  const categoryProducts = ["Cleansers", "Serums", "Moisturisers", "Sunscreens", "Face Masks"].map((cat) => ({
    name: cat,
    product: products.find((p) => p.category === cat),
  }));

  function goToCategory(category: string) {
    selectCategory(category);
    void navigate({ to: "/shop" });
  }

  return (
    <>
      {/* ── Hero ── */}
      <section className="relative isolate min-h-[92vh] overflow-hidden bg-[#F5F0E8]">

        {/* Morphing background blobs */}
        <div className="pointer-events-none absolute -left-32 -top-32 h-[500px] w-[500px] animate-morph bg-sage/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-[420px] w-[420px] animate-morph-delay bg-blush/60 blur-3xl" />
        <div className="pointer-events-none absolute left-1/2 top-1/3 h-[300px] w-[300px] -translate-x-1/2 animate-morph bg-primary/5 blur-2xl" />

        <div className="store-container relative grid min-h-[92vh] items-center gap-12 py-16 lg:grid-cols-[1fr_1fr] lg:gap-6">

          {/* ── Left: text content ── */}
          <div className="relative z-10 flex flex-col">

            {/* Eyebrow pill */}
            <div className="animate-fade-up inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-white/70 px-4 py-1.5 shadow-sm backdrop-blur-sm"
              style={{ animationDelay: "0ms" }}>
              <span className="size-1.5 rounded-full bg-primary animate-gentle-pulse inline-block" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">New season edit</span>
            </div>

            {/* Headline */}
            <h1 className="animate-fade-up mt-6 font-display leading-[0.9] text-ink"
              style={{ fontSize: "clamp(3.2rem, 7vw, 6rem)", animationDelay: "80ms" }}>
              Your skin,{" "}
              <span className="animate-text-shimmer">beautifully</span>
              <br />nourished.
            </h1>

            {/* Subtext */}
            <p className="animate-fade-up mt-6 max-w-md text-sm leading-7 text-foreground/70 sm:text-base"
              style={{ animationDelay: "160ms" }}>
              Gentle, plant-minded rituals for every kind of day. No overwhelm — just the right essentials, made with care.
            </p>

            {/* CTAs */}
            <div className="animate-fade-up mt-8 flex flex-wrap gap-3"
              style={{ animationDelay: "240ms" }}>
              <Button asChild size="lg"
                className="rounded-full px-7 shadow-lg shadow-primary/25 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/35">
                <Link to="/shop">Shop the collection <ArrowRight className="ml-1 size-4" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg"
                className="rounded-full border-primary/30 px-7 transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:bg-primary/5">
                <Link to="/about">Our story</Link>
              </Button>
            </div>

            {/* Trust badges */}
            <div className="animate-fade-up mt-9 flex flex-wrap gap-4"
              style={{ animationDelay: "320ms" }}>
              {[
                { icon: <Check className="size-3.5" />, label: "Thoughtful ingredients" },
                { icon: <Check className="size-3.5" />, label: "Real routines" },
                { icon: <Check className="size-3.5" />, label: "Free delivery ₹1,499+" },
              ].map((badge) => (
                <span key={badge.label}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/60 px-3 py-1 text-xs text-muted-foreground shadow-sm backdrop-blur-sm border border-border/50">
                  <span className="text-primary">{badge.icon}</span>
                  {badge.label}
                </span>
              ))}
            </div>

            {/* Stat strip */}
            <div className="animate-fade-up mt-10 flex gap-7 border-t border-border/50 pt-7"
              style={{ animationDelay: "400ms" }}>
              {[
                { number: "50+", label: "Rituals" },
                { number: "10k+", label: "Happy skin days" },
                { number: "4.9★", label: "Average rating" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-3xl font-semibold text-ink">{stat.number}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: image collage ── */}
          <div className="relative hidden h-[580px] lg:block animate-slide-right" style={{ animationDelay: "100ms" }}>

            {/* Main large card */}
            <div className="animate-float absolute left-[5%] top-[4%] h-[72%] w-[52%] overflow-hidden rounded-3xl shadow-2xl shadow-primary/15 ring-1 ring-white/50">
              <img src={heroAsset.url} alt="GlowNest hero" className="size-full object-cover transition-transform duration-700 hover:scale-105" />
              {/* Overlay shimmer */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/20 via-transparent to-transparent" />
            </div>

            {/* Top-right portrait card */}
            <div className="animate-float-slow absolute right-[2%] top-[2%] h-[46%] w-[42%] overflow-hidden rounded-3xl shadow-xl shadow-primary/10 ring-1 ring-white/50">
              <img src={serumAsset.url} alt="Serum" className="size-full object-cover transition-transform duration-700 hover:scale-105" />
            </div>

            {/* Bottom-right card */}
            <div className="animate-float-delay absolute bottom-[2%] right-[2%] h-[48%] w-[44%] overflow-hidden rounded-3xl shadow-xl shadow-primary/10 ring-1 ring-white/50">
              <img src={moisturizerAsset.url} alt="Moisturiser" className="size-full object-cover transition-transform duration-700 hover:scale-105" />
            </div>

            {/* Bottom-left mini card */}
            <div className="animate-float absolute bottom-[4%] left-[5%] h-[26%] w-[32%] overflow-hidden rounded-2xl shadow-lg shadow-primary/10 ring-1 ring-white/50">
              <img src={cleanserAsset.url} alt="Cleanser" className="size-full object-cover transition-transform duration-700 hover:scale-105" />
            </div>

            {/* Floating product badge */}
            <div className="glass-card animate-float-slow absolute bottom-[33%] left-[-2%] flex items-center gap-3 rounded-2xl px-4 py-3 shadow-lg"
              style={{ animationDelay: "0.6s" }}>
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Star className="size-4 fill-current text-rose" />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink">Best seller</p>
                <p className="text-[11px] text-muted-foreground">Cloud Cleanse Gel</p>
              </div>
            </div>

            {/* Floating delivery badge */}
            <div className="glass-card animate-float absolute right-[-1%] top-[52%] flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-md"
              style={{ animationDelay: "1.4s" }}>
              <span className="flex size-7 items-center justify-center rounded-lg bg-sage/60 text-primary">
                <Truck className="size-3.5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-ink">Free delivery</p>
                <p className="text-[10px] text-muted-foreground">Orders ₹1,499+</p>
              </div>
            </div>

            {/* Decorative dot grid */}
            <div className="pointer-events-none absolute -right-6 bottom-24 grid grid-cols-5 gap-2 opacity-25">
              {Array.from({ length: 25 }).map((_, i) => (
                <span key={i} className="size-1.5 rounded-full bg-primary" />
              ))}
            </div>

            {/* Decorative circle ring */}
            <div className="pointer-events-none absolute -left-8 top-1/2 size-24 -translate-y-1/2 rounded-full border-2 border-dashed border-primary/20 animate-[spin_20s_linear_infinite]" />
          </div>

          {/* Mobile: single hero image */}
          <div className="relative mt-4 h-72 overflow-hidden rounded-3xl shadow-2xl lg:hidden animate-scale-in">
            <img src={heroAsset.url} alt="GlowNest hero" className="size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent" />
          </div>
        </div>

        {/* Bottom wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full" preserveAspectRatio="none">
            <path d="M0 48 C360 0 1080 0 1440 48 L1440 48 L0 48 Z" fill="var(--color-background)" />
          </svg>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="store-container py-16 md:py-20">
        <SectionHeading eyebrow="Find your feeling" title="Care for every kind of day" copy="Start with what your skin is asking for. We'll meet you there." />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categoryProducts.map(({ name, product }, index) => (
            <button
              key={name}
              type="button"
              className="group text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-lg rounded-sm"
              onClick={() => goToCategory(name)}
            >
              <span className={`block aspect-[4/5] overflow-hidden ${index % 2 === 0 ? "bg-sage" : "bg-blush"} relative`}>
                {product?.images[0] && (
                  <img
                    src={product.images[0]}
                    alt=""
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                )}
                <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/8 transition-colors duration-300" />
              </span>
              <span className="mt-3 block text-sm font-medium transition-colors duration-200 group-hover:text-primary">{name}</span>
              <span className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                <span>{categoryNotes[name]}</span>
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ── Featured ── */}
      <section className="bg-card py-16 md:py-20">
        <div className="store-container">
          <SectionHeading
            eyebrow="Made to be loved"
            title="The GlowNest favourites"
            copy="The small rituals that find their way into every day."
            action={<Button asChild variant="outline" className="transition-all duration-200 hover:-translate-y-0.5"><Link to="/shop">View everything <ArrowRight /></Link></Button>}
          />
          <ProductGrid products={featured} />
        </div>
      </section>

      {/* ── Brand story split ── */}
      <section className="store-container py-16 md:py-20">
        <div className="grid overflow-hidden bg-secondary md:grid-cols-2 rounded-sm shadow-sm">
          <div className="flex min-h-72 flex-col justify-center p-8 sm:p-12">
            <span className="eyebrow"><Leaf className="size-3.5" />The gentle edit</span>
            <h2 className="mt-4 max-w-md font-display text-5xl leading-none">Good skin days start with kindness.</h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
              No ten-step routines. No skin shaming. Just considered formulas that make caring for yourself feel like the easiest part of your day.
            </p>
            <Button asChild className="mt-6 w-fit transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <Link to="/about">Get to know us <ArrowRight /></Link>
            </Button>
          </div>
          <div className="relative min-h-72 overflow-hidden bg-blush">
            {products[2]?.images[0] && (
              <img
                src={products[2].images[0]}
                alt="A GlowNest moisturiser in soft natural light"
                className="absolute inset-0 size-full object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
              />
            )}
          </div>
        </div>
      </section>

      {/* ── Best sellers ── */}
      <section className="bg-blush/55 py-16 md:py-20">
        <div className="store-container">
          <SectionHeading
            eyebrow="Loved, then loved again"
            title="Little bottles, big love"
            action={<Button asChild variant="outline" className="transition-all duration-200 hover:-translate-y-0.5"><Link to="/shop">Shop best sellers <ArrowRight /></Link></Button>}
          />
          <ProductGrid products={bestSellers} />
        </div>
      </section>

      {/* ── Values ── */}
      <section className="store-container py-16 md:py-20">
        <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-center">
          <div>
            <span className="eyebrow"><Sparkles className="size-3.5" />A softer kind of skincare</span>
            <h2 className="mt-4 max-w-sm font-display text-5xl leading-none">Less noise.<br />More feeling good.</h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">Skincare should feel like a small kindness, not another thing to get right.</p>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-7">
            {[
              { icon: <Leaf />, title: "Thoughtful by nature", copy: "Ingredients chosen with care and a light touch." },
              { icon: <Droplets />, title: "Kind to your barrier", copy: "Comfort-first textures made for daily use." },
              { icon: <ShieldCheck />, title: "Honest formulas", copy: "Nothing extra just for the sake of it." },
              { icon: <Truck />, title: "At your doorstep", copy: "Free delivery on orders over ₹1,499." },
            ].map((item) => (
              <div
                key={item.title}
                className="border-t border-border pt-4 group cursor-default transition-all duration-200 hover:pl-2"
              >
                <span className="text-primary transition-transform duration-200 inline-block group-hover:scale-110">{item.icon}</span>
                <h3 className="mt-3 font-display text-2xl">{item.title}</h3>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Reviews ── */}
      <section className="store-container pb-16 md:pb-20">
        <SectionHeading eyebrow="A note from the nest" title="Real words, soft skin" />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { quote: "My routine finally feels calm. The cleanser is gentle and the whole experience is a little treat.", name: "Ananya R.", label: "Cloud Cleanse Gel Wash" },
            { quote: "The serum layers so beautifully. My skin feels fresh and happy, not sticky or overdone.", name: "Mira S.", label: "Dewdrop Vitamin C Serum" },
            { quote: "A sunscreen I actually look forward to putting on. Soft, light, and no white cast on me.", name: "Nisha P.", label: "Sun Veil SPF 50" },
          ].map((review, i) => (
            <figure
              key={review.name}
              className="border border-border bg-card p-6 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 hover:border-primary/30 rounded-sm"
            >
              <div className="flex gap-1 text-rose" aria-label="Rated 5 out of 5">
                {Array.from({ length: 5 }, (_, index) => <Star key={index} className="size-3.5 fill-current" />)}
              </div>
              <blockquote className="mt-4 font-display text-2xl leading-tight">“{review.quote}”</blockquote>
              <figcaption className="mt-5 text-xs text-muted-foreground">
                {review.name} <span className="mx-1">·</span> {review.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="bg-gradient-to-r from-secondary via-sage/60 to-secondary py-14">
        <div className="store-container flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <span className="eyebrow"><Sparkles className="size-3.5" />A little love for your routine</span>
            <h2 className="mt-3 font-display text-4xl">Find your daily glow.</h2>
          </div>
          <Button asChild size="lg" className="shadow-lg shadow-primary/20 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5">
            <Link to="/shop">Explore the collection <ArrowRight /></Link>
          </Button>
        </div>
      </section>
    </>
  );
}
