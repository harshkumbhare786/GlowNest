import { createFileRoute } from "@tanstack/react-router";
import { CheckoutPage } from "@/pages/checkout-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: pageMeta("Checkout | GlowNest", "Complete your GlowNest skincare order.") }),
  component: CheckoutPage,
});
