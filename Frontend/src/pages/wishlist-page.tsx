import { Link } from "@tanstack/react-router";
import { ArrowRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, ProductGrid } from "@/components/store-ui";
import { useShop } from "@/components/shop-provider";

export function WishlistPage() {
  const { wishlist, products, hydrated } = useShop();
  const savedProducts = products.filter((product) => wishlist.includes(product.id));
  if (!hydrated) return <div className="store-container py-12" aria-busy="true"><div className="h-9 w-48 animate-pulse bg-muted" /><div className="mt-8 h-80 animate-pulse bg-muted" /></div>;
  return <div className="store-container py-10 md:py-14"><div className="mb-8 border-b border-border pb-7"><span className="eyebrow">Kept close</span><h1 className="store-heading mt-3">Your wishlist</h1><p className="mt-3 text-sm text-muted-foreground">{savedProducts.length} favourites, saved for another day.</p></div>{savedProducts.length ? <ProductGrid products={savedProducts} /> : <EmptyState icon={<Heart />} title="Nothing saved just yet" copy="When something feels right for your routine, keep it close here." action={<Button asChild><Link to="/shop">Find your favourites <ArrowRight /></Link></Button>} />}</div>;
}