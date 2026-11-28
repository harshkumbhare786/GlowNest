import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/pages/auth-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: pageMeta("Create an account | GlowNest", "Create your GlowNest account.") }),
  component: () => <AuthPage initialMode="signup" />,
});
