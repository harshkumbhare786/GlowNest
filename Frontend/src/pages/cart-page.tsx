import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingCart, Tag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, QuantityStepper } from "@/components/store-ui";
import { useShop } from "@/components/shop-provider";
import { calculateCartTotals, formatPrice } from "@/lib/commerce";

export function CartPage() {
  const {
    cart,
    products,
    setCartQuantity,
    removeFromCart,
    appliedCoupon,
    applyCoupon,
    clearAppliedCoupon,
    hydrated,
    shippingSettings,
  } = useShop();
  const [couponCode, setCouponCode] = useState(appliedCoupon?.code ?? "");

  const lines = cart.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    return product ? [{ product, quantity: item.quantity }] : [];
  });

  const totals = calculateCartTotals(
    lines.map(({ product, quantity }) => ({
      price: product.price,
      quantity,
      deliveryCharge: product.deliveryCharge ?? 0,
    })),
    appliedCoupon?.percent ?? 0,
    shippingSettings,
  );

  const totalItems = lines.reduce((sum, l) => sum + l.quantity, 0);

  function submitCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (applyCoupon(couponCode)) {
      toast.success("Coupon applied!", { description: `${couponCode.toUpperCase()} is active on your order.` });
    } else {
      toast.error("Invalid coupon code", { description: "That code isn't on our list. Try GLOW10 or NEST15." });
    }
  }

  /* Loading skeleton */
  if (!hydrated) {
    return (
      <div className="store-container py-12" aria-busy="true">
        <div className="h-9 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="mt-8 h-64 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  /* Empty cart */
  if (lines.length === 0) {
    return (
      <div className="store-container py-10 md:py-14">
        <EmptyState
          icon={<ShoppingCart />}
          title="Your cart is empty"
          copy="Add a few daily essentials and they'll be waiting here when you're ready."
          action={
            <Button asChild>
              <Link to="/shop">Browse the collection <ArrowRight /></Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="store-container py-10 md:py-14">
      {/* Page heading */}
      <div className="mb-8 border-b border-border pb-7 animate-fade-up">
        <span className="eyebrow"><ShoppingCart className="size-3.5" />Your order</span>
        <h1 className="store-heading mt-3">Your cart</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {totalItems} {totalItems === 1 ? "item" : "items"} ready for checkout
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.4fr_0.7fr]">
        {/* Cart lines */}
        <div className="divide-y divide-border rounded-2xl border border-border">
          {lines.map(({ product, quantity }, i) => (
            <article
              key={product.id}
              className="grid grid-cols-[72px_1fr] gap-4 p-4 sm:grid-cols-[112px_1fr_auto] sm:items-center animate-fade-up transition-all duration-200 hover:bg-secondary/30"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              {/* Product image */}
              <Link
                to="/product/$slug"
                params={{ slug: product.slug }}
                className="aspect-[4/5] overflow-hidden rounded-xl bg-secondary transition-opacity duration-200 hover:opacity-90 row-span-2 sm:row-span-1"
              >
                <img src={product.images[0]} alt={product.name} className="size-full object-cover" />
              </Link>

              {/* Product info */}
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  {product.category}
                </span>
                <Link
                  to="/product/$slug"
                  params={{ slug: product.slug }}
                  className="mt-1 block font-semibold transition-colors duration-200 hover:text-primary"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-sm font-bold text-foreground">{formatPrice(product.price)}</p>
                {product.originalPrice > product.price && (
                  <p className="text-xs text-muted-foreground line-through">{formatPrice(product.originalPrice)}</p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <QuantityStepper
                    value={quantity}
                    max={product.stock}
                    onChange={(value) => setCartQuantity(product.id, value)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-muted-foreground transition-colors duration-200 hover:text-rose"
                    onClick={() => {
                      removeFromCart(product.id);
                      toast.success("Removed from cart", { description: product.name });
                    }}
                  >
                    <Trash2 className="size-3.5" /> Remove
                  </Button>
                </div>
              </div>

              {/* Line total */}
              <p className="col-start-2 text-sm font-bold sm:col-start-auto sm:text-right">
                {formatPrice(product.price * quantity)}
              </p>
            </article>
          ))}
        </div>

        {/* Order summary */}
        <aside className="self-start rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-28 animate-fade-up" style={{ animationDelay: "120ms" }}>
          <h2 className="font-display text-2xl font-semibold text-foreground">Order summary</h2>

          {/* Coupon */}
          <form onSubmit={submitCoupon} className="mt-4 flex gap-2">
            <Input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Coupon code"
              aria-label="Coupon code"
              className="text-xs"
            />
            <Button type="submit" variant="outline" size="sm" className="shrink-0">
              Apply
            </Button>
          </form>
          {appliedCoupon && (
            <div className="mt-2 flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary">
              <span className="font-medium">
                ✓ {appliedCoupon.code} · {appliedCoupon.percent}% off
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-auto px-2 py-0.5 text-[11px] text-primary hover:text-rose"
                onClick={() => { clearAppliedCoupon(); setCouponCode(""); }}
              >
                Remove
              </Button>
            </div>
          )}

          {/* Free Shipping Progress Bar */}
          <div className="mt-4 rounded-xl border border-border bg-secondary/40 p-3.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="flex items-center gap-1.5 text-foreground">
                <span className="text-primary">✦</span>
                {totals.subtotal >= 1499 ? (
                  <span className="font-semibold text-primary">You've unlocked complimentary delivery!</span>
                ) : (
                  <span>
                    Add <strong className="text-foreground">{formatPrice(1499 - totals.subtotal)}</strong> more for free delivery
                  </span>
                )}
              </span>
              <span className="text-[10px] text-muted-foreground tabular-nums">
                {Math.min(100, Math.round((totals.subtotal / 1499) * 100))}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full bg-primary transition-all duration-500 rounded-full"
                style={{ width: `${Math.min(100, Math.round((totals.subtotal / 1499) * 100))}%` }}
              />
            </div>
          </div>

          {/* Price breakdown */}
          <div className="mt-5 grid gap-3 border-y border-border py-5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">{formatPrice(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-primary">
                <span>Discount</span>
                <span className="font-medium">−{formatPrice(totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span className={totals.shipping === 0 ? "font-medium text-primary" : "font-medium"}>
                {totals.shipping > 0 ? formatPrice(totals.shipping) : "Free"}
              </span>
            </div>
            {totals.shipping > 0 && (
              <p className="text-[11px] text-muted-foreground">
                Add {formatPrice(1499 - totals.subtotal)} more for free delivery
              </p>
            )}
            <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
              <span>Total</span>
              <span>{formatPrice(totals.total)}</span>
            </div>
          </div>

          {/* CTA */}
          <Button
            asChild
            className="mt-5 w-full gap-2 shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
            size="lg"
          >
            <Link to="/checkout">
              Proceed to checkout <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="ghost" className="mt-2 w-full text-sm" size="sm">
            <Link to="/shop">← Continue shopping</Link>
          </Button>

          {/* Trust badges */}
          <div className="mt-5 grid gap-2 border-t border-border pt-5 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="text-primary">🔒</span> Secure checkout
            </span>
            <span className="flex items-center gap-2">
              <span className="text-primary">🚚</span>
              {!shippingSettings.enabled || shippingSettings.freeShippingThreshold === 0
                ? "Free delivery on all orders"
                : `Free delivery on orders over ${formatPrice(shippingSettings.freeShippingThreshold)}`}
            </span>
            <span className="flex items-center gap-2">
              <span className="text-primary">↩️</span> Easy returns within 7 days
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
