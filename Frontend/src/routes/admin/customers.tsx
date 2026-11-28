import { createFileRoute } from "@tanstack/react-router";
import { AdminCustomersPage } from "@/admin/pages/Customers";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/customers")({
  head: () => ({ meta: pageMeta("Customers | GlowNest Admin", "Manage GlowNest customer profiles and history.") }),
  component: AdminCustomersPage,
});
