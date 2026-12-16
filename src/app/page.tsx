import Link from "next/link";
import { ArrowRight, Gem, Truck, ShieldCheck, Headphones, Mail } from "lucide-react";
import SiteShell from "@/components/SiteShell";
import ProductGrid from "@/components/ProductGrid";
import Newsletter from "@/components/Newsletter";
import { getCategories, getCmsContent, getProducts } from "@/lib/data";

export default async function Home() {
  const [trending, arrivals, categories, cms] = await Promise.all([
    getProducts({ featured: true, limit: 4 }),
    getProducts({ limit: 4 }),
    getCategories(),
    getCmsContent(),
  ]);

  const perks = [
    [Gem, "Wide Collection", "Everything in one place"],
    [Truck, "Fast Delivery", "Across India"],
    [ShieldCheck, "Secure & Safe", "Trusted shopping experience"],
    [Headphones, "Customer Support", "We're here to help you"],
  ] as const;

  return (
    <SiteShell>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#f7e8df] to-[#f1d9d3]">
        {cms.hero.image_url || cms.hero.mobile_image_url ? (
          <>
            <picture>
              {cms.hero.mobile_image_url && (
                <source media="(max-width: 767px)" srcSet={cms.hero.mobile_image_url} />
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cms.hero.image_url || cms.hero.mobile_image_url}
                alt={cms.hero.title}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </picture>
            <div className="absolute inset-0 bg-gradient-to-t from-[#f7e8df]/90 via-[#f7e8df]/40 to-transparent md:bg-gradient-to-r md:from-[#f7e8df]/75 md:via-[#f7e8df]/25 md:to-transparent" />
            <div className="container-x relative z-10 flex min-h-[460px] items-end pb-11 pt-40 md:min-h-[520px] md:items-center md:py-24">
              <div className="max-w-xl">
                <p className="text-[11px] tracking-[0.28em] text-ink/75 md:text-xs md:tracking-[0.3em]">{cms.hero.eyebrow}</p>
                <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.14] text-maroon md:mt-4 md:text-6xl md:leading-[1.1] lg:text-[66px]">
                  {cms.hero.title}
                </h1>
                <p className="mt-3 max-w-md text-xs leading-relaxed text-ink/75 md:mt-4 md:text-base md:leading-normal">{cms.hero.subtitle}</p>
                <Link href={cms.hero.cta_href || "/shop"} className="btn-primary mt-5 md:mt-6">
                  {cms.hero.cta_text} <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </>
        ) : (
          <div className="container-x grid items-center gap-6 py-10 md:grid-cols-2 md:py-20">
            <div className="min-w-0">
              <p className="text-xs tracking-[0.3em] text-ink/70">{cms.hero.eyebrow}</p>
              <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-maroon md:text-5xl">{cms.hero.title}</h1>
              <p className="mt-4 max-w-md text-sm text-ink/70">{cms.hero.subtitle}</p>
              <Link href={cms.hero.cta_href || "/shop"} className="btn-primary mt-6">
                {cms.hero.cta_text} <ArrowRight size={16} />
              </Link>
            </div>
            <div className="relative mx-auto flex h-44 w-full min-w-0 max-w-md items-center justify-center gap-2 text-5xl sm:h-56 sm:gap-3 sm:text-6xl md:h-80 md:text-8xl">
              <span>💎</span><span className="-mt-6">💄</span><span>🎀</span><span className="rounded-2xl bg-maroon p-3 text-4xl sm:p-4 sm:text-5xl">🎁</span>
            </div>
          </div>
        )}
      </section>

      <section className="border-b border-maroon/10 bg-white">
        <div className="container-x grid grid-cols-2 gap-4 py-5 md:grid-cols-4">
          {perks.map(([I, t, s]) => (
            <div key={t} className="flex items-center gap-3">
              <I className="shrink-0 text-maroon" size={26} />
              <div>
                <p className="text-xs font-medium">{t}</p>
                <p className="text-[11px] text-ink/60">{s}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x pt-10">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-serif text-2xl md:text-3xl">Shop by Category</h2>
          <Link href="/shop" className="text-xs text-maroon">View All Categories →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link key={c.slug} href={`/category/${c.slug}`} className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-blush to-[#f0d4d0] p-3 ring-1 ring-maroon/5 transition hover:shadow-md">
              <div className="flex min-h-0 flex-1 items-center justify-center p-2">
                {c.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.image_url}
                    alt={c.label}
                    className="max-h-full max-w-full object-contain drop-shadow-sm transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <span className="text-5xl">{c.emoji}</span>
                )}
              </div>
              <span className="relative z-10 mt-1 flex items-end justify-between gap-1 text-xs font-medium text-ink">
                {c.label}
                <ArrowRight size={14} className="shrink-0 rounded-full bg-white p-0.5 text-maroon" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-x pt-12">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-serif text-2xl md:text-3xl">Trending Now</h2>
          <Link href="/shop" className="text-xs text-maroon">View All →</Link>
        </div>
        <ProductGrid products={trending} />
      </section>

      <section className="container-x pt-12">
        <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl bg-maroon p-8 text-white md:flex-row md:items-center md:p-12">
          {cms.gift_banner.image_url && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cms.gift_banner.image_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
            </>
          )}
          <div className="relative z-10">
            <h2 className="font-serif text-3xl">{cms.gift_banner.title}</h2>
            <p className="mt-2 text-sm text-white/85">{cms.gift_banner.subtitle}</p>
          </div>
          <Link href={cms.gift_banner.cta_href || "/category/gifts"} className="btn relative z-10 bg-white text-maroon">
            {cms.gift_banner.cta_text} <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="container-x pt-12">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-serif text-2xl md:text-3xl">New Arrivals</h2>
          <Link href="/shop" className="text-xs text-maroon">View All →</Link>
        </div>
        <ProductGrid products={arrivals} />
      </section>

      <section className="container-x pt-12">
        <div className="rounded-3xl bg-blush p-8 text-center">
          <Mail className="mx-auto text-maroon" />
          <h3 className="mt-2 font-serif text-2xl">{cms.newsletter.title}</h3>
          <p className="text-sm text-ink/70">{cms.newsletter.subtitle}</p>
          <Newsletter />
        </div>
      </section>
    </SiteShell>
  );
}
