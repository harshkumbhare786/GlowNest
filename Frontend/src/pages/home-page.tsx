import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Droplets, Leaf, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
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
      <section className="relative isolate overflow-hidden bg-[#F5F0E8]">

        {/* Full-width banner image */}
        <div className="relative h-[520px] w-full overflow-hidden sm:h-[600px] lg:h-[680px]">
          <img
            src="/hero-banner.jpg"
            alt="GlowNest — skincare collection"
            className="size-full object-cover object-center"
          />
          {/* Gradient overlay so text is readable */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent" />

          {/* Text overlay */}
          <div className="absolute inset-0 flex items-center">
            <div className="store-container w-full">
              <div className="max-w-lg">

                {/* Eyebrow pill */}
                <div className="animate-fade-up inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-1.5 backdrop-blur-sm"
                  style={{ animationDelay: "0ms" }}>
                  <span className="size-1.5 rounded-full bg-white animate-gentle-pulse inline-block" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white">New season edit</span>
                </div>

                {/* Headline */}
                <h1 className="animate-fade-up mt-5 font-display leading-[0.9] text-white"
                  style={{ fontSize: "clamp(2.8rem, 6vw, 5.5rem)", animationDelay: "80ms" }}>
                  Your skin,{" "}
                  <span className="italic">beautifully</span>
                  <br />nourished.
                </h1>

                {/* Subtext */}
                <p className="animate-fade-up mt-5 max-w-sm text-sm leading-7 text-white/85 sm:text-base"
                  style={{ animationDelay: "160ms" }}>
                  Gentle, plant-minded rituals for every kind of day. No overwhelm — just the right essentials, made with care.
                </p>

                {/* CTAs */}
                <div className="animate-fade-up mt-7 flex flex-wrap gap-3"
                  style={{ animationDelay: "240ms" }}>
                  <Button asChild size="lg"
                    className="rounded-full bg-white px-7 text-primary shadow-lg hover:bg-white/90 transition-all duration-300 hover:-translate-y-1">
                    <Link to="/shop">Shop the collection <ArrowRight className="ml-1 size-4" /></Link>
                  </Button>
                  <Button asChild variant="outline" size="lg"
                    className="rounded-full border-white/60 bg-white/10 px-7 text-white backdrop-blur-sm hover:bg-white/20 hover:border-white transition-all duration-300 hover:-translate-y-1">
                    <Link to="/about">Our story</Link>
                  </Button>
                </div>

                {/* Stat strip */}
                <div className="animate-fade-up mt-9 flex gap-7 border-t border-white/25 pt-6"
                  style={{ animationDelay: "320ms" }}>
                  {[
                    { number: "50+", label: "Rituals" },
                    { number: "10k+", label: "Happy skin days" },
                    { number: "4.9★", label: "Average rating" },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <p className="font-display text-2xl font-semibold text-white">{stat.number}</p>
                      <p className="mt-0.5 text-xs text-white/70">{stat.label}</p>
                    </div>
                  ))}
                </div>

              </div>
            </div>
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
