import { useEffect, useRef, useState, useCallback } from "react";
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

/* ─── Category notes ─── */
const categoryNotes: Record<string, string> = {
  Cleansers: "A fresh start",
  Serums: "A little extra care",
  Moisturisers: "Comfort, every day",
  Sunscreens: "Sunshine, considered",
  "Face Masks": "A slower moment",
};

/* ─── Hero slides data ─── */
const heroSlides = [
  {
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1920&q=80&auto=format&fit=crop",
    headline: "Your Skin. Your Kind of Beautiful.",
    description: "Discover everyday essentials that make caring for your skin feel effortless.",
    cta: "Explore Skincare",
    ctaLink: "/shop",
  },
  {
    image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1920&q=80&auto=format&fit=crop",
    headline: "Beauty Begins With You.",
    description: "Find your favorites, express your style and celebrate your individuality.",
    cta: "Discover Beauty",
    ctaLink: "/shop",
  },
  {
    image: "https://images.unsplash.com/photo-1570194065650-d99fb4b38757?w=1920&q=80&auto=format&fit=crop",
    headline: "A Ritual Worth Looking Forward To.",
    description: "Thoughtful essentials for your everyday moments of self-care.",
    cta: "Shop Collection",
    ctaLink: "/shop",
  },
  {
    image: "https://images.unsplash.com/photo-1612817288484-6f916006741a?w=1920&q=80&auto=format&fit=crop",
    headline: "Make Every Day a Glow Day.",
    description: "Explore carefully selected beauty essentials made for your daily routine.",
    cta: "Shop Best Sellers",
    ctaLink: "/shop",
  },
];

const HERO_INTERVAL = 5000;
const REVIEW_INTERVAL = 6000;

/* ─── Testimonials ─── */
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

