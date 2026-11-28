import { createFileRoute } from "@tanstack/react-router";
import { AdminOrdersPage } from "@/admin/pages/Orders";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/orders")({
  head: () => ({ meta: pageMeta("Orders | GlowNest Admin", "Manage customer orders and fulfillment.") }),
  component: AdminOrdersPage,
});
