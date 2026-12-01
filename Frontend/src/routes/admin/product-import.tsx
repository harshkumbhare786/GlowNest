import { createFileRoute } from "@tanstack/react-router";
import { AdminProductImportPage } from "@/admin/pages/ProductImport";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/product-import")({
  head: () => ({ meta: pageMeta("Product Import | GlowNest Admin", "Automated product import from supplier websites and CSV files.") }),
  component: AdminProductImportPage,
});
