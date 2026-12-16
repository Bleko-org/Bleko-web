import SiteShell from "./SiteShell";
import CatalogClient from "./CatalogClient";
import { getCategories, getProducts } from "@/lib/data";

export default async function Catalog({ slug }: { slug?: string }) {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <SiteShell>
      <CatalogClient products={products} categories={categories} initialSlug={slug ?? ""} />
    </SiteShell>
  );
}
