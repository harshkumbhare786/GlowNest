import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/pages/auth-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: pageMeta("Sign in | GlowNest", "Sign in or create your GlowNest account.") }),
  component: () => <AuthPage initialMode="signin" />,
});
