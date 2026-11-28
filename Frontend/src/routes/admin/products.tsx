import { createFileRoute } from "@tanstack/react-router";
import { AdminProductsPage } from "@/admin/pages/Products";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/products")({
  head: () => ({ meta: pageMeta("Products | GlowNest Admin", "Manage skincare products and pricing.") }),
  component: AdminProductsPage,
});
