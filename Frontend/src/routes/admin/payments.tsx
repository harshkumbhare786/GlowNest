import { createFileRoute } from "@tanstack/react-router";
import { AdminPaymentsPage } from "@/admin/pages/Payments";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/admin/payments")({
  head: () => ({ meta: pageMeta("Payments | GlowNest Admin", "Monitor transactions, COD settlements, and refunds.") }),
  component: AdminPaymentsPage,
});
