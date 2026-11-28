import { Link } from "@tanstack/react-router";
import { ArrowRight, Heart, ShoppingBag, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, ProductGrid } from "@/components/store-ui";
import { useShop } from "@/components/shop-provider";

export function WishlistPage() {
  const { wishlist, products, hydrated, addToCart, toggleWishlist, currentUser } = useShop();
  const savedProducts = products.filter((product) => wishlist.includes(product.id));

  function handleAddAllToCart() {
    if (!currentUser) {
      toast.error("Please sign in first", {
        description: "Sign in to add items from your wishlist to your bag.",
      });
      return;
    }
    savedProducts.forEach((p) => {
      if (p.stock > 0) addToCart(p.id, 1);
    });
    toast.success("Added all available items to your cart", {
      action: { label: "View Cart", onClick: () => { window.location.href = "/cart"; } },
    });
  }

  function handleClearAll() {
    wishlist.forEach((id) => toggleWishlist(id));
    toast.success("Wishlist cleared");
  }

  if (!hydrated) {
    return (
      <div className="store-container py-16" aria-busy="true">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="store-container py-10 md:py-16 animate-fade-in">
      {/* Header Banner */}
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-8">
        <div>
          <span className="eyebrow">
            <Heart className="size-3.5 fill-current text-rose" />
            Kept close
          </span>
          <h1 className="store-heading mt-3">Your saved rituals</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {savedProducts.length} {savedProducts.length === 1 ? "essential" : "essentials"} waiting for your daily routine.
          </p>
        </div>

        {savedProducts.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearAll}
              className="gap-1.5 rounded-xl text-xs text-muted-foreground hover:text-destructive hover:border-destructive/40"
            >
              <Trash2 className="size-3.5" /> Clear all
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleAddAllToCart}
              className="gap-2 rounded-xl shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5"
            >
              <ShoppingBag className="size-3.5" /> Move all to cart
            </Button>
          </div>
        )}
      </div>

      {/* Product Content */}
      {savedProducts.length > 0 ? (
        <ProductGrid products={savedProducts} />
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-secondary/30 p-12 text-center">
          <EmptyState
            icon={<Heart className="size-6 text-rose" />}
            title="Your wishlist is waiting"
            copy="As you discover formulas and rituals that inspire you, save them here to revisit anytime."
            action={
              <Button asChild className="rounded-full px-8 shadow-lg shadow-primary/20">
                <Link to="/shop">
                  Discover essentials <ArrowRight className="size-4 ml-1" />
                </Link>
              </Button>
            }
          />

          {/* Quick Category Suggestions */}
          <div className="mt-8 border-t border-border pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Or start exploring by category:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {["Cleansers", "Serums", "Moisturisers", "Sunscreens", "Face Masks"].map((cat) => (
                <Button key={cat} asChild variant="outline" size="sm" className="rounded-full text-xs">
                  <Link to="/shop">{cat}</Link>
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
