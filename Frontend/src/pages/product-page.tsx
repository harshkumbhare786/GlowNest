import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Heart, ShieldCheck, ShoppingCart, Star, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useShop } from "@/components/shop-provider";
import { EmptyState, ProductGrid, QuantityStepper, SectionHeading } from "@/components/store-ui";
import { AuthGuardModal } from "@/components/auth-guard-modal";
import { formatPrice } from "@/lib/commerce";

export function ProductPage({ slug }: { slug: string }) {
  const { products, wishlist, toggleWishlist, addToCart, viewProduct, reviews, addReview: saveReview, currentUser } = useShop();
  const navigate = useNavigate();
  const product = products.find((item) => item.slug === slug);
  const [quantity, setQuantity] = useState(1);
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
    return <div className="store-container py-12"><EmptyState icon={<ArrowLeft />} title="We couldn't find that one" copy="This product may have found a new home. Browse the shelf for more." action={<Button asChild><Link to="/shop">Back to the shelf</Link></Button>} /></div>;
  }

  const image = product.images[0];
  const relatedProducts = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!product || !reviewName.trim() || !reviewNote.trim()) return;
    saveReview({ productId: product.id, name: reviewName.trim(), rating: reviewRating, note: reviewNote.trim() });
    setReviewName("");
    setReviewNote("");
    toast.success("Thank you for sharing a little love.");
  }

  function handleAddToCart() {
    if (!currentUser) { setAuthModal("cart"); return; }
    if (!product) return;
    addToCart(product.id, quantity);
    toast.success("Added to your cart", {
      description: product.name,
      action: { label: "View cart", onClick: () => { window.location.href = "/cart"; } },
    });
  }

  function handleBuyNow() {
    if (!currentUser) { setAuthModal("checkout"); return; }
    if (!product) return;
    addToCart(product.id, quantity);
    void navigate({ to: "/checkout" });
  }

  function handleWishlist() {
    if (!currentUser) { setAuthModal("wishlist"); return; }
    if (!product) return;
    toggleWishlist(product.id);
    toast.success(isSaved ? "Removed from your wishlist" : "Saved to your wishlist", {
      description: product.name,
    });
  }

  return (
    <div className="store-container py-8 md:py-12">
      <AuthGuardModal
        open={authModal !== null}
        onClose={() => setAuthModal(null)}
        action={authModal ?? "cart"}
      />
      <div className="mb-5 text-xs text-muted-foreground">
        <Link to="/shop" className="hover-underline hover:text-primary transition-colors duration-200">Shop</Link>
        <span className="mx-2">/</span>{product.category}<span className="mx-2">/</span><span className="text-foreground">{product.name}</span>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_0.88fr] lg:gap-16">
        <div className="grid gap-3 sm:grid-cols-[76px_1fr]">
          <div className="order-2 flex gap-2 sm:order-1 sm:flex-col">
            {["Product view", "A closer look", "The daily ritual"].map((label, index) => (
              <div key={label} className={`aspect-square w-16 overflow-hidden border ${index === 0 ? "border-primary" : "border-border"} bg-secondary`} aria-label={label}>
                {image && <img src={image} alt="" className={`size-full object-cover ${index === 1 ? "scale-125" : index === 2 ? "object-[65%_50%]" : ""}`} />}
              </div>
            ))}
          </div>
          <div className="group order-1 aspect-[4/5] overflow-hidden bg-secondary sm:order-2">
            {image && <img src={image} alt={product.name} className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />}
          </div>
        </div>
        <div className="lg:sticky lg:top-32 lg:self-start">
          <span className="eyebrow">{product.category} <span className="text-muted-foreground">· {product.stock > 0 ? "In stock" : "Out of stock"}</span></span>
          <h1 className="mt-3 font-display text-5xl leading-none sm:text-6xl">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex items-center gap-1 text-xs"><Star className="size-4 fill-current text-rose" /><span className="font-semibold">{product.rating.toFixed(1)}</span><span className="text-muted-foreground">({product.reviewsCount + productReviews.length} reviews)</span></div>
            <span className="text-xs text-muted-foreground">For {product.skinType.join(", ").toLowerCase()} skin</span>
          </div>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-xl font-semibold">{formatPrice(product.price)}</span>
            <span className="text-sm text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>
            {product.discount > 0 && <span className="text-xs text-rose">Save {product.discount}%</span>}
          </div>
          <p className="mt-6 text-sm leading-7 text-muted-foreground">{product.description}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {product.skinType.map((type) => (
              <span key={type} className="border border-border bg-card px-3 py-1.5 text-xs cursor-default transition-colors duration-200 hover:bg-primary hover:text-primary-foreground hover:border-primary">{type} skin</span>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <QuantityStepper value={quantity} onChange={setQuantity} max={product.stock} />
            <Button
              type="button"
              className="min-w-40 flex-1 gap-2 shadow-lg shadow-primary/20 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5"
              size="lg"
              disabled={product.stock < 1}
              onClick={handleAddToCart}
            >
              <ShoppingCart className="size-4" /> Add to cart
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11 transition-all duration-200 hover:scale-110"
              aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
              onClick={handleWishlist}
            >
              <Heart className={isSaved ? "fill-current text-rose" : ""} />
            </Button>
          </div>
          <Button
            type="button"
            variant="outline"
            className="mt-3 w-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            size="lg"
            disabled={product.stock < 1}
            onClick={handleBuyNow}
          >
            Buy now <ArrowRight className="size-4" />
          </Button>
          <div className="mt-6 grid gap-3 border-y border-border py-4 text-xs text-muted-foreground sm:grid-cols-2">
            <span className="flex items-center gap-2"><Truck className="size-4 text-primary" />Complimentary delivery over ₹1,499</span>
            <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" />Gentle, considered ingredients</span>
          </div>
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <div><h2 className="font-display text-2xl">The good bits</h2><ul className="mt-2 grid gap-2 text-sm text-muted-foreground">{product.benefits.map((benefit) => <li key={benefit} className="flex gap-2"><span className="text-primary">·</span>{benefit}</li>)}</ul></div>
            <div><h2 className="font-display text-2xl">Made with</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{product.ingredients.join(" · ")}</p></div>
          </div>
          <div className="mt-7 border-t border-border pt-5">
            <h2 className="font-display text-2xl">How to make it yours</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Use as part of your morning or evening ritual. Apply gently to clean skin, then follow with moisturiser. Patch test new products before first use.</p>
          </div>
        </div>
      </div>

      <section className="mt-16 border-t border-border pt-12">
        <SectionHeading eyebrow="Kind words" title="Notes from your routine" copy={`${productReviews.length + product.reviewsCount} people have shared their thoughts.`} />
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <form onSubmit={submitReview} className="grid content-start gap-3 border border-border bg-card p-5">
            <h3 className="font-display text-2xl">Leave a little note</h3>
            <label className="grid gap-1 text-xs">Your name<Input value={reviewName} onChange={(event) => setReviewName(event.target.value)} required /></label>
            <label className="grid gap-1 text-xs">Your rating<select value={reviewRating} onChange={(event) => setReviewRating(Number(event.target.value))} className="h-9 border border-input bg-background px-3 text-sm">{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}</select></label>
            <label className="grid gap-1 text-xs">Your experience<textarea value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} required rows={3} className="border border-input bg-background px-3 py-2 text-sm" /></label>
            <Button type="submit">Share your note</Button>
          </form>
          <div className="grid content-start gap-4">
            {productReviews.length > 0 ? productReviews.map((review) => (
              <article key={`${review.name}-${review.date}`} className="border-b border-border pb-4 rounded-sm transition-colors duration-200 hover:bg-secondary/40 hover:px-3">
                <div className="flex items-center gap-1 text-rose" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: review.rating }, (_, index) => <Star key={index} className="size-3 fill-current" />)}</div>
                <p className="mt-2 text-sm leading-6">“{review.note}”</p><p className="mt-2 text-xs text-muted-foreground">{review.name}</p>
              </article>
            )) : (
              <article className="border-b border-border pb-4 rounded-sm transition-colors duration-200 hover:bg-secondary/40 hover:px-3"><div className="flex items-center gap-1 text-rose">{Array.from({ length: 5 }, (_, index) => <Star key={index} className="size-3 fill-current" />)}</div><p className="mt-2 text-sm leading-6">“A lovely addition to my everyday routine. Gentle and easy to use.”</p><p className="mt-2 text-xs text-muted-foreground">A GlowNest customer</p></article>
            )}
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && <section className="mt-16 border-t border-border pt-12"><SectionHeading eyebrow="Stay in the ritual" title="A few more favourites" action={<Button asChild variant="outline" className="transition-all duration-200 hover:-translate-y-0.5"><Link to="/shop">Shop all <ArrowRight /></Link></Button>} /><ProductGrid products={relatedProducts} /></section>}
    </div>
  );
}
