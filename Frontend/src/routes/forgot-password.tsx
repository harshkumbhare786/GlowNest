import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordPage } from "@/pages/forgot-password-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: pageMeta("Reset your password | GlowNest", "Reset your GlowNest account password.") }),
  component: ForgotPasswordPage,
});
