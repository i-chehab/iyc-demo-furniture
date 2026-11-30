import { notFound } from "next/navigation";
import { mediaJpg } from "@/components/Media";
import { Breadcrumbs } from "@/components/PageBits";
import { ProductCard } from "@/components/ProductCard";
import { ProductView } from "@/components/ProductView";
import { LOCALES, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { PRODUCTS, productBySlug, related } from "@/lib/products";
import { s } from "@/lib/site";

type Params = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => PRODUCTS.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const p = productBySlug(slug);
  if (!isLocale(locale) || !p) return {};
  const img = mediaJpg(p.image, 1200);
  return pageMeta(locale, `collection/${p.slug}`, `${p.name[locale]} — Sahn Atelier`, `${p.short[locale]} ${s(locale).product.dimsNote}`, { ...img, alt: p.name[locale] });
}

export default async function ProductPage({ params }: Params) {
  const { locale, slug } = await params;
  const p = productBySlug(slug);
  if (!isLocale(locale) || !p) notFound();
  const d = s(locale);
  const parts = p.parts?.map((x) => productBySlug(x)!) ?? [];
  const rel = related(p).filter((x) => !p.parts?.includes(x.slug));
  return (
    <div className="wrap page">
      <Breadcrumbs locale={locale} trail={[{ label: d.nav.collection, path: "collection" }, { label: d.collection.categories[p.category], path: `collection/?category=${p.category}` }, { label: p.name[locale] }]} />
      <ProductView p={p} locale={locale} />
      {parts.length > 0 && (
        <section className="section-sm" aria-labelledby="parts-title">
          <h2 id="parts-title" className="h-sub">
            {d.product.inThisSet}
          </h2>
          <div className="pgrid compact">
            {parts.map((x) => (
              <ProductCard key={x.slug} p={x} locale={locale} sizes="(max-width: 640px) 100vw, 25vw" />
            ))}
          </div>
        </section>
      )}
      {rel.length > 0 && (
        <section className="section-sm" aria-labelledby="rel-title">
          <h2 id="rel-title" className="h-sub">
            {d.product.related}
          </h2>
          <div className="pgrid compact">
            {rel.map((x) => (
              <ProductCard key={x.slug} p={x} locale={locale} sizes="(max-width: 640px) 100vw, 25vw" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
