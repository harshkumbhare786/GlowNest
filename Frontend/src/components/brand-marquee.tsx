import { memo } from "react";
import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

type Brand = {
  id: string;
  name: string;
  category: string;
  tagline: string;
  filterParam?: string;
  logo: React.ReactNode;
};

/* ═══════════════════════════════════════════════════════════════════
   PREMIUM VECTOR BRAND LOGOS
   Crafted with authentic brand typography, proper aspect ratios,
   and luxury aesthetics suitable for GlowNest's warm palette.
═══════════════════════════════════════════════════════════════════ */
const BRANDS: Brand[] = [
  {
    id: "nykaa",
    name: "Nykaa",
    category: "Cosmetics & Beauty",
    tagline: "Your Beauty, Our Passion",
    filterParam: "Nykaa",
    logo: (
      <svg viewBox="0 0 130 36" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-6 sm:h-7 w-auto">
        <text
          x="65"
          y="25"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="22"
          letterSpacing="0.16em"
          fill="currentColor"
          className="transition-colors group-hover:fill-[#FC2779]"
        >
          NYKAA
        </text>
        <circle cx="118" cy="11" r="2.5" fill="#FC2779" />
      </svg>
    ),
  },
  {
    id: "loreal",
    name: "L'Oréal Paris",
    category: "French Luxury Beauty",
    tagline: "Because You're Worth It",
    filterParam: "L'Oreal",
    logo: (
      <svg viewBox="0 0 150 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 sm:h-8 w-auto">
        <text
          x="75"
          y="21"
          textAnchor="middle"
          fontFamily="'Cinzel', 'Didot', 'Bodoni MT', Georgia, serif"
          fontWeight="700"
          fontSize="17"
          letterSpacing="0.22em"
          fill="currentColor"
        >
          L'ORÉAL
        </text>
        <text
          x="75"
          y="34"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontWeight="500"
          fontSize="7"
          letterSpacing="0.45em"
          fill="currentColor"
          opacity="0.8"
        >
          PARIS
        </text>
      </svg>
    ),
  },
  {
    id: "maybelline",
    name: "Maybelline New York",
    category: "Color Cosmetics",
    tagline: "Maybe She's Born With It",
    filterParam: "Maybelline",
    logo: (
      <svg viewBox="0 0 160 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 sm:h-8 w-auto">
        <text
          x="80"
          y="21"
          textAnchor="middle"
          fontFamily="Impact, 'Arial Black', sans-serif"
          fontWeight="900"
          fontSize="17"
          letterSpacing="0.1em"
          fill="currentColor"
          transform="scale(1, 0.95)"
        >
          MAYBELLINE
        </text>
        <text
          x="80"
          y="34"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontWeight="700"
          fontSize="7.5"
          letterSpacing="0.32em"
          fill="currentColor"
          opacity="0.75"
        >
          NEW YORK
        </text>
      </svg>
    ),
  },
  {
    id: "lakme",
    name: "Lakmé",
    category: "Indian Premier Runway",
    tagline: "Reinvent Your Everyday",
    filterParam: "Lakme",
    logo: (
      <svg viewBox="0 0 130 36" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-6 sm:h-7 w-auto">
        <text
          x="65"
          y="24"
          textAnchor="middle"
          fontFamily="'Didot', 'Bodoni MT', serif"
          fontWeight="600"
          fontSize="21"
          letterSpacing="0.28em"
          fill="currentColor"
        >
          LAKMÉ
        </text>
        <line x1="28" y1="31" x2="102" y2="31" stroke="currentColor" strokeWidth="0.8" opacity="0.3" />
      </svg>
    ),
  },
  {
    id: "mac",
    name: "M·A·C Cosmetics",
    category: "Professional Artistry",
    tagline: "All Ages, All Races, All Genders",
    filterParam: "MAC",
    logo: (
      <svg viewBox="0 0 130 38" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-6 sm:h-7 w-auto">
        <text
          x="65"
          y="26"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="800"
          fontSize="22"
          letterSpacing="0.25em"
          fill="currentColor"
        >
          M·A·C
        </text>
      </svg>
    ),
  },
  {
    id: "huda",
    name: "Huda Beauty",
    category: "Prestige Glamour",
    tagline: "Empowering Beauty Lovers",
    filterParam: "Huda",
    logo: (
      <svg viewBox="0 0 155 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 sm:h-8 w-auto">
        <text
          x="77"
          y="22"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="800"
          fontSize="17"
          letterSpacing="0.24em"
          fill="currentColor"
        >
          HUDA
        </text>
        <text
          x="77"
          y="35"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="500"
          fontSize="9.5"
          letterSpacing="0.32em"
          fill="currentColor"
          opacity="0.85"
        >
          BEAUTY
        </text>
      </svg>
    ),
  },
  {
    id: "mamaearth",
    name: "Mamaearth",
    category: "Natural & Toxin-Free",
    tagline: "Goodness Inside",
    filterParam: "Mamaearth",
    logo: (
      <svg viewBox="0 0 150 38" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 sm:h-8 w-auto">
        <g transform="translate(15, 0)">
          <text
            x="55"
            y="25"
            textAnchor="middle"
            fontFamily="'Quicksand', system-ui, sans-serif"
            fontWeight="700"
            fontSize="18.5"
            letterSpacing="-0.02em"
            fill="currentColor"
          >
            mamaearth
          </text>
          {/* Botanical leaf detail */}
          <path
            d="M98 9 C104 9 108 12 108 17 C104 17 99 15 98 9 Z"
            fill="#2BB673"
            className="transition-colors group-hover:scale-110"
          />
        </g>
      </svg>
    ),
  },
  {
    id: "theordinary",
    name: "The Ordinary",
    category: "Active Formulations",
    tagline: "Clinical Formulations with Integrity",
    filterParam: "The Ordinary",
    logo: (
      <svg viewBox="0 0 160 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 sm:h-8 w-auto">
        <text
          x="80"
          y="21"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="700"
          fontSize="16.5"
          letterSpacing="0.02em"
          fill="currentColor"
        >
          The Ordinary.
        </text>
        <text
          x="80"
          y="34"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontWeight="400"
          fontSize="6.5"
          letterSpacing="0.12em"
          fill="currentColor"
          opacity="0.7"
        >
          Clinical Formulations with Integrity.
        </text>
      </svg>
    ),
  },
  {
    id: "minimalist",
    name: "Minimalist",
    category: "Science-Backed Skincare",
    tagline: "Hide Nothing",
    filterParam: "Minimalist",
    logo: (
      <svg viewBox="0 0 145 38" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-6 sm:h-7 w-auto">
        <text
          x="72"
          y="25"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="600"
          fontSize="17.5"
          letterSpacing="0.14em"
          fill="currentColor"
        >
          [ Minimalist ]
        </text>
      </svg>
    ),
  },
  {
    id: "plum",
    name: "Plum Goodness",
    category: "100% Vegan & Clean",
    tagline: "Be Good",
    filterParam: "Plum",
    logo: (
      <svg viewBox="0 0 130 38" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-6 sm:h-7 w-auto">
        <circle cx="34" cy="22" r="4.5" fill="#5F255F" className="transition-transform group-hover:scale-125" />
        <text
          x="74"
          y="26"
          textAnchor="middle"
          fontFamily="'Comfortaa', system-ui, sans-serif"
          fontWeight="700"
          fontSize="21"
          letterSpacing="-0.03em"
          fill="currentColor"
        >
          plum
        </text>
      </svg>
    ),
  },
  {
    id: "neutrogena",
    name: "Neutrogena",
    category: "Dermatologist Recommended",
    tagline: "Healthy Skin First",
    filterParam: "Neutrogena",
    logo: (
      <svg viewBox="0 0 155 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 sm:h-8 w-auto">
        <text
          x="77"
          y="22"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="700"
          fontSize="18"
          letterSpacing="0.04em"
          fill="currentColor"
        >
          Neutrogena
        </text>
        <text
          x="77"
          y="34"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontWeight="600"
          fontSize="6"
          letterSpacing="0.18em"
          fill="currentColor"
          opacity="0.65"
        >
          DERMATOLOGIST RECOMMENDED
        </text>
      </svg>
    ),
  },
  {
    id: "cetaphil",
    name: "Cetaphil",
    category: "Sensitive Skin Experts",
    tagline: "Gentle Power for Skin",
    filterParam: "Cetaphil",
    logo: (
      <svg viewBox="0 0 145 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 sm:h-8 w-auto">
        {/* Subtle branded capsule outline */}
        <rect
          x="8"
          y="4"
          width="128"
          height="32"
          rx="16"
          stroke="#0066B2"
          strokeWidth="1.6"
          fill="#0066B2"
          fillOpacity="0.07"
          className="transition-colors group-hover:fill-opacity-15"
        />
        <text
          x="72"
          y="25"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="700"
          fontSize="15.5"
          letterSpacing="0.02em"
          fill="#0066B2"
        >
          Cetaphil
        </text>
      </svg>
    ),
  },
  {
    id: "dotandkey",
    name: "Dot & Key",
    category: "Formulation Skincare",
    tagline: "Care for Every Concern",
    filterParam: "Dot & Key",
    logo: (
      <svg viewBox="0 0 150 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 sm:h-8 w-auto">
        <text
          x="75"
          y="20"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="800"
          fontSize="14.5"
          letterSpacing="0.22em"
          fill="currentColor"
        >
          DOT & KEY
        </text>
        <text
          x="75"
          y="33"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontWeight="500"
          fontSize="7"
          letterSpacing="0.38em"
          fill="currentColor"
          opacity="0.75"
        >
          SKINCARE
        </text>
      </svg>
    ),
  },
  {
    id: "garnier",
    name: "Garnier",
    category: "Green Beauty Pioneers",
    tagline: "By Garnier, Naturally",
    filterParam: "Garnier",
    logo: (
      <svg viewBox="0 0 145 38" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 sm:h-8 w-auto">
        <g transform="translate(10, 0)">
          <circle cx="15" cy="19" r="10" fill="#2E7D32" fillOpacity="0.12" />
          <path
            d="M15 11 C20 11 22 15 21 21 C17 21 13 18 15 11 Z"
            fill="#2E7D32"
            className="transition-transform group-hover:scale-110"
          />
          <text
            x="72"
            y="25"
            textAnchor="middle"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="800"
            fontSize="17.5"
            letterSpacing="0.12em"
            fill="currentColor"
          >
            GARNIER
          </text>
        </g>
      </svg>
    ),
  },
  {
    id: "nivea",
    name: "NIVEA",
    category: "Centuries of Gentle Care",
    tagline: "Care for Skin, Care for People",
    filterParam: "NIVEA",
    logo: (
      <svg viewBox="0 0 135 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 sm:h-8 w-auto">
        <rect
          x="12"
          y="5"
          width="111"
          height="30"
          rx="6"
          fill="#003282"
          className="transition-transform group-hover:scale-[1.02]"
        />
        <text
          x="67.5"
          y="26"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="17"
          letterSpacing="0.14em"
          fill="#FFFFFF"
        >
          NIVEA
        </text>
      </svg>
    ),
  },
];

