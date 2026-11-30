import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpDown,
  Filter,
  Grid2X2,
  Heart,
  LayoutList,
  Leaf,
  RotateCcw,
  Search,
  ShoppingCart,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useShop } from "@/components/shop-provider";
import { formatPrice } from "@/lib/commerce";
import { ProductCard, ProductGridSkeleton } from "@/components/store-ui";
import { skinTypes } from "@/data/products";
import type { Product } from "@/data/products";
import { AuthGuardModal } from "@/components/auth-guard-modal";

/* ─── types ─────────────────────────────────────────────────────────── */
type SortKey = "featured" | "popular" | "newest" | "price-low" | "price-high";
type ViewMode = "grid" | "list";

const SORT_LABELS: Record<SortKey, string> = {
  featured: "Featured",
  popular: "Most loved",
  newest: "Newest first",
  "price-low": "Price: low → high",
  "price-high": "Price: high → low",
};

const MAX_PRICE = 2000;

/* ─── small helpers ──────────────────────────────────────────────────── */
function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-border pb-5">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex w-full items-center justify-between py-1 text-xs font-semibold uppercase tracking-widest text-foreground transition-colors hover:text-primary"
      >
        {title}
        <span
          className="text-muted-foreground transition-transform duration-300"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        >
          ▾
        </span>
      </button>
      {open && <div className="mt-3 animate-fade-up">{children}</div>}
    </div>
  );
}

function ActiveChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex animate-scale-in items-center gap-1 rounded-full border border-primary/30 bg-primary/8 px-2.5 py-1 text-[11px] font-medium text-primary">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="ml-0.5 rounded-full p-0.5 transition-colors hover:bg-primary/20"
      >
        <X className="size-2.5" />
      </button>
    </span>
  );
}

