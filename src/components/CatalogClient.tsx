"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import ProductGrid from "./ProductGrid";
import type { Category, Product } from "@/lib/types";
import { DEFAULT_CATEGORIES } from "@/lib/data";
import { money } from "@/lib/site";

type SortOption = "newest" | "featured" | "price-asc" | "price-desc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export default function CatalogClient({
  products,
  categories = DEFAULT_CATEGORIES,
  initialSlug = "",
}: {
  products: Product[];
  categories?: Category[];
  initialSlug?: string;
}) {
  const catLabel = (slug: string) => categories.find((c) => c.slug === slug)?.label ?? slug;
  const catNav = (slug: string) => categories.find((c) => c.slug === slug)?.nav_label ?? slug;
  const maxCatalogPrice = useMemo(
    () => Math.max(500, ...products.map((p) => Number(p.price) || 0)),
    [products]
  );

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialSlug);
  const [sort, setSort] = useState<SortOption>("newest");
  const [maxPrice, setMaxPrice] = useState(maxCatalogPrice);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [drawerOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory && p.category !== selectedCategory) return false;
      if (Number(p.price) > maxPrice) return false;
      if (onSaleOnly && !(p.old_price && Number(p.old_price) > Number(p.price))) return false;
      if (q) {
        const hay = `${p.name} ${p.description} ${catLabel(p.category)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "featured") return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    if (sort === "price-asc") return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "price-desc") return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    return list;
  }, [products, query, selectedCategory, maxPrice, onSaleOnly, sort]);

  const count =
    (selectedCategory ? 1 : 0) +
    (sort !== "newest" ? 1 : 0) +
    (maxPrice < maxCatalogPrice ? 1 : 0) +
    (onSaleOnly ? 1 : 0);

  const clearAll = () => {
    setSelectedCategory("");
    setSort("newest");
    setMaxPrice(maxCatalogPrice);
    setOnSaleOnly(false);
  };

  return (
    <>
      {/* Desktop Header Banner (old design) */}
      <section className="hidden bg-gradient-to-br from-[#f7e8df] to-[#f1d9d3] py-10 md:block">
        <div className="container-x">
          <p className="text-xs text-ink/60">Home / {initialSlug ? catLabel(initialSlug) : "Shop"}</p>
          <h1 className="mt-2 font-serif text-3xl md:text-4xl">{initialSlug ? catLabel(initialSlug) : "All Products"}</h1>
        </div>
      </section>

      <div className="container-x pt-4 md:pt-6">
        {/* Desktop Category Pills (old design) */}
        <div className="mb-6 hidden gap-2 overflow-x-auto pb-1 md:flex">
          {[{ slug: "", label: "All", nav_label: "All" }, ...categories].map((c) => (
            <Link
              key={c.slug}
              href={c.slug ? `/category/${c.slug}` : "/shop"}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs ${
                initialSlug === c.slug ? "bg-maroon text-white" : "bg-white ring-1 ring-maroon/15"
              }`}
            >
              {c.nav_label}
            </Link>
          ))}
        </div>

        {/* Mobile Compact Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-3 flex items-center justify-between text-xs text-ink/60 md:hidden">
          <div className="flex items-center gap-1.5">
            <Link href="/" className="hover:text-maroon">Home</Link>
            <span>/</span>
            {initialSlug ? (
              <>
                <Link href="/shop" className="hover:text-maroon">Shop</Link>
                <span>/</span>
                <span className="font-medium text-ink">{catLabel(initialSlug)}</span>
              </>
            ) : (
              <span className="font-medium text-ink">Shop</span>
            )}
          </div>
          <span className="text-[11px] text-ink/50">{filtered.length} products</span>
        </nav>

        {/* Mobile Search + Filter Row */}
        <div className="mb-4 flex items-center gap-2 md:hidden">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search jewellery, beauty, gifts..."
              className="w-full rounded-full border border-maroon/15 bg-white py-2.5 pl-10 pr-9 text-sm outline-none transition focus:border-maroon focus:ring-2 focus:ring-maroon/15"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/45 hover:text-maroon"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-maroon/20 bg-white px-4 py-2.5 text-sm font-medium text-ink transition hover:border-maroon hover:text-maroon active:scale-95"
          >
            <SlidersHorizontal size={16} className="text-maroon" />
            <span>Filter</span>
            {count > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-maroon px-1.5 text-[11px] font-semibold text-white">
                {count}
              </span>
            )}
          </button>
        </div>

        {/* Mobile Active Filter Chips */}
        {count > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2 md:hidden">
          {selectedCategory && (
            <button
              type="button"
              onClick={() => setSelectedCategory("")}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs text-ink ring-1 ring-maroon/15 hover:ring-maroon"
            >
              {catNav(selectedCategory)}
              <X size={12} className="text-ink/50" />
            </button>
          )}
          {sort !== "newest" && (
            <button
              type="button"
              onClick={() => setSort("newest")}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs text-ink ring-1 ring-maroon/15 hover:ring-maroon"
            >
              {SORT_OPTIONS.find((s) => s.value === sort)?.label}
              <X size={12} className="text-ink/50" />
            </button>
          )}
          {maxPrice < maxCatalogPrice && (
            <button
              type="button"
              onClick={() => setMaxPrice(maxCatalogPrice)}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs text-ink ring-1 ring-maroon/15 hover:ring-maroon"
            >
              Under {money(maxPrice)}
              <X size={12} className="text-ink/50" />
            </button>
          )}
          {onSaleOnly && (
            <button
              type="button"
              onClick={() => setOnSaleOnly(false)}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs text-ink ring-1 ring-maroon/15 hover:ring-maroon"
            >
              On Sale
              <X size={12} className="text-ink/50" />
            </button>
          )}
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-medium text-maroon hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Product Grid */}
      <ProductGrid products={filtered} />

      {/* Mobile Bottom Sheet Filter Dialog */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] md:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter products"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-md flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            {/* Drag Handle */}
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-ink/15 sm:hidden" />

            {/* Sheet Header */}
            <div className="flex items-center justify-between border-b border-maroon/10 px-5 py-4">
              <h2 className="text-base font-semibold text-ink">Filter</h2>
              <div className="flex items-center gap-4">
                {count > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-xs font-medium text-maroon hover:underline"
                  >
                    Clear all
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-full p-1 text-ink/60 hover:bg-blush hover:text-maroon"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Filter Sections */}
            <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5">
              {/* Category */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink/70">Category</p>
                  {selectedCategory && (
                    <span className="text-xs text-ink/50">
                      {catNav(selectedCategory)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("")}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      selectedCategory === ""
                        ? "bg-maroon text-white"
                        : "bg-cream text-ink ring-1 ring-maroon/15 hover:ring-maroon"
                    }`}
                  >
                    All
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() => setSelectedCategory(c.slug)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                        selectedCategory === c.slug
                          ? "bg-maroon text-white"
                          : "bg-cream text-ink ring-1 ring-maroon/15 hover:ring-maroon"
                      }`}
                    >
                      {c.nav_label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort By */}
              <div className="border-t border-maroon/10 pt-5">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink/70">Sort By</p>
                <div className="flex flex-wrap gap-2">
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSort(opt.value)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                        sort === opt.value
                          ? "bg-maroon text-white"
                          : "bg-cream text-ink ring-1 ring-maroon/15 hover:ring-maroon"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="border-t border-maroon/10 pt-5">
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink/70">Max Price</p>
                  <span className="text-xs font-semibold text-maroon">{money(maxPrice)}</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={maxCatalogPrice}
                  step={50}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-blush accent-maroon"
                />
                <div className="mt-1.5 flex justify-between text-[11px] text-ink/50">
                  <span>{money(50)}</span>
                  <span>{money(maxCatalogPrice)}</span>
                </div>
              </div>

              {/* Offers */}
              <div className="border-t border-maroon/10 pt-5">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink/70">Offers</p>
                <button
                  type="button"
                  onClick={() => setOnSaleOnly((v) => !v)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    onSaleOnly
                      ? "bg-maroon text-white"
                      : "bg-cream text-ink ring-1 ring-maroon/15 hover:ring-maroon"
                  }`}
                >
                  On Sale / Discounted
                </button>
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="border-t border-maroon/10 p-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="btn-primary w-full py-3"
              >
                Show {filtered.length} {filtered.length === 1 ? "product" : "products"}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
}
