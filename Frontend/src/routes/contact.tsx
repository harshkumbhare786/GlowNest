import { createFileRoute } from "@tanstack/react-router";
import { PendingPage } from "@/pages/pending-page";
import { pageMeta } from "@/lib/metadata";
export const Route = createFileRoute("/contact")({ head: () => ({ meta: pageMeta("Contact GlowNest", "Get in touch with the GlowNest team.") }), component: () => <PendingPage title="Get in touch" /> });