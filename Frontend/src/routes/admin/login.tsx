import { createFileRoute } from "@tanstack/react-router";
import { AdminLoginPage } from "@/admin/pages/AdminLogin";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: pageMeta("Admin Sign In | GlowNest", "Sign in to the GlowNest Admin Console.") }),
  component: AdminLoginPage,
});
