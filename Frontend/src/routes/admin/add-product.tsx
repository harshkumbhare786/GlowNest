import { createFileRoute } from "@tanstack/react-router";
import { AdminAddProductPage } from "@/admin/pages/AddProduct";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/add-product")({
  head: () => ({ meta: pageMeta("Add Product | GlowNest Admin", "Create or edit a GlowNest skincare product.") }),
  component: AdminAddProductPage,
});
