import { createFileRoute } from "@tanstack/react-router";
import { CatalogPage } from "@/pages/catalog-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/shop")({
  head: () => ({ meta: pageMeta("Shop GlowNest | Skincare collection", "Explore GlowNest cleansers, serums, moisturisers, sunscreens, and face masks.") }),
  component: CatalogPage,
});