function BrandItem({ brand }: { brand: Brand }) {
  return (
    <Link
      to="/shop"
      className="group relative flex items-center justify-center rounded-2xl border border-[var(--warm-charcoal)]/8 bg-white/75 px-7 py-4.5 shadow-[0_2px_12px_rgba(68,53,47,0.04)] backdrop-blur-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#D9B8AD]/70 hover:bg-white hover:shadow-[0_12px_28px_rgba(68,53,47,0.1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 shrink-0"
      aria-label={`Shop ${brand.name} collection`}
    >
      <div className="flex flex-col items-center justify-center">
        <div className="text-[#3E3430] transition-transform duration-300 group-hover:scale-105 group-hover:text-[#254C3A]">
          {brand.logo}
        </div>
      </div>

      {/* Subtle brand tooltip pill appearing on hover */}
      <span className="pointer-events-none absolute -bottom-2 translate-y-full opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:-translate-y-0.5 rounded-full bg-[#254C3A] px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-white shadow-md z-20 whitespace-nowrap">
        {brand.category}
      </span>
    </Link>
  );
}

export const BrandMarquee = memo(function BrandMarquee() {
  return (
    <section
      aria-label="Featured Beauty and Skincare Brands"
      className="relative overflow-hidden border-y border-[#EADBCE]/70 bg-gradient-to-b from-[#FAF7F2] via-[#F6EFE6]/60 to-[#FAF7F2] py-14 sm:py-20 select-none"
    >
      {/* Background ambient luxury lighting glow */}
      <div
        className="pointer-events-none absolute -left-20 top-1/2 size-96 -translate-y-1/2 rounded-full bg-[#D9B8AD]/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 top-1/2 size-96 -translate-y-1/2 rounded-full bg-[#5B8C72]/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Editorial Header */}
      <div className="store-container relative mb-10 sm:mb-12 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D9B8AD]/45 bg-white/70 px-4 py-1 text-[11px] font-semibold tracking-wider uppercase text-[#735D54] shadow-xs backdrop-blur-xs">
          <Sparkles className="size-3.5 text-[#D9B8AD]" />
          <span>Curated Beauty Houses</span>
        </div>

        <h2 className="mt-3 font-display text-2xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[#292522]">
          Discover Your <span className="italic font-normal text-[#755C52]">Favourite Brands</span>
        </h2>

        <p className="mx-auto mt-2 max-w-xl text-xs sm:text-sm text-[#665B54]">
          Authentic formulations and award-winning cosmetics from the world&apos;s most loved skincare and makeup creators.
        </p>
      </div>

      {/* ── Marquee Container with Luxury Fade Gradients ── */}
      <div className="group relative w-full overflow-hidden">
        {/* Left Fade Gradient Mask */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 sm:w-44 bg-gradient-to-r from-[#FAF7F2] via-[#FAF7F2]/90 to-transparent"
          aria-hidden="true"
        />

        {/* Right Fade Gradient Mask */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 sm:w-44 bg-gradient-to-l from-[#FAF7F2] via-[#FAF7F2]/90 to-transparent"
          aria-hidden="true"
        />

        {/* Scrolling Track: 2 identical tracks scrolling seamlessly */}
        <div className="flex w-max">
          {/* Track 1 */}
          <div className="flex shrink-0 animate-brand-marquee items-center gap-6 sm:gap-9 pr-6 sm:pr-9 group-hover:[animation-play-state:paused]">
            {BRANDS.map((brand) => (
              <BrandItem key={`brand-1-${brand.id}`} brand={brand} />
            ))}
          </div>

          {/* Track 2 (Duplicate for seamless continuous loop) */}
          <div
            className="flex shrink-0 animate-brand-marquee items-center gap-6 sm:gap-9 pr-6 sm:pr-9 group-hover:[animation-play-state:paused]"
            aria-hidden="true"
          >
            {BRANDS.map((brand) => (
              <BrandItem key={`brand-2-${brand.id}`} brand={brand} />
            ))}
          </div>
        </div>
      </div>

      {/* Subtle Bottom Trust Accents */}
      <div className="store-container mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-[11px] font-medium tracking-wide uppercase text-[#857770]">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-[#5B8C72]" /> 100% Authentic Products
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-[#5B8C72]" /> Direct Brand Sourcing
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-[#5B8C72]" /> Dermatologically Tested
        </span>
      </div>
    </section>
  );
});
