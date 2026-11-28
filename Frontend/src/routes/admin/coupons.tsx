import { createFileRoute } from "@tanstack/react-router";
import { AdminCouponsPage } from "@/admin/pages/Coupons";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/coupons")({
  head: () => ({ meta: pageMeta("Coupons | GlowNest Admin", "Create and manage promotional discount codes.") }),
  component: AdminCouponsPage,
});
