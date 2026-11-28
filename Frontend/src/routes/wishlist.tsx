import { createFileRoute } from "@tanstack/react-router";
import { WishlistPage } from "@/pages/wishlist-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/wishlist")({
  head: () => ({ meta: pageMeta("Your wishlist | GlowNest", "Your saved GlowNest skincare favourites.") }),
  component: WishlistPage,
});
