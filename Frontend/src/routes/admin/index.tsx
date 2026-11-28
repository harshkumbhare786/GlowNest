import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboardPage } from "@/admin/pages/Dashboard";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: pageMeta("Admin Dashboard | GlowNest", "GlowNest store overview and revenue analytics.") }),
  component: AdminDashboardPage,
});
