import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Leaf,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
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

const heroImages = ["/Hero1.png", "/Hero2.png"];

const REVIEW_INTERVAL = 6000;
const HERO_INTERVAL = 6000;

/* ─── Testimonials carousel ─── */
const testimonials = [
  {
    quote: "My routine finally feels calm. The cleanser is gentle and the whole experience is a little treat.",
    name: "Ananya R.",
    label: "Cloud Cleanse Gel Wash",
  },
  {
    quote: "The serum layers so beautifully. My skin feels fresh and happy, not sticky or overdone.",
    name: "Mira S.",
    label: "Dewdrop Vitamin C Serum",
  },
  {
    quote: "A sunscreen I actually look forward to putting on. Soft, light, and no white cast on me.",
    name: "Nisha P.",
    label: "Sun Veil SPF 50",
  },
  {
    quote: "The moisturiser sinks in instantly. I wake up with the softest skin I've ever had.",
    name: "Priya K.",
    label: "Barrier Calm Rich Cream",
  },
];

export function HomePage() {
  const { products, selectCategory } = useShop();
  const navigate = useNavigate();

  const featured = products.filter((p) => p.featured).slice(0, 4);
  const bestSellers = products.filter((p) => p.bestSeller).slice(0, 4);
  const categoryProducts = ["Cleansers", "Serums", "Moisturisers", "Sunscreens", "Face Masks"].map((cat) => ({
    name: cat,
    product: products.find((p) => p.category === cat),
  }));

  /* ── Hero slider state ── */
  const [currentSlide, setCurrentSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const heroTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* Touch/swipe state */
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  /* ── Testimonials carousel ── */
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewFade, setReviewFade] = useState(true);

  /* ── Hero autoplay + progress bar ── */
  function startHeroTimer() {
    if (heroTimerRef.current) clearInterval(heroTimerRef.current);
    if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    setProgress(0);

    progressTimerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 0;
        return prev + (100 / (HERO_INTERVAL / 60));
      });
    }, 60);

    heroTimerRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
      setProgress(0);
    }, HERO_INTERVAL);
  }

  useEffect(() => {
    if (!paused) startHeroTimer();
    return () => {
      if (heroTimerRef.current) clearInterval(heroTimerRef.current);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  function goToSlide(index: number) {
    setCurrentSlide(index);
    setProgress(0);
    if (!paused) startHeroTimer();
  }

  function prevSlide() {
    goToSlide((currentSlide - 1 + heroImages.length) % heroImages.length);
  }

  function nextSlide() {
    goToSlide((currentSlide + 1) % heroImages.length);
  }

  /* Swipe handlers */
  function onPointerDown(e: React.PointerEvent) {
    touchStartX.current = e.clientX;
  }
  function onPointerUp(e: React.PointerEvent) {
    touchEndX.current = e.clientX;
    const delta = touchStartX.current - touchEndX.current;
    if (Math.abs(delta) > 50) {
      if (delta > 0) nextSlide();
      else prevSlide();
    }
  }

  /* ── Reviews autoplay ── */
  useEffect(() => {
    const timer = setInterval(() => {
      setReviewFade(false);
      setTimeout(() => {
        setReviewIndex((prev) => (prev + 1) % testimonials.length);
        setReviewFade(true);
      }, 300);
    }, REVIEW_INTERVAL);
    return () => clearInterval(timer);
  }, []);

  function goToReview(index: number) {
    setReviewFade(false);
    setTimeout(() => {
      setReviewIndex(index);
      setReviewFade(true);
    }, 300);
  }

  function goCategory(category: string) {
    selectCategory(category);
    void navigate({ to: "/shop" });
  }

  return (
    <>
      {/* ══════════════════════════════════════
          HERO SECTION
      ══════════════════════════════════════ */}
      <section
        className="relative isolate overflow-hidden select-none"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {/* Slider track */}
        <div className="relative h-[520px] w-full overflow-hidden sm:h-[600px] lg:h-[700px]">
          <div
            className="flex h-full transition-transform duration-1000 ease-in-out"
            style={{
              transform: `translateX(-${currentSlide * 100}%)`,
              width: `${heroImages.length * 100}%`,
            }}
          >
            {heroImages.map((src, i) => (
              <div
                key={src}
                className="relative h-full shrink-0 overflow-hidden"
                style={{ width: `${100 / heroImages.length}%` }}
              >
                <img
                  src={src}
                  alt={`GlowNest hero ${i + 1}`}
                  className={`h-full w-full object-cover object-center ${
                    i === currentSlide ? "animate-kenburns" : ""
                  }`}
                />
              </div>
            ))}
          </div>

          {/* Dark gradient overlay at bottom */}
          <div className="hero-gradient-overlay absolute inset-0 pointer-events-none" />

          {/* Prev / Next arrows */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="absolute left-4 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/70 shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:bg-background/90 sm:left-6"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="absolute right-4 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/70 shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:bg-background/90 sm:right-6"
          >
            <ChevronRight className="size-5" />
          </button>

          {/* Dot indicators */}
          <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-2 z-10">
            {heroImages.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goToSlide(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === currentSlide ? "w-7 bg-white" : "w-2 bg-white/45 hover:bg-white/70"
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 z-10 h-[2px] bg-white/20">
          <div
            className="h-full bg-white/80 transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Bottom wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full"
            preserveAspectRatio="none"
          >
            <path
              d="M0 48 C360 0 1080 0 1440 48 L1440 48 L0 48 Z"
              fill="var(--color-background)"
            />
          </svg>
        </div>
      </section>

      {/* ══════════════════════════════════════
          CATEGORIES
      ══════════════════════════════════════ */}
      <section className="store-container py-16 md:py-20">
        <SectionHeading
          eyebrow="Find your feeling"
          title="Care for every kind of day"
          copy="Start with what your skin is asking for. We'll meet you there."
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categoryProducts.map(({ name, product }, index) => (
            <button
              key={name}
              type="button"
              className="group text-left transition-all duration-300 hover:-translate-y-1.5 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl"
              onClick={() => goCategory(name)}
            >
              <span
                className={`block aspect-[4/5] overflow-hidden ${
                  index % 2 === 0 ? "bg-sage" : "bg-blush"
                } relative`}
              >
                {product?.images[0] && (
                  <img
                    src={product.images[0]}
                    alt=""
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                )}
                {/* Gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                {/* Category name lifts on hover */}
                <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 p-3">
                  <span className="text-xs font-semibold text-white/90 uppercase tracking-wider">{name}</span>
                </div>
              </span>
              <span className="mt-3 block px-0.5 text-sm font-semibold transition-colors duration-200 group-hover:text-primary">
                {name}
              </span>
              <span className="mt-1 flex items-center justify-between px-0.5 text-xs text-muted-foreground">
                <span>{categoryNotes[name]}</span>
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          FEATURED PRODUCTS
      ══════════════════════════════════════ */}
      <section className="bg-card py-16 md:py-20">
        <div className="store-container">
          <SectionHeading
            eyebrow="Made to be loved"
            title="The GlowNest favourites"
            copy="The small rituals that find their way into every day."
            action={
              <Button asChild variant="outline" className="transition-all duration-200 hover:-translate-y-0.5">
                <Link to="/shop">View everything <ArrowRight /></Link>
              </Button>
            }
          />
          {/* Horizontal scroll on mobile */}
          <div className="hidden md:block">
            <ProductGrid products={featured} />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 md:hidden snap-x snap-mandatory scrollbar-hide">
            {featured.map((product) => (
              <div key={product.id} className="w-56 shrink-0 snap-start">
                <div className="animate-fade-up">
                  <div className="product-photo relative overflow-hidden bg-secondary rounded-2xl">
                    <Link to="/product/$slug" params={{ slug: product.slug }}>
                      {product.images[0] && (
                        <img src={product.images[0]} alt={product.name} className="size-full object-cover" loading="lazy" />
                      )}
                    </Link>
                  </div>
                  <Link to="/product/$slug" params={{ slug: product.slug }} className="mt-2 block">
                    <span className="text-[10px] uppercase text-muted-foreground tracking-wider">{product.category}</span>
                    <span className="mt-0.5 block text-sm font-semibold">{product.name}</span>
                    <span className="mt-1 block text-sm font-bold">{product.price}</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          BRAND STORY SPLIT
      ══════════════════════════════════════ */}
      <section className="store-container py-16 md:py-20">
        <div className="grid overflow-hidden rounded-2xl bg-secondary shadow-sm md:grid-cols-2">
          <div className="flex min-h-72 flex-col justify-center p-8 sm:p-14">
            <span className="eyebrow">
              <Leaf className="size-3.5" />
              The gentle edit
            </span>
            <h2 className="mt-4 max-w-md font-display text-5xl leading-none">
              Good skin days start with kindness.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">
              No ten-step routines. No skin shaming. Just considered formulas that make caring for yourself
              feel like the easiest part of your day.
            </p>
            <Button
              asChild
              className="mt-7 w-fit shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Link to="/about">Get to know us <ArrowRight /></Link>
            </Button>
          </div>
          <div className="relative min-h-72 overflow-hidden bg-blush">
            {products[2]?.images[0] && (
              <img
                src={products[2].images[0]}
                alt="A GlowNest moisturiser in soft natural light"
                className="parallax absolute inset-0 size-full object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
              />
            )}
            {/* Soft vignette */}
            <div className="absolute inset-0 bg-gradient-to-l from-transparent to-secondary/20 pointer-events-none" />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          BEST SELLERS
      ══════════════════════════════════════ */}
      <section className="bg-blush/55 py-16 md:py-20">
        <div className="store-container">
          <SectionHeading
            eyebrow="Loved, then loved again"
            title="Little bottles, big love"
            action={
              <Button asChild variant="outline" className="transition-all duration-200 hover:-translate-y-0.5">
                <Link to="/shop">Shop best sellers <ArrowRight /></Link>
              </Button>
            }
          />
          <ProductGrid products={bestSellers} />
        </div>
      </section>

      {/* ══════════════════════════════════════
          VALUES / BENEFITS — elegant cards
      ══════════════════════════════════════ */}
      <section className="store-container py-16 md:py-20">
        <div className="mb-10 max-w-lg">
          <span className="eyebrow">
            <Sparkles className="size-3.5" />A softer kind of skincare
          </span>
          <h2 className="mt-4 font-display text-5xl leading-none">
            Less noise.<br />More feeling good.
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            Skincare should feel like a small kindness, not another thing to get right.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: <Leaf className="size-6" />,
              title: "Thoughtful by nature",
              copy: "Ingredients chosen with care and a light touch.",
              bg: "bg-sage/70",
            },
            {
              icon: <Droplets className="size-6" />,
              title: "Kind to your barrier",
              copy: "Comfort-first textures made for daily use.",
              bg: "bg-blush/70",
            },
            {
              icon: <ShieldCheck className="size-6" />,
              title: "Honest formulas",
              copy: "Nothing extra just for the sake of it.",
              bg: "bg-secondary",
            },
            {
              icon: <Truck className="size-6" />,
              title: "At your doorstep",
              copy: "Complimentary delivery on orders over ₹1,499.",
              bg: "bg-muted",
            },
          ].map((item) => (
            <div
              key={item.title}
              className={`${item.bg} group rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-default`}
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-background/70 text-primary transition-transform duration-200 group-hover:scale-110">
                {item.icon}
              </span>
              <h3 className="mt-5 font-display text-2xl leading-tight">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          TESTIMONIALS CAROUSEL
      ══════════════════════════════════════ */}
      <section className="bg-secondary/60 py-16 md:py-20">
        <div className="store-container">
          <SectionHeading eyebrow="A note from the nest" title="Real words, soft skin" />

          {/* Desktop — 3-up grid */}
          <div className="hidden md:grid gap-5 md:grid-cols-3">
            {testimonials.slice(0, 3).map((review) => (
              <figure
                key={review.name}
                className="border border-border bg-card p-7 rounded-2xl transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 hover:border-primary/20"
              >
                <div className="flex gap-1 text-rose" aria-label="Rated 5 out of 5">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className="size-3.5 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 font-display text-2xl leading-tight">
                  "{review.quote}"
                </blockquote>
                <figcaption className="mt-5 text-xs text-muted-foreground">
                  {review.name} <span className="mx-1">·</span> {review.label}
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Mobile — single carousel */}
          <div className="md:hidden">
            <figure
              className="border border-border bg-card p-7 rounded-2xl transition-all duration-300"
              style={{ opacity: reviewFade ? 1 : 0, transform: reviewFade ? "translateY(0)" : "translateY(8px)", transition: "opacity 0.3s ease, transform 0.3s ease" }}
            >
              <div className="flex gap-1 text-rose" aria-label="Rated 5 out of 5">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="size-3.5 fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 font-display text-2xl leading-tight">
                "{testimonials[reviewIndex].quote}"
              </blockquote>
              <figcaption className="mt-5 text-xs text-muted-foreground">
                {testimonials[reviewIndex].name}
                <span className="mx-1">·</span>
                {testimonials[reviewIndex].label}
              </figcaption>
            </figure>

            {/* Carousel controls */}
            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => goToReview((reviewIndex - 1 + testimonials.length) % testimonials.length)}
                className="flex size-10 items-center justify-center rounded-full border border-border bg-background transition-all duration-200 hover:scale-110 hover:border-primary/40"
                aria-label="Previous review"
              >
                <ArrowLeft className="size-4" />
              </button>
              <div className="flex gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goToReview(i)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      i === reviewIndex ? "w-6 bg-primary" : "w-2 bg-border"
                    }`}
                    aria-label={`Go to review ${i + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => goToReview((reviewIndex + 1) % testimonials.length)}
                className="flex size-10 items-center justify-center rounded-full border border-border bg-background transition-all duration-200 hover:scale-110 hover:border-primary/40"
                aria-label="Next review"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          NEWSLETTER CTA
      ══════════════════════════════════════ */}
      <section className="bg-gradient-to-br from-primary/10 via-sage/30 to-blush/40 py-20 md:py-24">
        <div className="store-container">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow justify-center">
              <Sparkles className="size-3.5" />A little love for your routine
            </span>
            <h2 className="mt-4 font-display text-5xl leading-none md:text-6xl">
              Find your daily glow.
            </h2>
            <p className="mt-5 text-sm leading-7 text-muted-foreground">
              Discover skincare made for the quiet moments of your day. Every formula, every texture — chosen to make care feel easy.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button
                asChild
                size="lg"
                className="shadow-xl shadow-primary/25 transition-all duration-200 hover:shadow-2xl hover:-translate-y-0.5"
              >
                <Link to="/shop">Explore the collection <ArrowRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="transition-all duration-200 hover:-translate-y-0.5">
                <Link to="/about">Our story</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
