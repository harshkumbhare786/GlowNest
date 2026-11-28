import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/pages/home-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/")({
  head: () => ({ meta: pageMeta("GlowNest | Gentle skincare for everyday", "Thoughtful skincare essentials for cleansing, replenishing, and finding your own kind of glow.") }),
  component: HomePage,
});
