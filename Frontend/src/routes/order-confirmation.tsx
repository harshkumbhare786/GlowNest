import { createFileRoute } from "@tanstack/react-router";
import { OrderConfirmationPage } from "@/pages/order-confirmation-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/order-confirmation")({
  head: () => ({ meta: pageMeta("Order confirmed | GlowNest", "Your GlowNest order confirmation.") }),
  component: OrderConfirmationPage,
});
