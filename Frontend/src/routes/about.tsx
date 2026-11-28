import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/pages/about-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: pageMeta(
      "Our story | GlowNest",
      "Meet GlowNest and our thoughtful approach to everyday skincare.",
    ),
  }),
  component: AboutPage,
});
