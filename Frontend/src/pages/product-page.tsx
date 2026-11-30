import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Heart,
  Leaf,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useShop } from "@/components/shop-provider";
import { EmptyState, ProductGrid, QuantityStepper, SectionHeading } from "@/components/store-ui";
import { AuthGuardModal } from "@/components/auth-guard-modal";
import { formatPrice } from "@/lib/commerce";
import { fallbackImage } from "@/data/products";

export function ProductPage({ slug }: { slug: string }) {
  const { products, wishlist, toggleWishlist, addToCart, viewProduct, reviews, addReview: saveReview, currentUser } = useShop();
  const navigate = useNavigate();
  const product = products.find((item) => item.slug === slug);

  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [openAccordion, setOpenAccordion] = useState<string | null>("benefits");

  const [reviewName, setReviewName] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [authModal, setAuthModal] = useState<"cart" | "checkout" | "wishlist" | null>(null);

  const viewedProduct = useRef<string | null>(null);
  const isSaved = product ? wishlist.includes(product.id) : false;
  const productReviews = product ? reviews.filter((review) => review.productId === product.id) : [];

  useEffect(() => {
    if (product && viewedProduct.current !== product.id) {
      viewedProduct.current = product.id;
      viewProduct(product.id);
    }
  }, [product, viewProduct]);

  if (!product) {
    return (
      <div className="store-container py-16">
        <EmptyState
          icon={<ArrowLeft />}
          title="We couldn't find that one"
          copy="This product may have found a new home. Browse the shelf for more."
          action={
            <Button asChild className="rounded-full px-6">
              <Link to="/shop">Back to the shelf</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const cleanImages = (product.images || []).filter(Boolean);
  const galleryImages = cleanImages.length > 0 ? cleanImages : [fallbackImage];
  const activeImage = galleryImages[activeImageIndex] ?? galleryImages[0] ?? fallbackImage;

  const relatedProducts = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  }

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!product || !reviewName.trim() || !reviewNote.trim()) return;
    saveReview({
      productId: product.id,
      name: reviewName.trim(),
      rating: reviewRating,
      note: reviewNote.trim(),
    });
    setReviewName("");
    setReviewNote("");
    toast.success("Thank you for sharing your thoughts!", {
      description: "Your review has been added to this ritual.",
    });
  }

  function handleAddToCart() {
    if (!product) return;
    if (!currentUser) { setAuthModal("cart"); return; }
    addToCart(product.id, quantity);
    toast.success("Added to your cart", {
      description: `${quantity}x ${product.name}`,
      action: { label: "View cart", onClick: () => { window.location.href = "/cart"; } },
    });
  }

  function handleBuyNow() {
    if (!product) return;
    if (!currentUser) { setAuthModal("checkout"); return; }
    addToCart(product.id, quantity);
    void navigate({ to: "/checkout" });
  }

  function handleWishlist() {
    if (!product) return;
    if (!currentUser) { setAuthModal("wishlist"); return; }
    toggleWishlist(product.id);
    toast.success(isSaved ? "Removed from your wishlist" : "Saved to your wishlist", {
      description: product.name,
    });
  }

  return (
    <div className="store-container py-8 md:py-14 animate-fade-in pb-28 sm:pb-14">
      <AuthGuardModal
        open={authModal !== null}
        onClose={() => setAuthModal(null)}
        action={authModal ?? "cart"}
      />

      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link to="/" className="hover-underline hover:text-primary transition-colors duration-200">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover-underline hover:text-primary transition-colors duration-200">Shop</Link>
        <span>/</span>
        <span className="text-foreground/70">{product.category}</span>
        <span>/</span>
        <span className="text-foreground font-medium truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Product Detail Grid */}
      <div className="grid gap-6 sm:gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
        {/* ── Left Column: Interactive Image Gallery with Zoom ── */}
        <div className="flex flex-col-reverse gap-3 sm:gap-4 sm:flex-row">
          {/* Thumbnails (horizontal scroll on mobile, vertical stack on desktop) */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide sm:flex-col sm:w-16 sm:pb-0 shrink-0">
            {galleryImages.map((img, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setActiveImageIndex(index)}
                className={`relative aspect-square w-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-200 sm:w-16 ${
                  activeImageIndex === index
                    ? "border-primary shadow-md scale-105"
                    : "border-border hover:border-primary/50 opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={img}
                  alt={`Thumbnail ${index + 1}`}
                  className="size-full object-cover"
                />
              </button>
            ))}
          </div>

          {/* Main Zoomable Image */}
          <div
            className="group relative aspect-[4/5] flex-1 overflow-hidden rounded-2xl bg-secondary shadow-lg cursor-crosshair select-none"
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}
          >
            <img
              src={activeImage}
              alt={product.name}
              className={`size-full object-cover transition-transform duration-200 ${
                isZoomed ? "scale-150" : "scale-100"
              }`}
              style={
                isZoomed
                  ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` }
                  : undefined
              }
            />

            {/* Navigation arrows for multiple photos */}
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : galleryImages.length - 1));
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex size-9 items-center justify-center rounded-full bg-background/85 text-foreground shadow-md backdrop-blur-xs transition-all hover:scale-110 hover:bg-background"
                >
                  <ChevronLeft className="size-4.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIndex((prev) => (prev < galleryImages.length - 1 ? prev + 1 : 0));
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex size-9 items-center justify-center rounded-full bg-background/85 text-foreground shadow-md backdrop-blur-xs transition-all hover:scale-110 hover:bg-background"
                >
                  <ChevronRight className="size-4.5" />
                </button>
                {/* Photo counter */}
                <div className="absolute bottom-4 right-4 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs pointer-events-none">
                  {activeImageIndex + 1} / {galleryImages.length}
                </div>
              </>
            )}

            {/* Badges */}
            <div className="absolute left-4 top-4 flex flex-col gap-1.5 pointer-events-none">
              {product.discount > 0 && (
                <span className="badge-pill bg-rose text-white shadow-md">
                  -{product.discount}% OFF
                </span>
              )}
              {product.bestSeller && (
                <span className="badge-pill bg-primary text-primary-foreground shadow-md">
                  Best seller
                </span>
              )}
            </div>

            {/* Hover hint */}
            <div className="absolute bottom-3 right-3 rounded-full bg-background/80 px-3 py-1 text-[10px] font-medium text-foreground/80 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
              Hover to zoom
            </div>
          </div>
        </div>

        {/* ── Right Column: Product Info & Actions ── */}
        <div className="flex flex-col justify-between lg:sticky lg:top-28 lg:self-start">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="eyebrow">
                <Sparkles className="size-3.5" />
                {product.category}
              </span>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                product.stock > 0 ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
              }`}>
                {product.stock > 0 ? "In Stock" : "Sold Out"}
              </span>
            </div>

            <h1 className="mt-2 sm:mt-3 font-display text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight text-foreground">
              {product.name}
            </h1>

            {/* Rating & Reviews */}
            <div className="mt-2.5 sm:mt-3 flex flex-wrap items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5 text-rose">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className={`size-3.5 ${i < Math.floor(product.rating) ? "fill-current" : ""}`} />
                  ))}
                </div>
                <span className="font-bold text-foreground">{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">{product.reviewsCount + productReviews.length} customer notes</span>
            </div>

            {/* Price */}
            <div className="mt-4 sm:mt-5 flex items-baseline gap-2 sm:gap-3">
              <span className="text-2xl sm:text-3xl font-bold text-foreground">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-base sm:text-lg text-muted-foreground line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              {product.discount > 0 && (
                <span className="rounded-full bg-rose/10 px-2.5 py-0.5 text-xs font-bold text-rose">
                  Save {product.discount}%
                </span>
              )}
            </div>

            {/* Description */}
            <p className="mt-3.5 sm:mt-4 text-sm leading-6 sm:leading-7 text-muted-foreground">
              {product.description}
            </p>

            {/* Skin type compatibility */}
            <div className="mt-4 sm:mt-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Best suited for:
              </span>
              <div className="mt-2 flex flex-wrap gap-1.5 sm:gap-2">
                {product.skinType.map((type) => (
                  <span
                    key={type}
                    className="rounded-full border border-border bg-secondary/50 px-2.5 sm:px-3 py-0.5 sm:py-1 text-xs font-medium text-foreground transition-all duration-200 hover:border-primary hover:bg-primary/5"
                  >
                    {type} skin
                  </span>
                ))}
              </div>
            </div>

            {/* Quantity & Cart Actions */}
            <div className="mt-5 sm:mt-6 space-y-2.5 sm:space-y-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <QuantityStepper
                  value={quantity}
                  onChange={setQuantity}
                  max={product.stock}
                />
                <Button
                  type="button"
                  size="lg"
                  disabled={product.stock < 1}
                  onClick={handleAddToCart}
                  className="flex-1 gap-2 rounded-xl sm:rounded-2xl shadow-xl shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl"
                >
                  <ShoppingCart className="size-4" /> Add to cart
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
                  onClick={handleWishlist}
                  className="size-11 sm:size-12 rounded-xl sm:rounded-2xl border-border transition-all duration-200 hover:scale-105"
                >
                  <Heart className={`size-4.5 sm:size-5 transition-colors ${isSaved ? "fill-rose text-rose" : ""}`} />
                </Button>
              </div>

              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={product.stock < 1}
                onClick={handleBuyNow}
                className="w-full gap-2 rounded-xl sm:rounded-2xl border-primary/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/5 hover:border-primary"
              >
                Buy now with express checkout <ArrowRight className="size-4" />
              </Button>
            </div>

            {/* Trust highlights */}
            <div className="mt-5 sm:mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 border-y border-border py-3 sm:py-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <Truck className="size-4 text-primary shrink-0" />
                Complimentary delivery over ₹1,499
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary shrink-0" />
                Dermatologically tested formulas
              </span>
              <span className="flex items-center gap-2">
                <Leaf className="size-4 text-primary shrink-0" />
                Clean & cruelty-free
              </span>
              <span className="flex items-center gap-2">
                <RotateCcw className="size-4 text-primary shrink-0" />
                7-day easy returns
              </span>
            </div>

            {/* Accordion Sections: Benefits, Ingredients, Ritual */}
            <div className="mt-4 sm:mt-5 divide-y divide-border">
              {/* Benefits */}
              <div className="py-2.5 sm:py-3">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === "benefits" ? null : "benefits")}
                  className="flex w-full items-center justify-between text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="size-4 text-primary" /> Key Benefits
                  </span>
                  <ChevronDown className={`size-4 transition-transform duration-200 ${openAccordion === "benefits" ? "rotate-180" : ""}`} />
                </button>
                {openAccordion === "benefits" && (
                  <ul className="mt-2.5 sm:mt-3 space-y-1.5 sm:space-y-2 text-xs leading-5 sm:leading-6 text-muted-foreground animate-fade-up">
                    {product.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span className="text-primary font-bold">✓</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Ingredients */}
              <div className="py-2.5 sm:py-3">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === "ingredients" ? null : "ingredients")}
                  className="flex w-full items-center justify-between text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
                >
                  <span className="flex items-center gap-2">
                    <Droplets className="size-4 text-primary" /> Ingredients
                  </span>
                  <ChevronDown className={`size-4 transition-transform duration-200 ${openAccordion === "ingredients" ? "rotate-180" : ""}`} />
                </button>
                {openAccordion === "ingredients" && (
                  <div className="mt-2.5 sm:mt-3 text-xs leading-5 sm:leading-6 text-muted-foreground animate-fade-up">
                    <p className="font-medium text-foreground/80 mb-1">Key active ingredients:</p>
                    <p>{product.ingredients.join(" · ")}</p>
                    <p className="mt-2 text-[11px] text-muted-foreground/80">
                      Formulated without parabens, sulfates, artificial fragrances, or drying alcohols.
                    </p>
                  </div>
                )}
              </div>

              {/* How to use */}
              <div className="py-2.5 sm:py-3">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === "usage" ? null : "usage")}
                  className="flex w-full items-center justify-between text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
                >
                  <span className="flex items-center gap-2">
                    <Leaf className="size-4 text-primary" /> How to Use
                  </span>
                  <ChevronDown className={`size-4 transition-transform duration-200 ${openAccordion === "usage" ? "rotate-180" : ""}`} />
                </button>
                {openAccordion === "usage" && (
                  <div className="mt-2.5 sm:mt-3 space-y-1.5 sm:space-y-2 text-xs leading-5 sm:leading-6 text-muted-foreground animate-fade-up">
                    <p>1. Cleanse skin thoroughly and pat gently with a soft towel.</p>
                    <p>2. Dispense 2-3 drops or a coin-sized amount into your palms.</p>
                    <p>3. Gently press and smooth into face and neck using upward strokes.</p>
                    <p>4. Follow with your favorite GlowNest moisturiser or SPF for daytime.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Customer Reviews Section ── */}
      <section className="mt-12 sm:mt-16 border-t border-border pt-10 sm:pt-12">
        <SectionHeading
          eyebrow="Community love"
          title="Notes from the ritual"
          copy={`${productReviews.length + product.reviewsCount} people have shared their skin journey with this formula.`}
        />

        <div className="grid gap-6 sm:gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
          {/* Write a review form */}
          <form
            onSubmit={submitReview}
            className="rounded-2xl sm:rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm"
          >
            <h3 className="font-display text-xl sm:text-2xl font-semibold">Share your experience</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Tell other skincare lovers how this formula worked for your skin.
            </p>

            <div className="mt-4 sm:mt-5 space-y-3.5 sm:space-y-4">
              <label className="grid gap-1.5 text-xs font-medium">
                Your name
                <Input
                  required
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  placeholder="e.g. Alisha M."
                  className="rounded-xl"
                />
              </label>

              <label className="grid gap-1.5 text-xs font-medium">
                Rating
                <div className="flex gap-2">
                  {[5, 4, 3, 2, 1].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setReviewRating(r)}
                      className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                        reviewRating === r
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "border border-border bg-background text-foreground hover:border-primary/50"
                      }`}
                    >
                      <Star className="size-3 fill-current" /> {r}
                    </button>
                  ))}
                </div>
              </label>

              <label className="grid gap-1.5 text-xs font-medium">
                Your note
                <textarea
                  required
                  rows={4}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="How does your skin feel? What results have you noticed?"
                  className="w-full rounded-xl border border-input bg-background p-3 text-xs focus:border-primary focus:outline-none"
                />
              </label>

              <Button type="submit" className="w-full rounded-xl shadow-md">
                Post note
              </Button>
            </div>
          </form>

          {/* Reviews list */}
          <div className="space-y-3 sm:space-y-4">
            {productReviews.length > 0 ? (
              productReviews.map((rev, i) => (
                <article
                  key={i}
                  className="rounded-2xl border border-border bg-card p-5 transition-all duration-200 hover:shadow-md hover:border-primary/20"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-rose">
                      {Array.from({ length: 5 }, (_, starIndex) => (
                        <Star
                          key={starIndex}
                          className={`size-3.5 ${starIndex < rev.rating ? "fill-current" : "opacity-30"}`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-muted-foreground">Verified Ritual</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-foreground/90">"{rev.note}"</p>
                  <p className="mt-3 text-xs font-semibold text-primary">{rev.name}</p>
                </article>
              ))
            ) : (
              <div className="space-y-4">
                <article className="rounded-2xl border border-border bg-card p-5">
                  <div className="flex items-center gap-1 text-rose">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} className="size-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-6 text-foreground/90">
                    "My skin drank this right up! No stickiness, just soft, plump hydration that lasts all day."
                  </p>
                  <p className="mt-3 text-xs font-semibold text-primary">Ananya R. · Verified Ritual</p>
                </article>
                <article className="rounded-2xl border border-border bg-card p-5">
                  <div className="flex items-center gap-1 text-rose">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} className="size-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-6 text-foreground/90">
                    "Finally found a product that doesn't trigger my sensitive skin. So calming and gentle."
                  </p>
                  <p className="mt-3 text-xs font-semibold text-primary">Kavya S. · Verified Ritual</p>
                </article>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Related Products ── */}
      {relatedProducts.length > 0 && (
        <section className="mt-12 sm:mt-16 border-t border-border pt-10 sm:pt-12">
          <SectionHeading
            eyebrow="Complete the ritual"
            title="Pairs well with"
            action={
              <Button asChild variant="outline" className="rounded-full px-6 transition-all duration-200 hover:-translate-y-0.5">
                <Link to="/shop">Shop all essentials <ArrowRight /></Link>
              </Button>
            }
          />
          <ProductGrid products={relatedProducts} />
        </section>
      )}

      {/* ── Mobile Fixed Bottom Purchase Bar ── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/95 backdrop-blur-md p-3 shadow-2xl sm:hidden">
        <div className="flex items-center gap-3">
          <div className="size-11 shrink-0 overflow-hidden rounded-xl bg-secondary">
            {product.images[0] && (
              <img
                src={product.images[0]}
                alt={product.name}
                className="size-full object-cover"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold leading-tight text-foreground">{product.name}</p>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-sm font-bold text-foreground">{formatPrice(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="text-[10px] text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>
              )}
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            disabled={product.stock < 1}
            onClick={handleAddToCart}
            className="gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-md active:scale-95"
          >
            <ShoppingCart className="size-3.5" />
            {product.stock < 1 ? "Sold out" : "Add"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleWishlist}
            className="size-9 shrink-0 rounded-xl"
            aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart className={`size-4 ${isSaved ? "fill-rose text-rose" : ""}`} />
          </Button>
        </div>
      </div>
    </div>
  );
}
