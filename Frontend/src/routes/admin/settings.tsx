import { createFileRoute } from "@tanstack/react-router";
import { AdminSettingsPage } from "@/admin/pages/Settings";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({ meta: pageMeta("Settings | GlowNest Admin", "Configure GlowNest admin and store preferences.") }),
  component: AdminSettingsPage,
});
