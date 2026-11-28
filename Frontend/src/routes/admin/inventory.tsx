import { createFileRoute } from "@tanstack/react-router";
import { AdminInventoryPage } from "@/admin/pages/Inventory";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/inventory")({
  head: () => ({ meta: pageMeta("Inventory | GlowNest Admin", "Manage stock levels and restock history.") }),
  component: AdminInventoryPage,
});