/* ─── List product card ──────────────────────────────────────────────── */
function ProductListCard({ product }: { product: Product }) {
  const { wishlist, toggleWishlist, addToCart, currentUser } = useShop();
  const isSaved = wishlist.includes(product.id);
  const image = product.images[0];
  const [authModal, setAuthModal] = useState<"cart" | "wishlist" | null>(null);

  function handleAddToCart() {
    if (!currentUser) { setAuthModal("cart"); return; }
    addToCart(product.id);
    toast.success("Added to your cart", {
      description: product.name,
      action: { label: "View cart", onClick: () => { window.location.href = "/cart"; } },
    });
  }

  function handleWishlist() {
    if (!currentUser) { setAuthModal("wishlist"); return; }
    toggleWishlist(product.id);
    toast.success(isSaved ? "Removed from wishlist" : "Saved to wishlist", { description: product.name });
  }

  return (
    <>
      <AuthGuardModal open={authModal !== null} onClose={() => setAuthModal(null)} action={authModal ?? "cart"} />
      <article className="group flex flex-col sm:flex-row gap-4 sm:gap-5 rounded-2xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg animate-fade-up">
        {/* Image */}
        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          className="relative h-40 w-full sm:h-28 sm:w-24 shrink-0 overflow-hidden rounded-xl bg-secondary"
        >
          {image && (
            <img src={image} alt={product.name} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
          )}
          {product.discount > 0 && (
            <span className="absolute left-1.5 top-1.5 rounded bg-primary px-1.5 py-0.5 text-[9px] font-bold text-primary-foreground">
              -{product.discount}%
            </span>
          )}
        </Link>

        {/* Info */}
        <div className="flex flex-1 flex-col justify-between gap-2 min-w-0">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{product.category}</span>
            <Link to="/product/$slug" params={{ slug: product.slug }}>
              <h3 className="mt-0.5 line-clamp-1 font-display text-xl font-semibold text-foreground transition-colors duration-200 hover:text-primary">
                {product.name}
              </h3>
            </Link>
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{product.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {product.skinType.slice(0, 3).map((t) => (
              <span key={t} className="rounded-full border border-border bg-secondary/60 px-2 py-0.5 text-[10px] text-muted-foreground">{t}</span>
            ))}
          </div>
          {/* Price + actions row on mobile */}
          <div className="flex items-center justify-between gap-2 sm:hidden">
            <div>
              <p className="text-base font-bold text-foreground">{formatPrice(product.price)}</p>
              {product.originalPrice > product.price && (
                <p className="text-xs text-muted-foreground line-through">{formatPrice(product.originalPrice)}</p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
                className="flex size-9 items-center justify-center rounded-full border border-border bg-background transition-all duration-200 hover:scale-110 hover:border-rose/40"
              >
                <Heart className={`size-3.5 transition-all duration-200 ${isSaved ? "fill-current text-rose" : "text-muted-foreground"}`} />
              </button>
              <button
                type="button"
                disabled={product.stock < 1}
                onClick={handleAddToCart}
                className="flex h-9 items-center gap-1.5 rounded-full bg-primary px-3.5 text-[11px] font-semibold text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/25 disabled:opacity-40"
              >
                <ShoppingCart className="size-3" /> Add
              </button>
            </div>
          </div>
        </div>

        {/* Price + actions — desktop only */}
        <div className="hidden sm:flex shrink-0 flex-col items-end justify-between">
          <div className="text-right">
            <p className="text-base font-bold text-foreground">{formatPrice(product.price)}</p>
            {product.originalPrice > product.price && (
              <p className="text-xs text-muted-foreground line-through">{formatPrice(product.originalPrice)}</p>
            )}
            <div className="mt-1 flex items-center justify-end gap-1">
              <Star className="size-3 fill-current text-rose" />
              <span className="text-xs font-medium">{product.rating.toFixed(1)}</span>
              <span className="text-[10px] text-muted-foreground">({product.reviewsCount})</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
              className="flex size-8 items-center justify-center rounded-full border border-border bg-background transition-all duration-200 hover:scale-110 hover:border-rose/40"
            >
              <Heart className={`size-3.5 transition-all duration-200 ${isSaved ? "fill-current text-rose" : "text-muted-foreground"}`} />
            </button>
            <button
              type="button"
              disabled={product.stock < 1}
              onClick={handleAddToCart}
              className="flex h-8 items-center gap-1.5 rounded-full bg-primary px-3.5 text-[11px] font-semibold text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/25 disabled:opacity-40"
            >
              <ShoppingCart className="size-3" /> Add to cart
            </button>
          </div>
        </div>
      </article>
    </>
  );
}

/* ─── Main page ──────────────────────────────────────────────────────── */
export function CatalogPage() {
  const {
    products,
    categories,
    searchTerm,
    setSearchTerm,
    selectedCategory,
    selectCategory,
    hydrated,
  } = useShop();

  const [skinType, setSkinType] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);

  /* ── filtered + sorted products ── */
  const matchingProducts = useMemo(() => {
    const results = products.filter((p) => {
      const q = searchTerm.toLowerCase();
      const matchesQuery =
        !searchTerm ||
        `${p.name} ${p.category} ${p.ingredients.join(" ")} ${p.description}`
          .toLowerCase()
          .includes(q);
      const matchesCategory = !selectedCategory || p.category === selectedCategory;
      const matchesSkin = !skinType || p.skinType.includes(skinType);
      const matchesPrice = p.price >= minPrice && p.price <= maxPrice;
      const matchesStock = !inStockOnly || p.stock > 0;
      const matchesSale = !onSaleOnly || p.discount > 0;
      return matchesQuery && matchesCategory && matchesSkin && matchesPrice && matchesStock && matchesSale;
    });

    return [...results].sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "popular") return b.rating * b.reviewsCount - a.rating * a.reviewsCount;
      if (sort === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, searchTerm, selectedCategory, skinType, minPrice, maxPrice, sort, inStockOnly, onSaleOnly]);

  /* ── active filters list ── */
  const activeFilters = useMemo(() => {
    const chips: { key: string; label: string; remove: () => void }[] = [];
    if (searchTerm) chips.push({ key: "q", label: `"${searchTerm}"`, remove: () => setSearchTerm("") });
    if (selectedCategory) chips.push({ key: "cat", label: selectedCategory, remove: () => selectCategory("") });
    if (skinType) chips.push({ key: "skin", label: skinType, remove: () => setSkinType("") });
    if (minPrice > 0) chips.push({ key: "min", label: `₹${minPrice}+`, remove: () => setMinPrice(0) });
    if (maxPrice < MAX_PRICE) chips.push({ key: "max", label: `up to ₹${maxPrice}`, remove: () => setMaxPrice(MAX_PRICE) });
    if (inStockOnly) chips.push({ key: "stock", label: "In stock", remove: () => setInStockOnly(false) });
    if (onSaleOnly) chips.push({ key: "sale", label: "On sale", remove: () => setOnSaleOnly(false) });
    return chips;
  }, [searchTerm, selectedCategory, skinType, minPrice, maxPrice, inStockOnly, onSaleOnly, setSearchTerm, selectCategory]);

  function clearAll() {
    setSearchTerm("");
    selectCategory("");
    setSkinType("");
    setMinPrice(0);
    setMaxPrice(MAX_PRICE);
    setSort("featured");
    setInStockOnly(false);
    setOnSaleOnly(false);
  }

  /* ── sidebar filter panel (shared between desktop sidebar & mobile drawer) ── */
  const FilterPanel = () => (
    <div className="space-y-5">
      {/* Search */}
      <FilterSection title="Search">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products…"
            className="h-9 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-xs transition-colors focus:border-primary focus:outline-none"
          />
        </div>
      </FilterSection>

      {/* Category */}
      <FilterSection title="Category">
        <div className="grid gap-1.5">
          {["", ...categories].map((cat) => (
            <button
              key={cat || "all"}
              type="button"
              onClick={() => selectCategory(cat)}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs transition-all duration-200 ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                  : "hover:bg-secondary text-foreground"
              }`}
            >
              <span>{cat || "All categories"}</span>
              {selectedCategory === cat && <span className="text-[10px] opacity-80">✓</span>}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Skin type */}
      <FilterSection title="Skin type">
        <div className="flex flex-wrap gap-2">
          {["", ...skinTypes].map((type) => (
            <button
              key={type || "all"}
              type="button"
              onClick={() => setSkinType(type)}
              className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-all duration-200 ${
                skinType === type
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-background hover:border-primary/40 hover:bg-primary/5"
              }`}
            >
              {type || "All types"}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Price range */}
      <FilterSection title="Price range">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="rounded-lg bg-secondary px-2 py-1 tabular-nums">₹{minPrice}</span>
            <span className="text-muted-foreground">to</span>
            <span className="rounded-lg bg-secondary px-2 py-1 tabular-nums">₹{maxPrice}</span>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-muted-foreground">Min</label>
            <input
              type="range"
              min={0}
              max={MAX_PRICE}
              step={50}
              value={minPrice}
              onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice - 50))}
              className="w-full accent-primary"
            />
            <label className="text-[10px] text-muted-foreground">Max</label>
            <input
              type="range"
              min={0}
              max={MAX_PRICE}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice + 50))}
              className="w-full accent-primary"
            />
          </div>
        </div>
      </FilterSection>

      {/* Availability */}
      <FilterSection title="Availability">
        <div className="space-y-2">
          {[
            { label: "In stock only", value: inStockOnly, set: setInStockOnly },
            { label: "On sale", value: onSaleOnly, set: setOnSaleOnly },
          ].map(({ label, value, set }) => (
            <label
              key={label}
              className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-secondary"
            >
              <span
                onClick={() => set(!value)}
                className={`flex size-4 items-center justify-center rounded border transition-all duration-200 ${
                  value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"
                }`}
              >
                {value && <span className="text-[9px] font-bold leading-none">✓</span>}
              </span>
              <span className="select-none">{label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Reset */}
      {activeFilters.length > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-xs font-medium text-muted-foreground transition-all duration-200 hover:border-rose/40 hover:bg-rose/5 hover:text-rose"
        >
          <RotateCcw className="size-3.5" /> Reset all filters
        </button>
      )}
    </div>
  );

  /* ── loading skeleton ── */
  if (!hydrated) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b border-border bg-secondary/30 py-12">
          <div className="store-container">
            <div className="h-4 w-32 rounded bg-secondary/80 animate-pulse" />
            <div className="mt-3 h-8 w-64 rounded bg-secondary/80 animate-pulse" />
            <div className="mt-3 h-4 w-96 max-w-full rounded bg-secondary/80 animate-pulse" />
          </div>
        </div>
        <div className="store-container py-8">
          <ProductGridSkeleton count={8} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ── Page header banner ── */}
      <div className="relative overflow-hidden border-b border-border bg-gradient-to-br from-secondary via-background to-blush/40 py-12">
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-sage/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 left-10 size-48 rounded-full bg-blush/40 blur-2xl" />
        <div className="store-container relative">
          <span className="eyebrow">
            <Leaf className="size-3.5" />The GlowNest shelf
          </span>
          <h1 className="store-heading mt-3 animate-fade-up">Shop all skincare</h1>
          <p className="mt-3 max-w-xl animate-fade-up text-sm leading-6 text-muted-foreground" style={{ animationDelay: "80ms" }}>
            Gentle essentials for cleansing, replenishing, and finding your own kind of glow.
          </p>
          {/* Category quick-links */}
          <div className="mt-6 flex animate-fade-up flex-wrap gap-2" style={{ animationDelay: "140ms" }}>
            {["", ...categories].map((cat) => (
              <button
                key={cat || "all"}
                type="button"
                onClick={() => selectCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border bg-background/80 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {cat || "All"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="store-container py-8">
        {/* ── Active filter chips (horizontally scrollable on mobile) ── */}
        {activeFilters.length > 0 && (
          <div className="mb-5 flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
            <span className="text-xs font-medium text-muted-foreground shrink-0">Active filters:</span>
            {activeFilters.map((f) => (
              <ActiveChip key={f.key} label={f.label} onRemove={f.remove} />
            ))}
            <button
              type="button"
              onClick={clearAll}
              className="text-[11px] text-muted-foreground underline-offset-2 hover:text-rose hover:underline shrink-0"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="flex gap-8">
          {/* ── Desktop sidebar ── */}
          <aside className="hidden w-56 shrink-0 lg:block">
            <div className="sticky top-24 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                <Filter className="size-3.5" /> Filters
              </p>
              <FilterPanel />
            </div>
          </aside>

          {/* ── Main content ── */}
          <div className="min-w-0 flex-1">
            {/* Toolbar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {/* Mobile filter toggle */}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-medium transition-all duration-200 hover:border-primary/40 hover:shadow-sm lg:hidden"
                >
                  <Filter className="size-3.5 text-primary" />
                  Filters
                  {activeFilters.length > 0 && (
                    <span className="flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                      {activeFilters.length}
                    </span>
                  )}
                </button>
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">{matchingProducts.length}</span>
                  {" "}
                  {matchingProducts.length === 1 ? "essential" : "essentials"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Sort */}
                <div className="relative">
                  <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                    className="h-9 max-w-[160px] appearance-none rounded-xl border border-border bg-card pl-8 pr-8 text-xs font-medium text-foreground transition-colors focus:border-primary focus:outline-none hover:border-primary/40 cursor-pointer"
                  >
                    {Object.entries(SORT_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>

                {/* View toggle */}
                <div className="hidden items-center gap-1 rounded-xl border border-border bg-card p-1 sm:flex">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    className={`rounded-lg p-1.5 transition-all duration-200 ${
                      viewMode === "grid" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Grid2X2 className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    className={`rounded-lg p-1.5 transition-all duration-200 ${
                      viewMode === "list" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <LayoutList className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* ── Products ── */}
            {matchingProducts.length === 0 ? (
              <EmptyShelf onReset={clearAll} />
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:gap-y-10">
                {matchingProducts.map((product, i) => (
                  <div key={product.id} style={{ animationDelay: `${i * 55}ms` }}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {matchingProducts.map((product, i) => (
                  <div key={product.id} style={{ animationDelay: `${i * 40}ms` }}>
                    <ProductListCard product={product} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Mobile filter drawer ── */}
      {mobileFiltersOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileFiltersOpen(false)}
          />
          {/* Drawer */}
          <div className="fixed bottom-0 left-0 right-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-border bg-background p-6 shadow-2xl animate-fade-up">
            <div className="mb-5 flex items-center justify-between">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Filter className="size-4 text-primary" /> Filters
                {activeFilters.length > 0 && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                    {activeFilters.length}
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex size-8 items-center justify-center rounded-full border border-border transition-colors hover:bg-secondary"
              >
                <X className="size-4" />
              </button>
            </div>
            <FilterPanel />
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-5 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:opacity-90"
            >
              Show {matchingProducts.length} results
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ─── Grid card (richer version of ProductCard inline) ───────────────── */
function GridCard({ product }: { product: Product }) {
  const { wishlist, toggleWishlist, addToCart, currentUser } = useShop();
  const isSaved = wishlist.includes(product.id);
  const image = product.images[0];
  const [authModal, setAuthModal] = useState<"cart" | "wishlist" | null>(null);

  function handleAddToCart() {
    if (!currentUser) { setAuthModal("cart"); return; }
    addToCart(product.id);
    toast.success("Added to your cart", {
      description: product.name,
      action: { label: "View cart", onClick: () => { window.location.href = "/cart"; } },
    });
  }

  function handleWishlist() {
    if (!currentUser) { setAuthModal("wishlist"); return; }
    toggleWishlist(product.id);
    toast.success(isSaved ? "Removed from wishlist" : "Saved to wishlist", { description: product.name });
  }

  return (
    <>
      <AuthGuardModal open={authModal !== null} onClose={() => setAuthModal(null)} action={authModal ?? "cart"} />
      <article className="group relative animate-fade-up">
        {/* Image container */}
        <div className="product-photo relative overflow-hidden rounded-2xl bg-secondary">
          <Link to="/product/$slug" params={{ slug: product.slug }} aria-label={`View ${product.name}`}>
            {image && (
              <img src={image} alt={product.name} className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.07]" loading="lazy" />
            )}
            <div className="absolute inset-0 bg-primary/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </Link>

          {/* Badges */}
          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {product.discount > 0 && (
              <span className="rounded-full bg-rose px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">-{product.discount}%</span>
            )}
            {product.bestSeller && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground shadow-sm">Best seller</span>
            )}
            {product.stock === 0 && (
              <span className="rounded-full bg-foreground/70 px-2 py-0.5 text-[10px] font-bold text-background shadow-sm">Sold out</span>
            )}
          </div>

          {/* Wishlist */}
          <button
            type="button"
            aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
            onClick={handleWishlist}
            className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full border border-border bg-background/90 shadow-sm transition-all duration-200 hover:scale-110 hover:border-rose/40 hover:bg-background"
          >
            <Heart className={`size-3.5 transition-all duration-200 ${isSaved ? "fill-current text-rose" : "text-muted-foreground"}`} />
          </button>

          {/* Add to cart — slides up on hover */}
          <button
            type="button"
            disabled={product.stock < 1}
            onClick={handleAddToCart}
            className="absolute inset-x-3 bottom-3 flex translate-y-3 items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-semibold text-primary-foreground opacity-0 shadow-lg shadow-primary/25 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingCart className="size-3.5" />
            {product.stock < 1 ? "Sold out" : "Add to cart"}
          </button>
        </div>

        {/* Details */}
        <div className="mt-3 px-0.5">
          <div className="flex items-start justify-between gap-2">
            <Link to="/product/$slug" params={{ slug: product.slug }} className="min-w-0 flex-1">
              <span className="block text-[10px] uppercase tracking-widest text-muted-foreground">{product.category}</span>
              <span className="mt-0.5 block truncate text-sm font-semibold transition-colors duration-200 group-hover:text-primary">{product.name}</span>
            </Link>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {product.skinType.slice(0, 2).map((t) => (
              <span key={t} className="rounded-full bg-secondary px-2 py-0.5 text-[9px] font-medium text-muted-foreground">{t}</span>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-bold text-foreground transition-colors duration-200 group-hover:text-primary">{formatPrice(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="text-xs text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Star className="size-3 fill-current text-rose" />
              <span className="text-xs font-medium tabular-nums">{product.rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </article>
    </>
  );
}

/* ─── Empty state ────────────────────────────────────────────────────── */
function EmptyShelf({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex min-h-96 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-secondary/30 px-6 py-16 text-center animate-scale-in">
      <div className="flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
        <Sparkles className="size-7" />
      </div>
      <h2 className="mt-5 font-display text-3xl text-foreground">Nothing on this shelf</h2>
      <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
        Try a different search or loosen the filters to explore the full GlowNest collection.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
      >
        <RotateCcw className="size-4" /> Reset filters
      </button>
      <Link
        to="/shop"
        className="mt-3 text-xs text-muted-foreground underline-offset-2 hover:text-primary hover:underline"
      >
        Browse everything
      </Link>
    </div>
  );
}
