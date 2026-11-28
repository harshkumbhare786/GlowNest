import { createFileRoute } from "@tanstack/react-router";
import { AdminCategoriesPage } from "@/admin/pages/Categories";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/categories")({
  head: () => ({ meta: pageMeta("Categories | GlowNest Admin", "Manage GlowNest product categories.") }),
  component: AdminCategoriesPage,
});
