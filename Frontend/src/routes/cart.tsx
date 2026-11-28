import { createFileRoute } from "@tanstack/react-router";
import { CartPage } from "@/pages/cart-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: pageMeta("Your cart | GlowNest", "Review your GlowNest skincare cart.") }),
  component: CartPage,
});