/* ─── Scroll reveal hook ─── */
function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };
}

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
  const [textVisible, setTextVisible] = useState(true);
  const heroTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* Touch/swipe state */
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  /* ── Testimonials carousel ── */
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewFade, setReviewFade] = useState(true);

  /* ── Scroll reveal refs ── */
  const categoriesReveal = useScrollReveal();
  const featuredReveal = useScrollReveal();
  const storyReveal = useScrollReveal();
  const bestSellersReveal = useScrollReveal();
  const valuesReveal = useScrollReveal();
  const testimonialsReveal = useScrollReveal();
  const newsletterReveal = useScrollReveal();

  /* ── Hero autoplay + progress bar ── */
  const startHeroTimer = useCallback(() => {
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
      setTextVisible(false);
      setTimeout(() => {
        setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
        setProgress(0);
        setTimeout(() => setTextVisible(true), 100);
      }, 400);
    }, HERO_INTERVAL);
  }, []);

  useEffect(() => {
    if (!paused) startHeroTimer();
    return () => {
      if (heroTimerRef.current) clearInterval(heroTimerRef.current);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, [paused, startHeroTimer]);

  function goToSlide(index: number) {
    setTextVisible(false);
    setTimeout(() => {
      setCurrentSlide(index);
      setProgress(0);
      setTimeout(() => setTextVisible(true), 100);
      if (!paused) startHeroTimer();
    }, 300);
  }

  function prevSlide() {
    goToSlide((currentSlide - 1 + heroSlides.length) % heroSlides.length);
  }

  function nextSlide() {
    goToSlide((currentSlide + 1) % heroSlides.length);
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

  const slide = heroSlides[currentSlide] ?? heroSlides[0]!;

  return (
    <>
      {/* ══════════════════════════════════════
          CINEMATIC HERO SECTION — 4 slides
      ══════════════════════════════════════ */}
      <section
        className="relative isolate overflow-hidden select-none"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {/* Full-width slider with crossfade */}
        <div className="relative h-[560px] w-full overflow-hidden sm:h-[640px] lg:h-[85vh] lg:max-h-[900px]">
          {/* Background images — crossfade stack */}
          {heroSlides.map((s, i) => (
            <div
              key={i}
              className="absolute inset-0 transition-opacity duration-[800ms] ease-in-out"
              style={{ opacity: i === currentSlide ? 1 : 0 }}
            >
              <img
                src={s.image}
                alt={`GlowNest hero ${i + 1}`}
                className={`h-full w-full object-cover object-center ${
                  i === currentSlide ? "animate-kenburns" : ""
                }`}
                {...(i === 0 ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
              />
            </div>
          ))}

          {/* Dark gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-black/10 pointer-events-none" />

          {/* Centered text content — staggered animation */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white px-6 max-w-3xl mx-auto">
              {/* Headline with word-by-word animation */}
              <h1
                className="font-display text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-7xl transition-all duration-[600ms] ease-out"
                style={{
                  opacity: textVisible ? 1 : 0,
                  transform: textVisible ? "translateY(0)" : "translateY(24px)",
                }}
              >
                {slide.headline}
              </h1>

              {/* Description fades up */}
              <p
                className="mx-auto mt-5 max-w-lg text-sm leading-7 text-white/85 sm:text-base transition-all duration-[600ms] ease-out delay-[150ms]"
                style={{
                  opacity: textVisible ? 1 : 0,
                  transform: textVisible ? "translateY(0)" : "translateY(16px)",
                }}
              >
                {slide.description}
              </p>

              {/* CTA button animates in */}
              <div
                className="mt-8 transition-all duration-[600ms] ease-out delay-[300ms]"
                style={{
                  opacity: textVisible ? 1 : 0,
                  transform: textVisible ? "translateY(0)" : "translateY(12px)",
                }}
              >
                <Button
                  asChild
                  size="lg"
                  className="bg-white text-[var(--warm-charcoal)] font-semibold shadow-2xl hover:bg-white/90 hover:-translate-y-0.5 transition-all duration-200 rounded-full px-8"
                >
                  <Link to={slide.ctaLink}>
                    {slide.cta} <ArrowRight className="size-4 ml-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Prev / Next arrows */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="absolute left-4 top-1/2 z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/20 shadow-lg transition-all duration-200 hover:scale-110 hover:bg-white/30 sm:left-8"
          >
            <ChevronLeft className="size-5 text-white" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="absolute right-4 top-1/2 z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/20 shadow-lg transition-all duration-200 hover:scale-110 hover:bg-white/30 sm:right-8"
          >
            <ChevronRight className="size-5 text-white" />
          </button>

          {/* Dot indicators + progress */}
          <div className="absolute bottom-10 left-1/2 flex -translate-x-1/2 gap-2.5 z-10">
            {heroSlides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goToSlide(i)}
                className="relative h-2 overflow-hidden rounded-full transition-all duration-300"
                style={{ width: i === currentSlide ? "2rem" : "0.5rem" }}
                aria-label={`Go to slide ${i + 1}`}
              >
                <span className="absolute inset-0 rounded-full bg-white/40" />
                {i === currentSlide && (
                  <span
                    className="absolute inset-y-0 left-0 rounded-full bg-white transition-none"
                    style={{ width: `${progress}%` }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Progress bar at bottom */}
        <div className="absolute bottom-0 left-0 right-0 z-10 h-[2px] bg-white/15">
          <div
            className="h-full bg-white/70 transition-none"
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
          CATEGORIES — premium image cards
      ══════════════════════════════════════ */}
      <section className="store-container py-16 md:py-24" ref={categoriesReveal.ref}>
        <SectionHeading
          eyebrow="Find your feeling"
          title="Care for every kind of day"
          copy="Start with what your skin is asking for. We'll meet you there."
        />
        <div
          className={`grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 transition-all duration-700 ${
            categoriesReveal.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {categoryProducts.map(({ name, product }, index) => (
            <button
              key={name}
              type="button"
              className="group text-left transition-all duration-500 hover:-translate-y-2 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl"
              style={{ transitionDelay: categoriesReveal.isVisible ? `${index * 80}ms` : "0ms" }}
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
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
                {/* Category name appears on hover */}
                <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-400 p-4">
                  <span className="text-xs font-bold text-white uppercase tracking-widest">{name}</span>
                </div>
              </span>
              <span className="mt-3 block px-1 text-sm font-semibold transition-colors duration-200 group-hover:text-primary">
                {name}
              </span>
              <span className="mt-1 flex items-center justify-between px-1 pb-3 text-xs text-muted-foreground">
                <span>{categoryNotes[name]}</span>
                <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-2" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          FEATURED PRODUCTS
      ══════════════════════════════════════ */}
      <section className="bg-card py-16 md:py-24" ref={featuredReveal.ref}>
        <div
          className={`store-container transition-all duration-700 ${
            featuredReveal.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <SectionHeading
            eyebrow="Made to be loved"
            title="The GlowNest favourites"
            copy="The small rituals that find their way into every day."
            action={
              <Button asChild variant="outline" className="btn-press rounded-full px-6 transition-all duration-200 hover:-translate-y-0.5">
                <Link to="/shop">View everything <ArrowRight /></Link>
              </Button>
            }
          />
          {/* Desktop grid */}
          <div className="hidden md:block">
            <ProductGrid products={featured} />
          </div>
          {/* Mobile horizontal scroll */}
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
          BRAND STORY — editorial split
      ══════════════════════════════════════ */}
      <section className="store-container py-16 md:py-24" ref={storyReveal.ref}>
        <div
          className={`grid overflow-hidden rounded-3xl bg-secondary shadow-sm md:grid-cols-2 transition-all duration-700 ${
            storyReveal.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="flex min-h-72 flex-col justify-center p-8 sm:p-14 lg:p-16">
            <span className="eyebrow">
              <Leaf className="size-3.5" />
              The gentle edit
            </span>
            <h2 className="mt-4 max-w-md font-display text-5xl leading-none lg:text-6xl">
              Good skin days start with kindness.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">
              No ten-step routines. No skin shaming. Just considered formulas that make caring for yourself
              feel like the easiest part of your day.
            </p>
            <Button
              asChild
              className="mt-7 w-fit shadow-lg shadow-primary/20 btn-press rounded-full px-7 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Link to="/about">Get to know us <ArrowRight /></Link>
            </Button>
          </div>
          <div className="relative min-h-72 overflow-hidden bg-blush lg:min-h-[400px]">
            {products[2]?.images[0] && (
              <img
                src={products[2].images[0]}
                alt="A GlowNest moisturiser in soft natural light"
                className="absolute inset-0 size-full object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-l from-transparent to-secondary/20 pointer-events-none" />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          BEST SELLERS
      ══════════════════════════════════════ */}
      <section className="bg-blush/55 py-16 md:py-24" ref={bestSellersReveal.ref}>
        <div
          className={`store-container transition-all duration-700 ${
            bestSellersReveal.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <SectionHeading
            eyebrow="Loved, then loved again"
            title="Little bottles, big love"
            action={
              <Button asChild variant="outline" className="btn-press rounded-full px-6 transition-all duration-200 hover:-translate-y-0.5">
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
      <section className="store-container py-16 md:py-24" ref={valuesReveal.ref}>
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
        <div
          className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-4 transition-all duration-700 ${
            valuesReveal.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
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
          ].map((item, i) => (
            <div
              key={item.title}
              className={`${item.bg} group rounded-2xl p-7 transition-all duration-400 hover:-translate-y-2 hover:shadow-xl cursor-default`}
              style={{ transitionDelay: valuesReveal.isVisible ? `${i * 100}ms` : "0ms" }}
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-background/70 text-primary transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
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
      <section className="bg-secondary/60 py-16 md:py-24" ref={testimonialsReveal.ref}>
        <div
          className={`store-container transition-all duration-700 ${
            testimonialsReveal.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <SectionHeading eyebrow="A note from the nest" title="Real words, soft skin" />

          {/* Desktop — 3-up grid */}
          <div className="hidden md:grid gap-6 md:grid-cols-3">
            {testimonials.slice(0, 3).map((review, i) => (
              <figure
                key={review.name}
                className="border border-border bg-card p-7 rounded-2xl transition-all duration-400 hover:shadow-2xl hover:-translate-y-1 hover:border-primary/20"
                style={{ transitionDelay: `${i * 100}ms` }}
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
            {(() => {
              const currentReview = testimonials[reviewIndex] ?? testimonials[0]!;
              return (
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
                    "{currentReview.quote}"
                  </blockquote>
                  <figcaption className="mt-5 text-xs text-muted-foreground">
                    {currentReview.name}
                    <span className="mx-1">·</span>
                    {currentReview.label}
                  </figcaption>
                </figure>
              );
            })()}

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
      <section className="bg-gradient-to-br from-primary/10 via-sage/30 to-blush/40 py-20 md:py-28" ref={newsletterReveal.ref}>
        <div
          className={`store-container transition-all duration-700 ${
            newsletterReveal.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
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
                className="shadow-xl shadow-primary/25 btn-press rounded-full px-8 transition-all duration-200 hover:shadow-2xl hover:-translate-y-0.5"
              >
                <Link to="/shop">Explore the collection <ArrowRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="btn-press rounded-full px-8 transition-all duration-200 hover:-translate-y-0.5">
                <Link to="/about">Our story</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
