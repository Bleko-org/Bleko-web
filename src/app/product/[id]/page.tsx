import { notFound } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import ProductGrid from "@/components/ProductGrid";
import ProductDetailClient from "@/components/ProductDetailClient";
import { getCategories, getProduct, getProductReviews, getProducts } from "@/lib/data";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getProduct(id);
  if (!p) notFound();

  const [sameCategory, allProducts, reviews, categories] = await Promise.all([
    getProducts({ category: p.category, limit: 6 }),
    getProducts({ limit: 8 }),
    getProductReviews(p.id),
    getCategories(),
  ]);

  // Same category first; fill remaining slots up to 4 with other products so it's never empty
  const seen = new Set<string>([p.id]);
  const related = [];
  for (const item of [...sameCategory, ...allProducts]) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    related.push(item);
    if (related.length === 4) break;
  }

  const categoryLabel = categories.find((c) => c.slug === p.category)?.label ?? p.category;

  return (
    <SiteShell>
      <div className="pb-20 md:pb-0">
        <ProductDetailClient product={p} categoryLabel={categoryLabel} initialReviews={reviews} />

        {related.length > 0 && (
          <section className="container-x pt-6 pb-4">
            <h2 className="mb-4 font-serif text-2xl font-semibold text-ink">You may also like</h2>
            <ProductGrid products={related} />
          </section>
        )}
      </div>
    </SiteShell>
  );
}
