import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";
export default function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) return <p className="rounded-2xl bg-white p-10 text-center text-sm text-ink/60">No products here yet. Check back soon.</p>;
  return <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>;
}
