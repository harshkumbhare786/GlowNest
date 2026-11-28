import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/pages/account-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: pageMeta("My account | GlowNest", "Your GlowNest profile, orders, and saved addresses.") }),
  component: AccountPage,
});
