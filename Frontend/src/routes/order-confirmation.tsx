import { createFileRoute } from "@tanstack/react-router";
import { PendingPage } from "@/pages/pending-page";
import { pageMeta } from "@/lib/metadata";
export const Route = createFileRoute("/order-confirmation")({ head: () => ({ meta: pageMeta("Order received | GlowNest", "Your GlowNest order confirmation.") }), component: () => <PendingPage title="Thank you for your order" /> });