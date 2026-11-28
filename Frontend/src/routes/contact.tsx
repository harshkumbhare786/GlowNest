import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/pages/contact-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: pageMeta(
      "Contact GlowNest",
      "Get in touch with the GlowNest team. We reply within one business day.",
    ),
  }),
  component: ContactPage,
});
