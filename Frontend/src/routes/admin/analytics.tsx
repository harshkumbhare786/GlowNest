import { createFileRoute } from "@tanstack/react-router";
import { AdminAnalyticsPage } from "@/admin/pages/Analytics";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/analytics")({
  head: () => ({ meta: pageMeta("Analytics | GlowNest Admin", "Sales analytics and CSV reports.") }),
  component: AdminAnalyticsPage,
});
