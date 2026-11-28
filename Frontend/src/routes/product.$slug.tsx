import { createFileRoute } from "@tanstack/react-router";
import { ProductPage } from "@/pages/product-page";
import { initialProducts } from "@/data/products";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/product/$slug")({
  head: ({ params }) => {
    const product = initialProducts.find((item) => item.slug === params.slug);
    const title = product ? `${product.name} | GlowNest` : "GlowNest | Product details";
    const description = product ? `${product.description} Shop ${product.name} at GlowNest.` : "Explore gentle skincare essentials from GlowNest.";
    return { meta: pageMeta(title, description) };
  },
  component: ProductRoute,
});

function ProductRoute() {
  const { slug } = Route.useParams();
  return <ProductPage slug={slug} />;
}